"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import LockIcon from "@mui/icons-material/Lock";
import EmailIcon from "@mui/icons-material/Email";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { HomiesLogo } from "@/components/ui/HomiesLogo";
import { isServerAuthReady } from "@/lib/server-health";
import { clsx } from "clsx";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [serverReady, setServerReady] = useState<boolean | null>(null);

  useEffect(() => {
    isServerAuthReady().then(setServerReady);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please enter email and password.");
      return;
    }

    setLoading(true);
    try {
      const { adminRequest, adminSupabase, logout } = await import("@/lib/admin-client");
      await logout();
      const { error: signInErr } = await adminSupabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInErr) throw signInErr;
      try {
        await adminRequest("session");
      } catch (err) {
        await logout();
        throw err;
      }
      router.replace("/dashboard");
    } catch (err: unknown) {
      const rawMsg =
        typeof err === "object" && err !== null && "message" in err
          ? String((err as { message?: unknown }).message ?? "")
          : "";
      if (/invalid login credentials/i.test(rawMsg)) {
        setError("Invalid email or password.");
      } else if (/rate limit|too many requests/i.test(rawMsg)) {
        setError("Too many failed attempts. Please wait and try again.");
      } else if (/not configured|fetch/i.test(rawMsg) && !serverReady) {
        setError("Authentication is not configured. Contact the administrator.");
      } else {
        setError(rawMsg || "Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-12"
      style={{ background: "linear-gradient(135deg, #101A20 0%, #134E4A 100%)" }}
    >
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-7">
          <div className="inline-flex items-center justify-center mb-4">
            <HomiesLogo size="lg" subtitle="Full Home Services" />
          </div>
          <h1 className="font-display text-xl font-bold text-white">Admin Console</h1>
          <p className="text-sm text-white/60 mt-1">Authorized personnel only</p>
        </div>

        {serverReady === false && (
          <div className="mb-4 rounded-xl bg-amber-500/15 border border-amber-400/35 px-3.5 py-2.5 flex items-start gap-2 text-xs text-amber-100">
            <InfoOutlinedIcon sx={{ fontSize: 16 }} className="text-amber-300 shrink-0 mt-0.5" />
            <span>
              Server Admin setup pending: set <code className="font-mono font-bold">SUPABASE_SECRET_KEY</code> in your hosting environment to verify admin sessions.
            </span>
          </div>
        )}

        <div className="bg-white/5 backdrop-blur-xl border border-white/15 rounded-2xl p-6 sm:p-7 shadow-2xl">
          <form onSubmit={handleLogin} className="space-y-4">
            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-white/70 uppercase tracking-wider">
                Email
              </label>
              <div className="relative">
                <EmailIcon
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50"
                  style={{ fontSize: 16 }}
                />
                <input
                  aria-label="Email"
                  type="email"
                  autoComplete="email"
                  placeholder="admin@homiesapp.in"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                  }}
                  className={clsx(
                    "w-full pl-9 pr-4 py-2.5 bg-[#101A20]/80 border rounded-xl text-sm text-white placeholder-white/40 focus:outline-none transition-all",
                    error
                      ? "border-red-500/60"
                      : "border-white/15 focus:border-[#2DD4BF] focus:ring-2 focus:ring-[#2DD4BF]/25"
                  )}
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-white/70 uppercase tracking-wider">
                Password
              </label>
              <div className="relative">
                <LockIcon
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-white/45"
                  style={{ fontSize: 16 }}
                />
                <input
                  aria-label="Password"
                  type={showPass ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  className={clsx(
                    "w-full pl-9 pr-10 py-2.5 bg-[#101A20]/80 border rounded-xl text-sm text-white placeholder-white/40 focus:outline-none transition-all",
                    error
                      ? "border-red-500/60"
                      : "border-white/15 focus:border-[#2DD4BF] focus:ring-2 focus:ring-[#2DD4BF]/25"
                  )}
                />
                <button
                  type="button"
                  aria-label={showPass ? "Hide password" : "Show password"}
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/80 transition-colors"
                >
                  {showPass ? (
                    <VisibilityOffIcon style={{ fontSize: 16 }} />
                  ) : (
                    <VisibilityIcon style={{ fontSize: 16 }} />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 bg-red-500/15 border border-red-400/35 rounded-xl px-3 py-2.5">
                <div className="w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0" />
                <p className="text-xs text-red-200 font-medium">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#0F766E] hover:bg-[#115E59] disabled:opacity-60 text-white font-bold text-sm rounded-xl transition-all flex items-center justify-center gap-2 mt-2 shadow-lg cursor-pointer"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <LockIcon style={{ fontSize: 16 }} />
              )}
              {loading ? "Signing in..." : "Sign In to Admin"}
            </button>
          </form>
        </div>

        <div className="text-center mt-5">
          <Link
            href="/auth"
            className="inline-flex items-center gap-1.5 text-xs text-white/55 hover:text-white transition-colors"
          >
            <ArrowBackIcon style={{ fontSize: 14 }} /> Customer Login
          </Link>
        </div>

        <p className="text-center text-[10px] text-white/50 mt-8 leading-relaxed">
          This area is restricted to Homies administrators only.
          <br />
          Sign in with your administrator account.
        </p>
      </div>
    </div>
  );
}
