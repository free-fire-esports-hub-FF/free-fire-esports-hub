"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordForm() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setSuccess(false);

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    setBusy(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });

      if (error) throw error;

      setSuccess(true);
      setMessage("Password updated successfully! You can now log in with your new password.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not update password. Please open the reset link again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-7 space-y-4">
      <div className="relative">
        <input
          type={showPassword ? "text" : "password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          placeholder="New password (at least 8 characters)"
          required
          className="w-full rounded-xl border border-white/10 bg-black/30 p-4 pr-20 outline-none focus:border-violet-400"
        />
        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-violet-300">
          {showPassword ? "HIDE" : "SHOW"}
        </button>
      </div>

      <div className="relative">
        <input
          type={showConfirm ? "text" : "password"}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          minLength={8}
          placeholder="Confirm new password"
          required
          className="w-full rounded-xl border border-white/10 bg-black/30 p-4 pr-20 outline-none focus:border-violet-400"
        />
        <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-violet-300">
          {showConfirm ? "HIDE" : "SHOW"}
        </button>
      </div>

      {message && (
        <p role="status" className="rounded-xl border border-violet-400/20 bg-violet-500/10 p-3 text-sm text-violet-100">
          {message}
        </p>
      )}

      {success ? (
        <a href="/login" className="block w-full rounded-xl bg-violet-600 p-4 text-center font-black">
          GO TO LOGIN
        </a>
      ) : (
        <button disabled={busy} className="w-full rounded-xl bg-violet-600 p-4 font-black disabled:opacity-50">
          {busy ? "PLEASE WAIT…" : "UPDATE PASSWORD"}
        </button>
      )}
    </form>
  );
}
