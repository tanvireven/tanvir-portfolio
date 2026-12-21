"use server";

import { redirect } from "next/navigation";
import { getPublicEnv } from "@/config/env";
import {
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  safeInternalPath,
} from "@/features/auth/schemas";
import { createClient } from "@/lib/supabase/server";

export interface AuthActionState {
  status: "idle" | "error" | "success";
  message: string;
}

export async function signInAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") ?? undefined,
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid login credentials.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    console.error("Supabase login error:", {
      code: error?.code,
      status: error?.status,
      message: error?.message,
    });
    return {
      status: "error",
      message: `Auth error (${error?.code ?? error?.status ?? "unknown"}): ${error?.message ?? "No user returned"}`,
    };
  }

  // Verify the signed-in account is an active administrator.
  const { data: adminRecord } = await supabase
    .from("admin_users")
    .select("id, is_active")
    .eq("auth_user_id", data.user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (!adminRecord) {
    await supabase.auth.signOut();
    return {
      status: "error",
      message: "This account is not authorized to access the CMS.",
    };
  }

  redirect(safeInternalPath(parsed.data.next, "/admin"));
}

export async function signOutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function requestPasswordResetAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = forgotPasswordSchema.safeParse({
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Enter a valid email address.",
    };
  }

  const { NEXT_PUBLIC_SITE_URL } = getPublicEnv();
  const supabase = await createClient();
  const redirectTo = `${NEXT_PUBLIC_SITE_URL}/auth/callback?next=/admin/reset-password`;

  // Always return the same generic message to avoid account enumeration.
  await supabase.auth.resetPasswordForEmail(parsed.data.email, { redirectTo });

  return {
    status: "success",
    message: "If an administrator account matches that email, a password reset link has been sent.",
  };
}

export async function updatePasswordAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = resetPasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid password.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      status: "error",
      message: "Your recovery session has expired. Request a new reset link.",
    };
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return {
      status: "error",
      message: "Could not update password. Please try again with a stronger password.",
    };
  }

  return {
    status: "success",
    message: "Password updated successfully. You can now continue to the dashboard.",
  };
}