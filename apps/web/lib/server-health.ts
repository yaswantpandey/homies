"use client";

let readyUntil = 0;
let pendingProbe: Promise<boolean> | null = null;

/**
 * Checks whether server-side Supabase backend credentials are active on this deployment.
 * Prevents noisy background 401/503 network failures on static deployments while
 * immediately enabling full live sync once SUPABASE_SECRET_KEY is configured.
 */
export async function isServerAuthReady(signal?: AbortSignal): Promise<boolean> {
  if (signal?.aborted) return false;
  if (Date.now() < readyUntil) return true;

  if (!pendingProbe) {
    pendingProbe = fetch("/api/health", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) return false;
        const data = await res.json().catch(() => null);
        return Boolean(data?.serverAuthReady);
      })
      .catch(() => false)
      .then((ready) => {
        readyUntil = ready ? Date.now() + 30_000 : 0;
        return ready;
      })
      .finally(() => {
        pendingProbe = null;
      });
  }

  const result = await pendingProbe;
  return !signal?.aborted && result;
}

export function resetServerAuthCache() {
  readyUntil = 0;
}
