import Link from "next/link";
import { ForgotPasswordForm } from "@/components/admin/auth-forms";

export const metadata = {
  title: "Recover Password",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-bg-primary px-4 py-12">
      <div className="w-full max-w-md border border-border-subtle bg-bg-secondary p-8">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
          {"// PASSWORD_RECOVERY"}
        </p>
        <h1 className="mt-2 font-display text-2xl font-semibold text-text-primary">
          Reset Admin Password
        </h1>
        <p className="mt-2 text-xs text-text-secondary">
          Enter your administrator email to receive a Supabase recovery link.
        </p>

        <div className="mt-8">
          <ForgotPasswordForm />
        </div>

        <Link
          href="/admin/login"
          className="mt-6 inline-block font-mono text-xs text-text-secondary hover:text-accent-lime"
        >
          ← Back to login
        </Link>
      </div>
    </main>
  );
}