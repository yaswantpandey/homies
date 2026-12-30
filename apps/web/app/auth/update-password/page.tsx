"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function UpdatePassword() {
  const [state, setState] = useState<"checking" | "expired" | "ready" | "saving" | "done">("checking");
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    getSupabaseBrowserClient().auth.getUser().then(({ data, error }) => {
      if (active) setState(!error && data.user ? "ready" : "expired");
    }).catch(() => { if (active) setState("expired"); });
    return () => { active = false; };
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state !== "ready") return;
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    if (password.length < 6) return setError("Use at least 6 characters.");
    if (password !== form.get("confirm")) return setError("Passwords do not match.");
    setState("saving");
    setError("");
    try {
      const { error } = await getSupabaseBrowserClient().auth.updateUser({ password });
      if (error) throw error;
      setState("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update password. Try again.");
      setState("ready");
    }
  }

  return (
    <main className="min-h-screen grid place-items-center bg-canvas p-5 text-ink">
      <section className="w-full max-w-sm space-y-5 rounded-2xl bg-surface border border-line p-6">
        <h1 className="text-xl font-bold">Set a new password</h1>
        {state === "checking" ? <p>Checking your reset link…</p> :
          state === "expired" ? <p>This link has expired. Request a new link from <Link href="/auth" className="underline">Sign In</Link>.</p> :
          state === "done" ? <p>Password updated. <Link href="/profile" className="underline">Go to your account</Link></p> :
          <form onSubmit={save} className="space-y-4">
            <Input label="New password" name="password" type="password" autoComplete="new-password" minLength={6} required />
            <Input label="Confirm new password" name="confirm" type="password" autoComplete="new-password" minLength={6} required />
            {error && <p role="alert" className="text-accent-red">{error}</p>}
            <Button type="submit" fullWidth loading={state === "saving"}>Update password</Button>
          </form>}
      </section>
    </main>
  );
}
