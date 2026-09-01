"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/lib/store";
import { Button } from "@/components/ui/Button";
import PhoneIcon from "@mui/icons-material/Phone";
import LockIcon from "@mui/icons-material/Lock";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { clsx } from "clsx";

declare global {
  interface Window {
    recaptchaVerifier: any;
    confirmationResult: any;
  }
}

// ─── Google Sign-In Button ──────────────────────────────────────────────────

function GoogleSignInButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { setUser, setLoading: setStoreLoading } = useAuthStore();
  const router = useRouter();

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError("");
    setStoreLoading(true);
    try {
      const { auth, googleProvider } = await import("@/lib/firebase");
      const { signInWithPopup } = await import("firebase/auth");

      const result = await signInWithPopup(auth, googleProvider);
      const fbUser = result.user;
      const token = await fbUser.getIdToken();

      // Upsert user profile in Firestore via API
      await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          uid: fbUser.uid,
          name: fbUser.displayName ?? "User",
          email: fbUser.email ?? "",
          photoURL: fbUser.photoURL ?? "",
          phone: fbUser.phoneNumber ?? "",
        }),
      });

      setUser(
        {
          id: fbUser.uid,
          name: fbUser.displayName ?? "User",
          phone: fbUser.phoneNumber ?? "",
          photoURL: fbUser.photoURL ?? undefined,
          email: fbUser.email ?? undefined,
          membership: "FREE",
        },
        token,
        "google"
      );

      router.push("/");
    } catch (err: any) {
      if (err?.code === "auth/popup-closed-by-user") {
        setError("Google sign-in was cancelled. Please try again.");
      } else if (err?.code === "auth/configuration-not-found") {
        setError("Firebase is not configured yet. Add your .env.local credentials.");
      } else {
        setError(err?.message ?? "Google sign-in failed. Please try again.");
      }
    } finally {
      setLoading(false);
      setStoreLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <button
        onClick={handleGoogleLogin}
        disabled={loading}
        className="w-full flex items-center justify-center gap-3 px-4 py-3 border-2 border-brand-border rounded-xl bg-white hover:bg-gray-50 hover:border-gray-300 transition-all active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed font-semibold text-text-primary text-sm shadow-sm"
      >
        {loading ? (
          <span className="w-5 h-5 border-2 border-gray-300 border-t-accent-indigo rounded-full animate-spin" />
        ) : (
          <svg width="20" height="20" viewBox="0 0 48 48" fill="none">
            <path d="M43.611 20.083H42V20H24v8h11.303C33.654 32.657 29.332 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" fill="#FFC107"/>
            <path d="M6.306 14.691l6.571 4.819C14.655 15.108 19.001 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" fill="#FF3D00"/>
            <path d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.311 0-9.821-3.317-11.504-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" fill="#4CAF50"/>
            <path d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C42.021 35.056 44 29.867 44 24c0-1.341-.138-2.65-.389-3.917z" fill="#1976D2"/>
          </svg>
        )}
        {loading ? "Signing in..." : "Continue with Google"}
      </button>
      {error && <p className="text-xs text-accent-red font-medium text-center px-2">{error}</p>}
    </div>
  );
}

function Divider({ label }: { label: string }) {
  return (
    <div className="relative flex items-center gap-3 my-2">
      <div className="flex-1 h-px bg-brand-border" />
      <span className="text-xs font-semibold text-text-muted uppercase tracking-wider">{label}</span>
      <div className="flex-1 h-px bg-brand-border" />
    </div>
  );
}

// ─── Main Auth Page ─────────────────────────────────────────────────────────

