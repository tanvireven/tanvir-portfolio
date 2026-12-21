"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminAction, UnauthorizedAdminError } from "@/lib/supabase/admin-guard";
import type { ContactMessageStatus } from "@/types/database";

const statusSchema = z.enum(["unread", "read", "archived"]);

export interface ContactAdminResult {
  ok: boolean;
  message?: string;
  error?: string;
}

export async function updateContactMessageStatusAction(
  id: string,
  status: ContactMessageStatus
): Promise<ContactAdminResult> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = statusSchema.safeParse(status);
    if (!parsed.success) return { ok: false, error: "Invalid status." };

    const { error } = await supabase
      .from("contact_messages")
      .update({ status: parsed.data })
      .eq("id", id);

    if (error) return { ok: false, error: error.message };

    revalidatePath("/admin");
    revalidatePath("/admin/messages");
    return { ok: true, message: `Marked as ${parsed.data}.` };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not update message status." };
  }
}

export async function deleteContactMessageAction(id: string): Promise<ContactAdminResult> {
  try {
    const { supabase } = await requireAdminAction();
    const { error } = await supabase.from("contact_messages").delete().eq("id", id);
    if (error) return { ok: false, error: error.message };

    revalidatePath("/admin");
    revalidatePath("/admin/messages");
    return { ok: true, message: "Message permanently deleted." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not delete message." };
  }
}