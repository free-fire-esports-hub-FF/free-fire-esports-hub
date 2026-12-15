import Link from "next/link";
import ResetPasswordForm from "@/components/reset-password-form";

export default function ResetPasswordPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#080711] px-5 text-white">
      <div className="glass w-full max-w-md rounded-3xl p-8">
        <Link href="/login" className="text-sm text-violet-300">← Back to Login</Link>
        <h1 className="mt-6 text-3xl font-black">RESET PASSWORD</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Choose a new password for your account.
        </p>
        <ResetPasswordForm />
      </div>
    </main>
  );
}
