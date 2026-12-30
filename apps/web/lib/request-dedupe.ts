const inFlightPromises = new Map<string, Promise<unknown>>();

/**
 * Deduplicates concurrent identical client requests so double clicks or duplicate mounts
 * share one active network call rather than firing overlapping mutations or fetches.
 */
export function dedupeInFlight<T>(key: string, task: () => Promise<T>): Promise<T> {
  const existing = inFlightPromises.get(key) as Promise<T> | undefined;
  if (existing) return existing;

  const promise = task().finally(() => {
    if (inFlightPromises.get(key) === promise) {
      inFlightPromises.delete(key);
    }
  });
  inFlightPromises.set(key, promise);
  return promise;
}

/** Generates a URL-safe random idempotency token for safe API retries. */
export function createIdempotencyKey(prefix = "req"): string {
  const rand =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID().replace(/-/g, "")
      : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
  return `${prefix}_${rand}`.slice(0, 64);
}
