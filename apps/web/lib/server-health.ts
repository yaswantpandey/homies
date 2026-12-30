"use client";

let cachedServerReady: boolean | null = null;
let pendingProbe: Promise<boolean> | null = null;

/**
 * Checks whether server-side Supabase backend credentials are active on this deployment.
 * Prevents noisy background 401/503 network failures on static deployments while
 * immediately enabling full live sync once SUPABASE_SECRET_KEY is configured.
 */
export async function isServerAuthReady(signal?: AbortSignal): Promise<boolean> {
  if (cachedServerReady !== null) {
    return cachedServerReady;
  }

  if (!pendingProbe) {
    pendingProbe = fetch("/api/health", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) return false;
        const data = await res.json().catch(() => null);
        return Boolean(data?.serverAuthReady);
      })
      .catch(() => false)
      .then((ready) => {
        cachedServerReady = ready;
        return ready;
      })
      .finally(() => {
        pendingProbe = null;
      });
  }

  if (signal?.aborted) {
    return false;
  }

  return pendingProbe;
}

export function resetServerAuthCache() {
  cachedServerReady = null;
}
