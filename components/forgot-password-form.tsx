"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      });

      if (error) throw error;
      setMessage("If an account exists for this email, a password reset link has been sent. Please check your inbox and spam folder.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-7 space-y-4">
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email address"
        required
        className="w-full rounded-xl border border-white/10 bg-black/30 p-4 outline-none focus:border-violet-400"
      />
      {message && (
        <p role="status" className="rounded-xl border border-violet-400/20 bg-violet-500/10 p-3 text-sm text-violet-100">
          {message}
        </p>
      )}
      <button disabled={busy} className="w-full rounded-xl bg-violet-600 p-4 font-black disabled:opacity-50">
        {busy ? "PLEASE WAIT…" : "SEND RESET LINK"}
      </button>
    </form>
  );
}
