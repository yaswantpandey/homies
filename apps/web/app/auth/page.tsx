"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Session, User as SupabaseUser } from "@supabase/supabase-js";
import { getSupabaseBrowserClient, hasSupabasePublicConfig } from "@/lib/supabase";
import { useAuthStore, type LoginMethod } from "@/lib/store";
import { isServerAuthReady } from "@/lib/server-health";
import { HomiesLogo } from "@/components/ui/HomiesLogo";
import EmailIcon from "@mui/icons-material/Email";
import LockIcon from "@mui/icons-material/Lock";
import PersonIcon from "@mui/icons-material/Person";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import EngineeringIcon from "@mui/icons-material/Engineering";
import { clsx } from "clsx";

type AuthMode = "signin" | "signup" | "reset";

function getSafeNextUrl(): string {
  if (typeof window === "undefined") return "/";
  const raw = new URLSearchParams(window.location.search).get("next")?.trim();
  if (
    !raw ||
    !raw.startsWith("/") ||
    raw.startsWith("//") ||
    raw.startsWith("/\\") ||
    /[\r\n]/.test(raw)
  ) {
    return "/";
  }
  try {
    const parsed = new URL(raw, "https://homies.local");
    if (parsed.origin !== "https://homies.local") return "/";
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return "/";
  }
}

