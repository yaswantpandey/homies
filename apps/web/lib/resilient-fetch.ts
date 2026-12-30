export interface RetryFetchOptions {
  maxRetries?: number;
  baseDelayMs?: number;
  timeoutMs?: number;
}

const RETRYABLE_STATUSES = new Set([429, 502, 503, 504]);

function computeBackoffMs(attempt: number, baseDelayMs: number, retryAfterHeader: string | null): number {
  if (retryAfterHeader) {
    const sec = Number(retryAfterHeader);
    if (Number.isFinite(sec) && sec > 0) {
      return Math.min(10_000, Math.round(sec * 1000));
    }
  }
  const exp = baseDelayMs * Math.pow(2, attempt);
  const jitter = Math.round(Math.random() * Math.min(150, baseDelayMs));
  return Math.min(8_000, exp + jitter);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function hasIdempotencyHeader(headers?: HeadersInit): boolean {
  if (!headers) return false;
  if (headers instanceof Headers) return Boolean(headers.get("Idempotency-Key"));
  if (Array.isArray(headers)) {
    return headers.some(([k, v]) => k.toLowerCase() === "idempotency-key" && Boolean(v));
  }
  return Object.entries(headers).some(
    ([k, v]) => k.toLowerCase() === "idempotency-key" && Boolean(v)
  );
}

/**
 * Resilient fetch wrapper with AbortController timeout and exponential backoff + jitter.
 * Only retries safe methods (GET/HEAD) or requests carrying an explicit Idempotency-Key.
 */
export async function fetchWithRetry(
  input: RequestInfo | URL,
  init: RequestInit = {},
  options: RetryFetchOptions = {}
): Promise<Response> {
  const method = (init.method || "GET").toUpperCase();
  const safeToRetry =
    method === "GET" || method === "HEAD" || hasIdempotencyHeader(init.headers);
  const maxRetries = safeToRetry ? Math.max(0, options.maxRetries ?? 2) : 0;
  const baseDelayMs = Math.max(50, options.baseDelayMs ?? 300);
  const timeoutMs = Math.max(1000, options.timeoutMs ?? 12_000);

  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const externalSignal = init.signal;
    const onExternalAbort = () => controller.abort();
    if (externalSignal) {
      if (externalSignal.aborted) {
        clearTimeout(timer);
        throw externalSignal.reason ?? new Error("Aborted");
      }
      externalSignal.addEventListener("abort", onExternalAbort, { once: true });
    }

    try {
      const response = await fetch(input, { ...init, signal: controller.signal });
      clearTimeout(timer);
      if (externalSignal) externalSignal.removeEventListener("abort", onExternalAbort);

      if (!RETRYABLE_STATUSES.has(response.status) || attempt === maxRetries) {
        return response;
      }

      const waitMs = computeBackoffMs(attempt, baseDelayMs, response.headers.get("retry-after"));
      await sleep(waitMs);
    } catch (err) {
      clearTimeout(timer);
      if (externalSignal) externalSignal.removeEventListener("abort", onExternalAbort);
      lastError = err;
      if (externalSignal?.aborted || attempt === maxRetries) {
        throw err;
      }
      const waitMs = computeBackoffMs(attempt, baseDelayMs, null);
      await sleep(waitMs);
    }
  }

  throw lastError instanceof Error ? lastError : new Error("Network request failed");
}
