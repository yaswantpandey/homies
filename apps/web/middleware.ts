import { NextRequest, NextResponse } from "next/server";
import { isTrustedMutationRequest, resolveRequestHost } from "@/lib/csrf";

export function middleware(req: NextRequest) {
  const host = resolveRequestHost(req.headers);
  const proto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
  const isLocalHost =
    host.startsWith("localhost") ||
    host.startsWith("127.0.0.1") ||
    host.startsWith("10.0.2.2");

  // Enforce HTTPS for non-local production traffic when terminated upstream over HTTP
  if (process.env.NODE_ENV === "production" && proto === "http" && host && !isLocalHost) {
    const httpsUrl = req.nextUrl.clone();
    httpsUrl.protocol = "https:";
    return NextResponse.redirect(httpsUrl, 308);
  }

  // CSRF defense-in-depth on API state-changing methods
  if (
    req.nextUrl.pathname.startsWith("/api/") &&
    !isTrustedMutationRequest(req.method, req.headers)
  ) {
    return NextResponse.json(
      { error: "Cross-origin state mutation rejected" },
      { status: 403 }
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/:path*", "/((?!_next/static|_next/image|favicon.ico).*)"],
};
