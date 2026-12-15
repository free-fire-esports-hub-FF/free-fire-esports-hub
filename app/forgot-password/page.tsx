import Link from "next/link";
import ForgotPasswordForm from "@/components/forgot-password-form";

export default function ForgotPasswordPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#080711] px-5 text-white">
      <div className="glass w-full max-w-md rounded-3xl p-8">
        <Link href="/login" className="text-sm text-violet-300">← Back to Login</Link>
        <h1 className="mt-6 text-3xl font-black">FORGOT PASSWORD?</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Enter your email and we will send you a password reset link.
        </p>
        <ForgotPasswordForm />
      </div>
    </main>
  );
}
