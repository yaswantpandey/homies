import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import type { EmailOtpType } from "@supabase/supabase-js";

function getSafeNextPath(raw: string | null): string {
  const candidate = raw?.trim();
  if (
    !candidate ||
    !candidate.startsWith("/") ||
    candidate.startsWith("//") ||
    candidate.startsWith("/\\") ||
    /[\r\n]/.test(candidate)
  ) {
    return "/";
  }
  try {
    const parsed = new URL(candidate, "https://homies.local");
    if (parsed.origin !== "https://homies.local") return "/";
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return "/";
  }
}

const VALID_OTP_TYPES = new Set<EmailOtpType>([
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
]);

// GET /auth/callback — Exchanges Supabase PKCE code or email verification token_hash for session cookies
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const rawType = url.searchParams.get("type") as EmailOtpType | null;
  const safeNext = rawType === "recovery"
    ? "/auth/update-password"
    : getSafeNextPath(url.searchParams.get("next"));
  // Behind a reverse proxy request.url can contain the internal bind address.
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  const origin = configured ? new URL(configured).origin : url.origin;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "";
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    "";

  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.redirect(`${origin}/auth?error=oauth_callback_failed`);
  }

  const response = NextResponse.redirect(`${origin}${safeNext}`);
  response.headers.set("Cache-Control", "private, no-store");
  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      return NextResponse.redirect(`${origin}/auth?error=oauth_exchange_failed`);
    }
    return response;
  }

  if (tokenHash && rawType && VALID_OTP_TYPES.has(rawType)) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: rawType,
    });
    if (error) {
      return NextResponse.redirect(`${origin}/auth?error=oauth_exchange_failed`);
    }
    return response;
  }

  return NextResponse.redirect(`${origin}/auth?error=oauth_callback_failed`);
}
