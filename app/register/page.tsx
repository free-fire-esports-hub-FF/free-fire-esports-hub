import Link from "next/link";
import { Suspense } from "react";
import AuthForm from "@/components/auth-form";
export default function RegisterPage(){return <main className="grid min-h-screen place-items-center bg-[#080711] px-5"><div className="glass w-full max-w-md rounded-3xl p-8"><Link href="/" className="text-sm text-violet-300">← Back to hub</Link><h1 className="mt-6 text-3xl font-black">JOIN THE HUB</h1><p className="mt-2 text-sm text-zinc-400">Create a player or team owner account.</p><Suspense fallback={<p className="mt-7 text-sm text-zinc-400">Loading…</p>}><AuthForm mode="register"/></Suspense><p className="mt-5 text-sm text-zinc-400">Already registered? <Link className="text-violet-300" href="/login">Login</Link></p></div></main>}
