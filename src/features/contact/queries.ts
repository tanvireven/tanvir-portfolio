import { requireAdmin } from "@/lib/supabase/admin-guard";
import type { Database } from "@/types/database";

export type ContactMessageRow = Database["public"]["Tables"]["contact_messages"]["Row"];

export async function getAdminContactMessages(): Promise<ContactMessageRow[]> {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false });

  return data ?? [];
}