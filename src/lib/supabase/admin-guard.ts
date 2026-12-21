import type { User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type AdminUserRow = Database["public"]["Tables"]["admin_users"]["Row"];

export interface AdminSession {
  user: User;
  admin: AdminUserRow;
  supabase: Awaited<ReturnType<typeof createClient>>;
}

export class UnauthorizedAdminError extends Error {
  constructor(message = "Unauthorized: administrator access required.") {
    super(message);
    this.name = "UnauthorizedAdminError";
  }
}

/**
 * Verifies the authenticated Supabase Auth user via getUser() (server round-trip)
 * and confirms an active matching row in public.admin_users.
 */
export async function getAdminSession(): Promise<AdminSession | null> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  const { data: admin, error: adminError } = await supabase
    .from("admin_users")
    .select("*")
    .eq("auth_user_id", user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (adminError || !admin) {
    return null;
  }

  return { user, admin, supabase };
}

/**
 * For Server Components under /admin: redirects unauthenticated or non-admin users.
 */
export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  return session;
}

/**
 * For Server Actions & Route Handlers: throws UnauthorizedAdminError instead of redirecting.
 */
export async function requireAdminAction(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    throw new UnauthorizedAdminError();
  }
  return session;
}