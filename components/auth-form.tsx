"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const params = useSearchParams();
  const [type, setType] = useState<"player" | "team_owner">(
    params.get("type") === "team" ? "team_owner" : "player"
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);

  async function resendVerification() {
    setBusy(true);
    setMessage("");

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resend({
        type: "signup",
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) throw error;
      setMessage("Verification email sent again. Please check your inbox and spam folder.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not send verification email.");
    } finally {
      setBusy(false);
    }
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    setNeedsVerification(false);

    try {
      const supabase = createClient();

      if (mode === "register") {
        if (password !== confirmPassword) {
          throw new Error("Passwords do not match.");
        }

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
            data: {
              display_name: name,
              account_type: type,
            },
          },
        });

        if (error) throw error;

        if (data.session) {
          window.location.href = "/dashboard";
          return;
        }

        setNeedsVerification(true);
        setMessage("Account created! Please verify your email using the link we sent you before logging in.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          if (
            error.message.toLowerCase().includes("email not confirmed") ||
            error.code === "email_not_confirmed"
          ) {
            setNeedsVerification(true);
            throw new Error("Your email is not verified yet. Please verify it first.");
          }
          throw error;
        }

        window.location.href = "/dashboard";
        return;
      }
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-7 space-y-4">
      {mode === "register" && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setType("player")}
              className={`rounded-xl border p-4 font-black ${
                type === "player"
                  ? "border-violet-400 bg-violet-500/15"
                  : "border-white/10 bg-white/5"
              }`}
            >
              PLAYER
            </button>
            <button
              type="button"
              onClick={() => setType("team_owner")}
              className={`rounded-xl border p-4 font-black ${
                type === "team_owner"
                  ? "border-violet-400 bg-violet-500/15"
                  : "border-white/10 bg-white/5"
              }`}
            >
              TEAM OWNER
            </button>
          </div>

          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-black/30 p-4 outline-none focus:border-violet-400"
            placeholder="Full name"
            required
          />
        </>
      )}

      <input
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full rounded-xl border border-white/10 bg-black/30 p-4 outline-none focus:border-violet-400"
        type="email"
        placeholder="Email address"
        required
      />

      <div className="relative">
        <input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-black/30 p-4 pr-20 outline-none focus:border-violet-400"
          type={showPassword ? "text" : "password"}
          minLength={8}
          placeholder="Password (at least 8 characters)"
          required
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-violet-300"
        >
          {showPassword ? "HIDE" : "SHOW"}
        </button>
      </div>

      {mode === "register" && (
        <div className="relative">
          <input
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-black/30 p-4 pr-20 outline-none focus:border-violet-400"
            type={showConfirm ? "text" : "password"}
            minLength={8}
            placeholder="Confirm password"
            required
          />
          <button
            type="button"
            onClick={() => setShowConfirm(!showConfirm)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-violet-300"
          >
            {showConfirm ? "HIDE" : "SHOW"}
          </button>
        </div>
      )}

      {mode === "login" && (
        <div className="text-right">
          <Link
            href="/forgot-password"
            className="text-sm text-violet-300 hover:text-violet-200"
          >
            Forgot Password?
          </Link>
        </div>
      )}

      {message && (
        <div
          role="status"
          className="rounded-xl border border-violet-400/20 bg-violet-500/10 p-3 text-sm text-violet-100"
        >
          <p>{message}</p>
          {needsVerification && (
            <button
              type="button"
              onClick={resendVerification}
              disabled={busy}
              className="mt-3 font-bold text-violet-300 underline disabled:opacity-50"
            >
              Resend Verification Email
            </button>
          )}
        </div>
      )}

      <button
        disabled={busy}
        className="w-full rounded-xl bg-violet-600 p-4 font-black disabled:opacity-50"
      >
        {busy
          ? "PLEASE WAIT…"
          : mode === "login"
          ? "LOGIN"
          : "CREATE ACCOUNT"}
      </button>
    </form>
  );
}
