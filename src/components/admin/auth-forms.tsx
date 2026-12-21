"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import {
  type AuthActionState,
  requestPasswordResetAction,
  signInAction,
  updatePasswordAction,
} from "@/features/auth/actions";

const initialState: AuthActionState = { status: "idle", message: "" };

const inputClassName =
  "w-full border border-border-subtle bg-bg-primary px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-secondary/60 focus:border-accent-lime focus:outline-none";

export function LoginForm({ nextPath }: { nextPath?: string }) {
  const [state, action, isPending] = useActionState(signInAction, initialState);

  return (
    <form action={action} className="space-y-5">
      {nextPath ? <input type="hidden" name="next" value={nextPath} /> : null}

      <div className="space-y-1.5">
        <label htmlFor="email" className="block font-mono text-xs uppercase tracking-wider text-text-secondary">
          Admin Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className={inputClassName}
          placeholder="admin@example.com"
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="password"
            className="block font-mono text-xs uppercase tracking-wider text-text-secondary"
          >
            Password
          </label>
          <Link
            href="/admin/forgot-password"
            className="font-mono text-[11px] text-accent-muted hover:text-accent-lime"
          >
            Forgot password?
          </Link>
        </div>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          minLength={8}
          className={inputClassName}
          placeholder="••••••••"
        />
      </div>

      {state.status === "error" ? (
        <p role="alert" className="border border-danger/40 bg-danger/10 px-3 py-2 text-xs text-danger">
          {state.message}
        </p>
      ) : null}

      <Button type="submit" className="w-full" size="lg" disabled={isPending}>
        {isPending ? "Verifying..." : "Sign In to CMS"}
      </Button>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action, isPending] = useActionState(requestPasswordResetAction, initialState);

  return (
    <form action={action} className="space-y-5">
      <div className="space-y-1.5">
        <label htmlFor="email" className="block font-mono text-xs uppercase tracking-wider text-text-secondary">
          Administrator Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className={inputClassName}
          placeholder="admin@example.com"
        />
      </div>

      {state.status !== "idle" ? (
        <p
          role="status"
          className={
            state.status === "success"
              ? "border border-accent-lime/40 bg-accent-lime/10 px-3 py-2 text-xs text-accent-lime"
              : "border border-danger/40 bg-danger/10 px-3 py-2 text-xs text-danger"
          }
        >
          {state.message}
        </p>
      ) : null}

      <Button type="submit" className="w-full" size="lg" disabled={isPending}>
        {isPending ? "Sending..." : "Send Recovery Link"}
      </Button>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, action, isPending] = useActionState(updatePasswordAction, initialState);

  return (
    <form action={action} className="space-y-5">
      <div className="space-y-1.5">
        <label
          htmlFor="password"
          className="block font-mono text-xs uppercase tracking-wider text-text-secondary"
        >
          New Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={10}
          className={inputClassName}
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="confirmPassword"
          className="block font-mono text-xs uppercase tracking-wider text-text-secondary"
        >
          Confirm New Password
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          minLength={10}
          className={inputClassName}
        />
      </div>

      {state.status !== "idle" ? (
        <p
          role="status"
          className={
            state.status === "success"
              ? "border border-accent-lime/40 bg-accent-lime/10 px-3 py-2 text-xs text-accent-lime"
              : "border border-danger/40 bg-danger/10 px-3 py-2 text-xs text-danger"
          }
        >
          {state.message}
        </p>
      ) : null}

      <div className="space-y-3">
        <Button type="submit" className="w-full" size="lg" disabled={isPending}>
          {isPending ? "Updating..." : "Update Password"}
        </Button>
        {state.status === "success" ? (
          <Link
            href="/admin"
            className="block text-center font-mono text-xs text-accent-lime hover:underline"
          >
            Continue to Dashboard →
          </Link>
        ) : null}
      </div>
    </form>
  );
}