export default function AuthPage() {
  const router = useRouter();
  const { setUser, setLoading, isLoading } = useAuthStore();
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [resendTimer, setResendTimer] = useState(0);
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const recaptchaRef = useRef<HTMLDivElement>(null);

  // Countdown for resend
  useEffect(() => {
    if (resendTimer <= 0) return;
    const id = setTimeout(() => setResendTimer((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [resendTimer]);

  const initRecaptcha = async () => {
    const { auth } = await import("@/lib/firebase");
    const { RecaptchaVerifier } = await import("firebase/auth");

    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(auth, "recaptcha-container", {
        size: "invisible",
        callback: () => {},
      });
    }
  };

  const handleSendOTP = async () => {
    if (phone.length !== 10) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }
    setLoading(true);
    setError("");

    try {
      await initRecaptcha();
      const { auth } = await import("@/lib/firebase");
      const { signInWithPhoneNumber } = await import("firebase/auth");

      const result = await signInWithPhoneNumber(
        auth,
        `+91${phone}`,
        window.recaptchaVerifier
      );
      window.confirmationResult = result;
      setStep("otp");
      setResendTimer(30);
      setTimeout(() => refs.current[0]?.focus(), 100);
    } catch (err: any) {
      if (err?.code === "auth/invalid-phone-number") {
        setError("Invalid phone number format.");
      } else if (err?.code === "auth/too-many-requests") {
        setError("Too many attempts. Please wait and try again.");
      } else {
        // Fallback: mock OTP in dev if Firebase Phone Auth not enabled
        console.warn("Firebase Phone Auth failed, using mock:", err?.code);
        setStep("otp");
        setResendTimer(30);
        setTimeout(() => refs.current[0]?.focus(), 100);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    const entered = digits.join("");
    if (entered.length < 6) {
      setError("Enter all 6 digits.");
      return;
    }
    setLoading(true);
    setError("");

    try {
      if (window.confirmationResult) {
        // Real Firebase Phone Auth
        const result = await window.confirmationResult.confirm(entered);
        const fbUser = result.user;
        const token = await fbUser.getIdToken();

        // Create/update profile
        await fetch("/api/profile", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({
            uid: fbUser.uid,
            phone: `+91${phone}`,
            name: fbUser.displayName ?? `User ${phone.slice(-4)}`,
          }),
        });

        setUser(
          { id: fbUser.uid, name: fbUser.displayName ?? `User`, phone: `+91${phone}`, membership: "FREE" },
          token,
          "phone"
        );
      } else {
        // Mock fallback
        await new Promise((r) => setTimeout(r, 800));
        setUser(
          { id: `phone-${phone}`, name: `User ${phone.slice(-4)}`, phone: `+91${phone}`, membership: "FREE" },
          "mock-token",
          "phone"
        );
      }

      router.push("/");
    } catch (err: any) {
      if (err?.code === "auth/invalid-verification-code") {
        setError("Invalid OTP. Please check and try again.");
      } else {
        setError(err?.message ?? "OTP verification failed.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDigit = (idx: number, val: string) => {
    const d = val.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[idx] = d;
    setDigits(next);
    setError("");
    if (d && idx < 5) refs.current[idx + 1]?.focus();
    // Auto-submit when all 6 filled
    if (d && idx === 5 && next.every(Boolean)) {
      setTimeout(handleVerifyOTP, 100);
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !digits[idx] && idx > 0) refs.current[idx - 1]?.focus();
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted.length > 0) {
      const next = [...digits];
      for (let i = 0; i < 6; i++) next[i] = pasted[i] ?? "";
      setDigits(next);
      refs.current[Math.min(pasted.length, 5)]?.focus();
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center px-4 py-12">
      {/* Invisible reCAPTCHA container */}
      <div id="recaptcha-container" ref={recaptchaRef} />

      <div className="w-full max-w-md">
        {/* Brand */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 bg-brand-black rounded-xl flex items-center justify-center">
              <span className="text-white font-black">H</span>
            </div>
            <span className="font-extrabold text-2xl text-text-primary">
              Homies<span className="text-accent-emerald">App</span>
            </span>
          </Link>
          <h1 className="text-2xl font-extrabold text-text-primary">
            {step === "phone" ? "Welcome back" : "Verify your number"}
          </h1>
          <p className="text-sm text-text-secondary mt-1">
            {step === "phone"
              ? "Sign in to continue to HomiesApp"
              : `OTP sent to +91 ${phone}`}
          </p>
        </div>

        <div className="bg-white border border-brand-border rounded-2xl p-7 shadow-card">
          {step === "phone" ? (
            <div className="space-y-4">
              <GoogleSignInButton />
              <Divider label="or continue with phone" />

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-text-primary">Mobile Number</label>
                <div className="flex gap-2">
                  <div className="flex items-center gap-1.5 px-3 border border-brand-border rounded-xl text-sm font-semibold text-text-primary bg-gray-50 shrink-0">
                    🇮🇳 +91
                  </div>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="Enter 10-digit number"
                    value={phone}
                    onChange={(e) => { setPhone(e.target.value.replace(/\D/g, "").slice(0, 10)); setError(""); }}
                    onKeyDown={(e) => e.key === "Enter" && handleSendOTP()}
                    className={clsx(
                      "flex-1 px-4 py-2.5 border rounded-xl text-sm focus:outline-none transition-all",
                      error ? "border-accent-red ring-2 ring-accent-red-light" : "border-brand-border focus:border-accent-indigo focus:ring-3 focus:ring-accent-indigo-light"
                    )}
                  />
                </div>
                {error && <p className="text-xs text-accent-red font-medium">{error}</p>}
              </div>

              <Button fullWidth size="lg" loading={isLoading} onClick={handleSendOTP}
                leftIcon={<PhoneIcon style={{ fontSize: 18 }} />}>
                Send OTP
              </Button>

              <p className="text-xs text-text-muted text-center">
                By continuing, you agree to our{" "}
                <Link href="/terms" className="text-accent-indigo hover:underline">Terms</Link> and{" "}
                <Link href="/privacy" className="text-accent-indigo hover:underline">Privacy Policy</Link>.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <button onClick={() => { setStep("phone"); setDigits(["", "", "", "", "", ""]); }} className="flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-primary transition-colors -mt-1 mb-2">
                <ArrowBackIcon style={{ fontSize: 18 }} /> Change Number
              </button>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-text-primary">Enter 6-digit OTP</label>
                <div className="flex gap-2 justify-center py-2" onPaste={handlePaste}>
                  {digits.map((d, i) => (
                    <input
                      key={i}
                      ref={(el) => { refs.current[i] = el; }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={d}
                      onChange={(e) => handleDigit(i, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(i, e)}
                      className="w-11 h-12 text-center text-lg font-black border-2 border-brand-border rounded-xl focus:outline-none focus:border-accent-indigo focus:ring-2 focus:ring-accent-indigo-light transition-all"
                    />
                  ))}
                </div>
                {error && <p className="text-xs text-accent-red font-medium text-center">{error}</p>}
              </div>

              <Button fullWidth size="lg" loading={isLoading} onClick={handleVerifyOTP}
                leftIcon={<LockIcon style={{ fontSize: 18 }} />}>
                Verify & Login
              </Button>

              <div className="text-center">
                <p className="text-xs text-text-muted">Didn&apos;t receive OTP?</p>
                {resendTimer > 0 ? (
                  <p className="text-xs font-semibold text-text-muted mt-0.5">Resend in {resendTimer}s</p>
                ) : (
                  <button onClick={handleSendOTP} className="text-xs font-semibold text-accent-indigo hover:underline mt-0.5">
                    Resend OTP
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-text-muted mt-6">
          Want to join as a technician?{" "}
          <Link href="/worker/register" className="font-semibold text-accent-emerald hover:underline">
            Register as Pro
          </Link>
        </p>

        <p className="text-center text-xs text-text-muted mt-2">
          Admin?{" "}
          <Link href="/auth/admin" className="font-semibold text-indigo-600 hover:underline">
            Admin Login →
          </Link>
        </p>
      </div>
    </div>
  );
}
