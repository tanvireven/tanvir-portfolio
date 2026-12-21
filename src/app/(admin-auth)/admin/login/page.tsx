import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/auth-forms";
import { safeInternalPath } from "@/features/auth/schemas";
import { getAdminSession } from "@/lib/supabase/admin-guard";

export const metadata = {
  title: "Admin Login",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const session = await getAdminSession();
  const params = await searchParams;
  const nextPath = safeInternalPath(params.next, "/admin");

  if (session) {
    redirect(nextPath);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-bg-primary px-4 py-12">
      <div className="w-full max-w-md border border-border-subtle bg-bg-secondary p-8">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
          {"// CMS_AUTH"}
        </p>
        <h1 className="mt-2 font-display text-2xl font-semibold text-text-primary">
          Portfolio Administration
        </h1>
        <p className="mt-2 text-xs text-text-secondary">
          Single-owner access only. Public registration is disabled.
        </p>

        {params.error === "auth_callback" ? (
          <p role="alert" className="mt-4 border border-danger/40 bg-danger/10 px-3 py-2 text-xs text-danger">
            Authentication link expired or invalid. Please sign in or request a new link.
          </p>
        ) : null}

        <div className="mt-8">
          <LoginForm nextPath={nextPath} />
        </div>

        <Link
          href="/"
          className="mt-6 inline-block font-mono text-xs text-text-secondary hover:text-accent-lime"
        >
          ← Back to public site
        </Link>
      </div>
    </main>
  );
}