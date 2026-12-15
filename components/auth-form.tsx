"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const params = useSearchParams();
  const [type, setType] = useState<"player" | "team_owner">(params.get("type") === "team" ? "team_owner" : "player");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMessage("");
    const supabase = createClient();
    try {
      if (mode === "register") {
        const { data, error } = await supabase.auth.signUp({
          email, password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
            data: { display_name: name, account_type: type }
          }
        });
        if (error) throw error;
        setMessage(data.session ? "Account created! You can continue to your dashboard." : "Registration received. Check your email to confirm your account, then log in.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        window.location.href = "/dashboard";
      }
    } catch (err) { setMessage(err instanceof Error ? err.message : "Something went wrong."); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="mt-7 space-y-4">
    {mode === "register" && <>
      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={() => setType("player")} className={`rounded-xl border p-4 font-black ${type === "player" ? "border-violet-400 bg-violet-500/15" : "border-white/10 bg-white/5"}`}>PLAYER</button>
        <button type="button" onClick={() => setType("team_owner")} className={`rounded-xl border p-4 font-black ${type === "team_owner" ? "border-violet-400 bg-violet-500/15" : "border-white/10 bg-white/5"}`}>TEAM OWNER</button>
      </div>
      <input value={name} onChange={e => setName(e.target.value)} className="w-full rounded-xl border border-white/10 bg-black/30 p-4 outline-none focus:border-violet-400" placeholder="Full name" required />
    </>}
    <input value={email} onChange={e => setEmail(e.target.value)} className="w-full rounded-xl border border-white/10 bg-black/30 p-4 outline-none focus:border-violet-400" type="email" placeholder="Email address" required />
    <input value={password} onChange={e => setPassword(e.target.value)} className="w-full rounded-xl border border-white/10 bg-black/30 p-4 outline-none focus:border-violet-400" type="password" minLength={8} placeholder="Password (at least 8 characters)" required />
    {message && <p role="status" className="rounded-xl border border-violet-400/20 bg-violet-500/10 p-3 text-sm text-violet-100">{message}</p>}
    <button disabled={busy} className="w-full rounded-xl bg-violet-600 p-4 font-black disabled:opacity-50">{busy ? "PLEASE WAIT…" : mode === "login" ? "LOGIN" : "CREATE ACCOUNT"}</button>
  </form>;
}
