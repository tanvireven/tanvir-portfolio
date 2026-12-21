import Link from "next/link";
import { ResetPasswordForm } from "@/components/admin/auth-forms";
import { requireAdmin } from "@/lib/supabase/admin-guard";

export const metadata = {
  title: "Set New Password",
  robots: { index: false, follow: false },
};

export default async function ResetPasswordPage() {
  await requireAdmin();

  return (
    <main className="flex min-h-screen items-center justify-center bg-bg-primary px-4 py-12">
      <div className="w-full max-w-md border border-border-subtle bg-bg-secondary p-8">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
          {"// SET_PASSWORD"}
        </p>
        <h1 className="mt-2 font-display text-2xl font-semibold text-text-primary">
          Choose a New Password
        </h1>
        <p className="mt-2 text-xs text-text-secondary">
          Use at least 10 characters with a strong unique passphrase.
        </p>

        <div className="mt-8">
          <ResetPasswordForm />
        </div>

        <Link
          href="/admin"
          className="mt-6 inline-block font-mono text-xs text-text-secondary hover:text-accent-lime"
        >
          ← Back to dashboard
        </Link>
      </div>
    </main>
  );
}