"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import LockIcon from "@mui/icons-material/Lock";
import EmailIcon from "@mui/icons-material/Email";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { clsx } from "clsx";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail]         = useState("");
  const [password, setPassword]   = useState("");
  const [showPass, setShowPass]   = useState(false);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please enter email and password.");
      return;
    }

    setLoading(true);
    try {
      const { auth } = await import("@/lib/firebase");
      const { signInWithEmailAndPassword } = await import("firebase/auth");

      const result = await signInWithEmailAndPassword(auth, email, password);
      const token = await result.user.getIdToken();

      // Store admin session
      document.cookie = `admin_token=${token}; path=/; max-age=3600; SameSite=Strict`;
      sessionStorage.setItem("admin_token", token);
      sessionStorage.setItem("admin_email", email);

      router.push("/dashboard");
    } catch (err: any) {
      if (err?.code === "auth/user-not-found" || err?.code === "auth/wrong-password" || err?.code === "auth/invalid-credential") {
        setError("Invalid email or password.");
      } else if (err?.code === "auth/too-many-requests") {
        setError("Too many failed attempts. Please wait and try again.");
      } else if (err?.code === "auth/configuration-not-found") {
        // Dev fallback: allow any login
        sessionStorage.setItem("admin_token", "dev-admin-token");
        sessionStorage.setItem("admin_email", email);
        router.push("/dashboard");
      } else {
        setError(err?.message ?? "Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12"
      style={{ background: "linear-gradient(135deg, #0F172A 0%, #1E1B4B 100%)" }}>
      <div className="w-full max-w-sm">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2.5 mb-6">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)", boxShadow: "0 0 20px rgba(99,102,241,0.5)" }}>
              <span className="text-white font-black text-base">H</span>
            </div>
            <span className="font-extrabold text-2xl text-white">
              Homies<span className="text-violet-400">App</span>
            </span>
          </div>
          <h1 className="text-xl font-bold text-white">Admin Console</h1>
          <p className="text-sm text-white/50 mt-1">Authorized personnel only</p>
        </div>

        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-7 shadow-2xl">
          <form onSubmit={handleLogin} className="space-y-4">

            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-white/60 uppercase tracking-wider">Email</label>
              <div className="relative">
                <EmailIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" style={{ fontSize: 16 }} />
                <input
                  type="email"
                  autoComplete="email"
                  placeholder="admin@homiesapp.in"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(""); }}
                  className={clsx(
                    "w-full pl-9 pr-4 py-2.5 bg-white/8 border rounded-xl text-sm text-white placeholder-white/25 focus:outline-none transition-all",
                    error ? "border-red-500/60" : "border-white/15 focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/20"
                  )}
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-white/60 uppercase tracking-wider">Password</label>
              <div className="relative">
                <LockIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" style={{ fontSize: 16 }} />
                <input
                  type={showPass ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(""); }}
                  className={clsx(
                    "w-full pl-9 pr-10 py-2.5 bg-white/8 border rounded-xl text-sm text-white placeholder-white/25 focus:outline-none transition-all",
                    error ? "border-red-500/60" : "border-white/15 focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/20"
                  )}
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                  {showPass ? <VisibilityOffIcon style={{ fontSize: 16 }} /> : <VisibilityIcon style={{ fontSize: 16 }} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 rounded-xl px-3 py-2.5">
                <div className="w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0" />
                <p className="text-xs text-red-400 font-medium">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold text-sm rounded-xl transition-all flex items-center justify-center gap-2 mt-2"
              style={{ boxShadow: "0 4px 14px rgba(99,102,241,0.4)" }}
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
          <Link href="/auth" className="inline-flex items-center gap-1.5 text-xs text-white/40 hover:text-white/70 transition-colors">
            <ArrowBackIcon style={{ fontSize: 14 }} /> Customer Login
          </Link>
        </div>

        <p className="text-center text-[10px] text-white/20 mt-8">
          This area is restricted to HomiesApp administrators only.<br />
          Unauthorized access attempts are logged.
        </p>
      </div>
    </div>
  );
}