function formatAuthError(err: unknown, fallback: string): string {
  const rawMsg =
    typeof err === "object" && err !== null && "message" in err
      ? String((err as { message?: unknown }).message ?? "")
      : "";
  const lower = rawMsg.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "Incorrect email or password. Please check and try again.";
  }
  if (lower.includes("email not confirmed")) {
    return "Please verify your email address from your inbox before signing in.";
  }
  if (lower.includes("user already registered") || lower.includes("already been registered")) {
    return "An account with this email already exists. Try signing in instead.";
  }
  if (lower.includes("password should be at least") || lower.includes("weak_password")) {
    return "Password is too weak. Use at least 6 characters.";
  }
  if (lower.includes("rate limit") || lower.includes("too many requests")) {
    return "Too many attempts. Please wait a few minutes and try again.";
  }
  if (lower.includes("provider is not enabled")) {
    return "Google or Email sign-in is not yet enabled in Supabase Authentication settings.";
  }
  return rawMsg || fallback;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export default function AuthPage() {
  const router = useRouter();
  const { setUser, setLoading: setStoreLoading } = useAuthStore();

  const [mode, setMode] = useState<AuthMode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleEnabled, setGoogleEnabled] = useState<boolean | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const anyBusy = googleLoading || formLoading;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const errParam = new URLSearchParams(window.location.search).get("error");
    if (errParam === "oauth_callback_failed" || errParam === "oauth_exchange_failed") {
      setError("Google sign-in could not be completed. Please try again or use Email & Password.");
    }

    const sbUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
    const sbKey =
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
    if (!hasSupabasePublicConfig() || !sbUrl || !sbKey) {
      setGoogleEnabled(false);
      return;
    }

    let active = true;
    fetch(`${sbUrl}/auth/v1/settings`, {
      headers: { apikey: sbKey },
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { external?: { google?: boolean } } | null) => {
        if (active && json?.external && typeof json.external.google === "boolean") {
          setGoogleEnabled(json.external.google);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const completeSupabaseLogin = async (
    sbUser: SupabaseUser,
    session: Session,
    method: LoginMethod,
    overrideName?: string
  ) => {
    const token = session.access_token;
    const meta = (sbUser.user_metadata ?? {}) as Record<string, unknown>;
    const metaName =
      (typeof meta.full_name === "string" && meta.full_name) ||
      (typeof meta.name === "string" && meta.name) ||
      "";
    const metaPhoto =
      (typeof meta.avatar_url === "string" && meta.avatar_url) ||
      (typeof meta.photoURL === "string" && meta.photoURL) ||
      "";
    const resolvedName =
      overrideName?.trim() ||
      metaName ||
      sbUser.email?.split("@")[0] ||
      "User";

    let serverProfile: {
      uid?: string;
      role?: "customer" | "worker" | "admin";
      name?: string;
      email?: string;
      phone?: string;
      photoURL?: string;
      avatarUrl?: string;
      membership?: "FREE" | "SMART_CARE" | "FAMILY_CARE_PLUS";
      notifications?: { whatsapp: boolean; sms: boolean };
      isVerified?: boolean;
    } | null = null;
    try {
      if (await isServerAuthReady()) {
        const res = await fetch("/api/profile", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            ...(resolvedName ? { name: resolvedName } : {}),
            ...(sbUser.email ? { email: sbUser.email } : {}),
            ...(metaPhoto ? { photoURL: metaPhoto } : {}),
            ...(sbUser.phone ? { phone: sbUser.phone } : {}),
          }),
        });
        if (res.ok) {
          const data = await res.json();
          serverProfile = data?.profile ?? null;
        }
      }
    } catch {
      // Keep client login smooth if backend profile endpoint is temporarily unreachable
    }

    setUser(
      {
        id: sbUser.id,
        name: serverProfile?.name || resolvedName,
        phone: serverProfile?.phone ?? sbUser.phone ?? "",
        photoURL: serverProfile?.photoURL || metaPhoto || undefined,
        email: serverProfile?.email || sbUser.email || undefined,
        membership: serverProfile?.membership ?? "FREE",
        notifications: serverProfile?.notifications,
      },
      token,
      method
    );

    router.push(getSafeNextUrl());
  };

  const handleGoogleLogin = async () => {
    setError("");
    setNotice("");

    const sbUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
    const sbKey =
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

    if (!sbUrl || !sbKey) {
      setError("Supabase auth configuration is missing. Contact support or try later.");
      return;
    }

    setGoogleLoading(true);
    setStoreLoading(true);
    try {
      let isGoogleReady = googleEnabled;
      if (isGoogleReady === null) {
        const res = await fetch(`${sbUrl}/auth/v1/settings`, {
          headers: { apikey: sbKey },
          cache: "no-store",
        }).catch(() => null);
        if (res && res.ok) {
          const settingsJson = (await res.json().catch(() => null)) as {
            external?: { google?: boolean };
          } | null;
          if (typeof settingsJson?.external?.google === "boolean") {
            isGoogleReady = settingsJson.external.google;
            setGoogleEnabled(isGoogleReady);
          }
        }
      }

      if (isGoogleReady === false) {
        setError(
          "Google Sign-In is not enabled in Supabase yet (Client ID/Secret missing). Please sign in or Create Account below using Gmail & Password."
        );
        setGoogleLoading(false);
        setStoreLoading(false);
        return;
      }

      const supabase = getSupabaseBrowserClient();
      const nextUrl = getSafeNextUrl();
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextUrl)}`;
      const { error: oauthErr } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo },
      });
      if (oauthErr) throw oauthErr;
    } catch (err: unknown) {
      setError(formatAuthError(err, "Google sign-in failed. Please try again."));
      setGoogleLoading(false);
      setStoreLoading(false);
    }
  };

  const handleEmailAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");

    const cleanEmail = email.trim();
    if (!isValidEmail(cleanEmail)) {
      setError("Please enter a valid Gmail or email address.");
      return;
    }

    const supabase = getSupabaseBrowserClient();

    if (mode === "reset") {
      setFormLoading(true);
      try {
        const { error: resetErr } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: `${window.location.origin}/auth`,
        });
        if (resetErr) throw resetErr;
        setNotice(
          `Password reset link sent to ${cleanEmail}. Check your inbox or spam folder.`
        );
      } catch (err: unknown) {
        setError(formatAuthError(err, "Could not send password reset email."));
      } finally {
        setFormLoading(false);
      }
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (mode === "signup") {
      if (name.trim().length < 2) {
        setError("Enter your full name (minimum 2 characters).");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match. Please re-enter carefully.");
        return;
      }
    }

    setFormLoading(true);
    setStoreLoading(true);
    try {
      if (mode === "signin") {
        const { data, error: signInErr } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (signInErr) throw signInErr;
        if (!data.user || !data.session) {
          throw new Error("Could not establish user session.");
        }
        await completeSupabaseLogin(data.user, data.session, "email");
      } else {
        const cleanName = name.trim();
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: { full_name: cleanName, name: cleanName },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(getSafeNextUrl())}`,
          },
        });
        if (signUpErr) throw signUpErr;
        if (data.user && data.session) {
          await completeSupabaseLogin(data.user, data.session, "email", cleanName);
        } else {
          setNotice(
            `Verification link sent to ${cleanEmail}. Confirm your email and sign in.`
          );
          setMode("signin");
        }
      }
    } catch (err: unknown) {
      setError(
        formatAuthError(
          err,
          mode === "signin"
            ? "Sign in failed. Please check your credentials."
            : "Account creation failed. Please try again."
        )
      );
    } finally {
      setFormLoading(false);
      setStoreLoading(false);
    }
  };

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError("");
    setNotice("");
  };

  return (
    <div className="min-h-screen w-full bg-surface md:bg-canvas flex flex-col md:items-center md:justify-center md:p-6">
      {/* Main Full-Screen on Mobile / Clean Centered Container on Desktop */}
      <div className="flex-1 md:flex-initial w-full md:max-w-[440px] bg-surface md:rounded-2xl md:border md:border-line md:shadow-card px-5 py-7 sm:px-8 sm:py-8 flex flex-col justify-between text-ink">
        <div className="space-y-5">
          {/* Clean Centered Homies Logo */}
          <div className="flex justify-center pt-1 pb-2">
            <Link href="/" aria-label="Homies Home" className="inline-flex items-center">
              <HomiesLogo
                size="lg"
                darkText
                subtitle="Full Home"
                subtitleAccent="Services"
              />
            </Link>
          </div>

          {/* Account Mode Tabs */}
          <div className="flex items-center justify-between gap-2">
              {mode === "reset" ? (
                <button
                  type="button"
                  onClick={() => switchMode("signin")}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline cursor-pointer"
                >
                  <ArrowBackIcon sx={{ fontSize: 16 }} />
                  Back to Sign In
                </button>
              ) : (
                <div className="flex-1 grid grid-cols-2 p-1 rounded-xl bg-elevated border border-line">
                  <button
                    type="button"
                    onClick={() => switchMode("signin")}
                    className={clsx(
                      "py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer",
                      mode === "signin"
                        ? "bg-primary-cta text-white shadow-xs"
                        : "text-ink-secondary hover:text-ink"
                    )}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => switchMode("signup")}
                    className={clsx(
                      "py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer",
                      mode === "signup"
                        ? "bg-primary-cta text-white shadow-xs"
                        : "text-ink-secondary hover:text-ink"
                    )}
                  >
                    Create Account
                  </button>
                </div>
              )}
            </div>

            {/* Google Sign-In CTA */}
            {mode !== "reset" && (
              <>
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={anyBusy}
                  className="w-full h-12 flex items-center justify-center gap-3 px-4 rounded-xl border border-line bg-surface hover:bg-elevated hover:border-primary/40 transition-all active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed font-bold text-ink text-sm shadow-xs cursor-pointer"
                >
                  {googleLoading ? (
                    <span className="w-5 h-5 border-2 border-line border-t-primary rounded-full animate-spin" />
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                      <path
                        d="M43.611 20.083H42V20H24v8h11.303C33.654 32.657 29.332 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
                        fill="#FFC107"
                      />
                      <path
                        d="M6.306 14.691l6.571 4.819C14.655 15.108 19.001 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"
                        fill="#FF3D00"
                      />
                      <path
                        d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.311 0-9.821-3.317-11.504-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"
                        fill="#4CAF50"
                      />
                      <path
                        d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C42.021 35.056 44 29.867 44 24c0-1.341-.138-2.65-.389-3.917z"
                        fill="#1976D2"
                      />
                    </svg>
                  )}
                  <span>
                    {googleLoading
                      ? "Connecting to Google..."
                      : mode === "signup"
                      ? "Sign up with Google"
                      : "Continue with Google"}
                  </span>
                </button>

                <div className="relative flex items-center gap-3">
                  <div className="flex-1 h-px bg-line" />
                  <span className="text-[11px] font-bold text-ink-secondary uppercase tracking-wider">
                    or use Gmail / Email &amp; Password
                  </span>
                  <div className="flex-1 h-px bg-line" />
                </div>
              </>
            )}

            {/* Alerts */}
            {error && (
              <div className="p-3 rounded-xl bg-accent-red-light border border-accent-red/25 flex items-start gap-2 text-xs text-accent-red font-medium">
                <ErrorOutlineIcon sx={{ fontSize: 17 }} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {notice && (
              <div className="p-3 rounded-xl bg-primary-tint border border-primary/25 flex items-start gap-2 text-xs text-primary font-semibold">
                <CheckCircleIcon sx={{ fontSize: 17 }} className="shrink-0 mt-0.5" />
                <span>{notice}</span>
              </div>
            )}

            {/* Email / Gmail & Password Form */}
            <form onSubmit={handleEmailAuthSubmit} className="space-y-4">
              {mode === "signup" && (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="block text-xs font-bold text-ink mb-1.5"
                  >
                    Full Name
                  </label>
                  <div className="relative">
                    <PersonIcon
                      sx={{ fontSize: 18 }}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-secondary"
                    />
                    <input
                      id="auth-name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        setError("");
                      }}
                      placeholder="e.g. Amit Sharma"
                      className="w-full h-11 pl-10 pr-4 text-sm bg-canvas text-ink placeholder:text-ink-secondary border border-line rounded-xl focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-bold text-ink mb-1.5"
                >
                  Gmail / Email Address
                </label>
                <div className="relative">
                  <EmailIcon
                    sx={{ fontSize: 18 }}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-secondary"
                  />
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError("");
                    }}
                    placeholder="you@gmail.com"
                    className="w-full h-11 pl-10 pr-4 text-sm bg-canvas text-ink placeholder:text-ink-secondary border border-line rounded-xl focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              {mode !== "reset" && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="auth-password"
                      className="text-xs font-bold text-ink"
                    >
                      Password
                    </label>
                    {mode === "signin" && (
                      <button
                        type="button"
                        onClick={() => switchMode("reset")}
                        className="text-xs font-bold text-primary hover:underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <LockIcon
                      sx={{ fontSize: 18 }}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-secondary"
                    />
                    <input
                      id="auth-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete={
                        mode === "signup" ? "new-password" : "current-password"
                      }
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setError("");
                      }}
                      placeholder={
                        mode === "signup"
                          ? "Create password (min 6 chars)"
                          : "Enter your password"
                      }
                      className="w-full h-11 pl-10 pr-11 text-sm bg-canvas text-ink placeholder:text-ink-secondary border border-line rounded-xl focus:outline-none focus:border-primary"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-ink-secondary hover:text-ink cursor-pointer"
                    >
                      {showPassword ? (
                        <VisibilityOffIcon sx={{ fontSize: 18 }} />
                      ) : (
                        <VisibilityIcon sx={{ fontSize: 18 }} />
                      )}
                    </button>
                  </div>
                </div>
              )}

              {mode === "signup" && (
                <div>
                  <label
                    htmlFor="auth-confirm-password"
                    className="block text-xs font-bold text-ink mb-1.5"
                  >
                    Confirm Password
                  </label>
                  <div className="relative">
                    <LockIcon
                      sx={{ fontSize: 18 }}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-secondary"
                    />
                    <input
                      id="auth-confirm-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        setError("");
                      }}
                      placeholder="Re-enter password"
                      className="w-full h-11 pl-10 pr-4 text-sm bg-canvas text-ink placeholder:text-ink-secondary border border-line rounded-xl focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={anyBusy}
                className="w-full h-12 rounded-xl bg-primary-cta hover:bg-primary-deep text-white font-bold text-sm shadow-xs transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
              >
                {formLoading && (
                  <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                )}
                <span>
                  {formLoading
                    ? mode === "signup"
                      ? "Creating Account..."
                      : mode === "reset"
                      ? "Sending Reset Link..."
                      : "Signing In..."
                    : mode === "signup"
                    ? "Create Account & Continue"
                    : mode === "reset"
                    ? "Send Password Reset Link"
                    : "Sign In with Email"}
                </span>
              </button>
            </form>

            <p className="text-[11px] text-ink-secondary text-center">
              By continuing, you agree to Homies&apos;{" "}
              <Link href="/terms" className="text-primary font-semibold hover:underline">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="text-primary font-semibold hover:underline">
                Privacy Policy
              </Link>
              .
            </p>
          </div>

          {/* Join as Technician Partner CTA */}
          <div className="pt-5 mt-6 border-t border-line flex items-center justify-center text-xs">
            <Link
              href="/worker/register"
              className="inline-flex items-center gap-1.5 font-bold text-primary hover:underline"
            >
              <EngineeringIcon sx={{ fontSize: 16 }} />
              Join as Technician Partner
            </Link>
          </div>
      </div>
    </div>
  );
}
