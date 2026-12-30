const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export function resolveRequestHost(headers: { get(name: string): string | null }): string {
  const forwarded = headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwarded || headers.get("host")?.trim() || "";
  return host.toLowerCase();
}

/**
 * Validates browser fetch metadata & Origin/Referer headers for state-changing routes.
 * Rejects cross-site browser requests (CSRF) while allowing native mobile apps / CLI clients
 * that do not emit Origin or Sec-Fetch-Site headers.
 */
export function isTrustedMutationRequest(
  method: string,
  headers: { get(name: string): string | null }
): boolean {
  if (!MUTATING_METHODS.has(method.toUpperCase())) return true;

  const secFetchSite = headers.get("sec-fetch-site")?.trim().toLowerCase();
  if (secFetchSite === "cross-site") {
    return false;
  }

  const expectedHost = resolveRequestHost(headers);
  const origin = headers.get("origin")?.trim();
  if (origin) {
    if (!expectedHost) return false;
    try {
      const parsed = new URL(origin);
      return parsed.host.toLowerCase() === expectedHost;
    } catch {
      return false;
    }
  }

  const referer = headers.get("referer")?.trim();
  if (referer && expectedHost) {
    try {
      const parsed = new URL(referer);
      return parsed.host.toLowerCase() === expectedHost;
    } catch {
      return false;
    }
  }

  return true;
}
