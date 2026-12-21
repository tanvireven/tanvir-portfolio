"use server";

import { revalidatePath } from "next/cache";
import {
  type SkillGroupPayload,
  skillGroupSchema,
  type SkillPayload,
  skillSchema,
} from "@/features/skills/schemas";
import { requireAdminAction, UnauthorizedAdminError } from "@/lib/supabase/admin-guard";

export interface SkillActionResult {
  ok: boolean;
  id?: string;
  message?: string;
  error?: string;
}

function revalidateSkillRoutes() {
  revalidatePath("/");
  revalidatePath("/stack");
  revalidatePath("/playground");
  revalidatePath("/admin");
  revalidatePath("/admin/skills");
}

export async function createSkillGroupAction(
  payload: SkillGroupPayload
): Promise<SkillActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = skillGroupSchema.safeParse(payload);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid skill group." };
    }

    const { data, error } = await supabase
      .from("skill_groups")
      .insert({
        name: parsed.data.name,
        slug: parsed.data.slug,
        description: parsed.data.description,
        sort_order: parsed.data.sortOrder,
      })
      .select("id")
      .single();

    if (error || !data) {
      return {
        ok: false,
        error:
          error?.code === "23505"
            ? "A skill group with that name or slug already exists."
            : (error?.message ?? "Failed to create skill group."),
      };
    }

    revalidateSkillRoutes();
    return { ok: true, id: data.id, message: "Skill group created." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not create skill group." };
  }
}

export async function updateSkillGroupAction(
  id: string,
  payload: SkillGroupPayload
): Promise<SkillActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = skillGroupSchema.safeParse(payload);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid skill group." };
    }

    const { error } = await supabase
      .from("skill_groups")
      .update({
        name: parsed.data.name,
        slug: parsed.data.slug,
        description: parsed.data.description,
        sort_order: parsed.data.sortOrder,
      })
      .eq("id", id);

    if (error) {
      return {
        ok: false,
        error: error.code === "23505" ? "Duplicate skill group name or slug." : error.message,
      };
    }

    revalidateSkillRoutes();
    return { ok: true, message: "Skill group updated." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not update skill group." };
  }
}

export async function deleteSkillGroupAction(id: string): Promise<SkillActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const { error } = await supabase.from("skill_groups").delete().eq("id", id);
    if (error) return { ok: false, error: error.message };

    revalidateSkillRoutes();
    return { ok: true, message: "Skill group deleted." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not delete skill group." };
  }
}

export async function createSkillAction(payload: SkillPayload): Promise<SkillActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = skillSchema.safeParse(payload);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid skill data." };
    }

    const { data, error } = await supabase
      .from("skills")
      .insert({
        group_id: parsed.data.groupId,
        name: parsed.data.name,
        proficiency_label: parsed.data.proficiencyLabel,
        is_featured: parsed.data.isFeatured,
        sort_order: parsed.data.sortOrder,
      })
      .select("id")
      .single();

    if (error || !data) {
      return {
        ok: false,
        error:
          error?.code === "23505"
            ? "This skill already exists in the selected group."
            : (error?.message ?? "Failed to create skill."),
      };
    }

    revalidateSkillRoutes();
    return { ok: true, id: data.id, message: "Skill added." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not add skill." };
  }
}

export async function updateSkillAction(
  id: string,
  payload: SkillPayload
): Promise<SkillActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = skillSchema.safeParse(payload);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid skill data." };
    }

    const { error } = await supabase
      .from("skills")
      .update({
        group_id: parsed.data.groupId,
        name: parsed.data.name,
        proficiency_label: parsed.data.proficiencyLabel,
        is_featured: parsed.data.isFeatured,
        sort_order: parsed.data.sortOrder,
      })
      .eq("id", id);

    if (error) {
      return {
        ok: false,
        error: error.code === "23505" ? "Duplicate skill in this group." : error.message,
      };
    }

    revalidateSkillRoutes();
    return { ok: true, message: "Skill updated." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not update skill." };
  }
}

export async function deleteSkillAction(id: string): Promise<SkillActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const { error } = await supabase.from("skills").delete().eq("id", id);
    if (error) return { ok: false, error: error.message };

    revalidateSkillRoutes();
    return { ok: true, message: "Skill removed." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not delete skill." };
  }
}