"use server";

import { revalidatePath } from "next/cache";
import {
  type ProjectFormPayload,
  projectFormSchema,
  taxonomyNameSchema,
  technologySchema,
} from "@/features/projects/schemas";
import { requireAdminAction, UnauthorizedAdminError } from "@/lib/supabase/admin-guard";
import { contentStatusSchema } from "@/lib/validations";
import type { ContentStatus, Json } from "@/types/database";

export interface ProjectActionResult {
  ok: boolean;
  id?: string;
  slug?: string;
  message?: string;
  error?: string;
}

function revalidateProjectRoutes(slug?: string) {
  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath("/playground");
  revalidatePath("/admin");
  revalidatePath("/admin/projects");
  revalidatePath("/sitemap.xml");
  if (slug) {
    revalidatePath(`/projects/${slug}`);
  }
}

export async function createProjectAction(
  payload: ProjectFormPayload
): Promise<ProjectActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = projectFormSchema.safeParse(payload);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid project data." };
    }

    const v = parsed.data;
    const { data: created, error } = await supabase
      .from("projects")
      .insert({
        title: v.title,
        slug: v.slug,
        short_description: v.shortDescription,
        overview_json: (v.overviewJson ?? null) as Json | null,
        problem_statement: v.problemStatement,
        solution_summary: v.solutionSummary,
        architecture_notes: v.architectureNotes,
        features: v.features as Json,
        challenges: v.challenges,
        lessons_learned: v.lessonsLearned,
        category_id: v.categoryId,
        cover_image_id: v.coverImageId,
        og_image_id: v.ogImageId,
        github_url: v.githubUrl,
        live_url: v.liveUrl,
        project_stage: v.projectStage,
        status: v.status,
        is_featured: v.isFeatured,
        sort_order: v.sortOrder,
        seo_title: v.seoTitle,
        seo_description: v.seoDescription,
      })
      .select("id, slug")
      .single();

    if (error || !created) {
      return {
        ok: false,
        error:
          error?.code === "23505"
            ? "A project with that slug already exists."
            : (error?.message ?? "Failed to create project."),
      };
    }

    if (v.technologyIds.length > 0) {
      await supabase.from("project_technologies").insert(
        v.technologyIds.map((technology_id) => ({
          project_id: created.id,
          technology_id,
        }))
      );
    }

    if (v.gallery.length > 0) {
      await supabase.from("project_images").insert(
        v.gallery.map((item, idx) => ({
          project_id: created.id,
          media_asset_id: item.mediaAssetId,
          caption: item.caption,
          sort_order: idx,
        }))
      );
    }

    revalidateProjectRoutes(created.slug);
    return {
      ok: true,
      id: created.id,
      slug: created.slug,
      message: "Project created successfully.",
    };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Unexpected error while creating project." };
  }
}

export async function updateProjectAction(
  id: string,
  payload: ProjectFormPayload
): Promise<ProjectActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = projectFormSchema.safeParse(payload);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid project data." };
    }

    const v = parsed.data;
    const { data: existing } = await supabase
      .from("projects")
      .select("slug")
      .eq("id", id)
      .maybeSingle();

    const { data: updated, error } = await supabase
      .from("projects")
      .update({
        title: v.title,
        slug: v.slug,
        short_description: v.shortDescription,
        overview_json: (v.overviewJson ?? null) as Json | null,
        problem_statement: v.problemStatement,
        solution_summary: v.solutionSummary,
        architecture_notes: v.architectureNotes,
        features: v.features as Json,
        challenges: v.challenges,
        lessons_learned: v.lessonsLearned,
        category_id: v.categoryId,
        cover_image_id: v.coverImageId,
        og_image_id: v.ogImageId,
        github_url: v.githubUrl,
        live_url: v.liveUrl,
        project_stage: v.projectStage,
        status: v.status,
        is_featured: v.isFeatured,
        sort_order: v.sortOrder,
        seo_title: v.seoTitle,
        seo_description: v.seoDescription,
      })
      .eq("id", id)
      .select("id, slug")
      .single();

    if (error || !updated) {
      return {
        ok: false,
        error:
          error?.code === "23505"
            ? "Another project already uses that slug."
            : (error?.message ?? "Failed to update project."),
      };
    }

    // Replace technology junction rows
    await supabase.from("project_technologies").delete().eq("project_id", id);
    if (v.technologyIds.length > 0) {
      await supabase.from("project_technologies").insert(
        v.technologyIds.map((technology_id) => ({
          project_id: id,
          technology_id,
        }))
      );
    }

    // Replace gallery rows
    await supabase.from("project_images").delete().eq("project_id", id);
    if (v.gallery.length > 0) {
      await supabase.from("project_images").insert(
        v.gallery.map((item, idx) => ({
          project_id: id,
          media_asset_id: item.mediaAssetId,
          caption: item.caption,
          sort_order: idx,
        }))
      );
    }

    if (existing?.slug && existing.slug !== updated.slug) {
      revalidatePath(`/projects/${existing.slug}`);
    }
    revalidateProjectRoutes(updated.slug);
    revalidatePath(`/admin/projects/${id}/edit`);

    return {
      ok: true,
      id: updated.id,
      slug: updated.slug,
      message: "Project updated successfully.",
    };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Unexpected error while updating project." };
  }
}

export async function deleteProjectAction(id: string): Promise<ProjectActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const { data: existing } = await supabase
      .from("projects")
      .select("slug")
      .eq("id", id)
      .maybeSingle();

    const { error } = await supabase.from("projects").delete().eq("id", id);
    if (error) return { ok: false, error: error.message };

    revalidateProjectRoutes(existing?.slug);
    return { ok: true, message: "Project deleted." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not delete project." };
  }
}

export async function updateProjectStatusAction(
  id: string,
  status: ContentStatus
): Promise<ProjectActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const parsedStatus = contentStatusSchema.safeParse(status);
    if (!parsedStatus.success) return { ok: false, error: "Invalid content status." };

    const { data, error } = await supabase
      .from("projects")
      .update({ status: parsedStatus.data })
      .eq("id", id)
      .select("slug")
      .single();

    if (error || !data) return { ok: false, error: error?.message ?? "Status update failed." };

    revalidateProjectRoutes(data.slug);
    return { ok: true, message: `Project marked as ${parsedStatus.data}.` };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not update project status." };
  }
}

export async function toggleProjectFeaturedAction(
  id: string,
  isFeatured: boolean
): Promise<ProjectActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const { data, error } = await supabase
      .from("projects")
      .update({ is_featured: isFeatured })
      .eq("id", id)
      .select("slug")
      .single();

    if (error || !data) return { ok: false, error: error?.message ?? "Update failed." };

    revalidateProjectRoutes(data.slug);
    return { ok: true, message: isFeatured ? "Project featured." : "Removed from featured." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not update featured state." };
  }
}

export async function reorderProjectsAction(orderedIds: string[]): Promise<ProjectActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    await Promise.all(
      orderedIds.map((projectId, index) =>
        supabase
          .from("projects")
          .update({ sort_order: index + 1 })
          .eq("id", projectId)
      )
    );
    revalidateProjectRoutes();
    return { ok: true, message: "Project display order updated." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not reorder projects." };
  }
}

export async function createProjectCategoryAction(input: {
  name: string;
  slug: string;
  description?: string;
}): Promise<ProjectActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = taxonomyNameSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid category." };
    }

    const { data, error } = await supabase
      .from("project_categories")
      .insert({
        name: parsed.data.name,
        slug: parsed.data.slug,
        description: parsed.data.description,
      })
      .select("id")
      .single();

    if (error || !data) {
      return {
        ok: false,
        error: error?.code === "23505" ? "Category already exists." : (error?.message ?? "Failed."),
      };
    }

    revalidateProjectRoutes();
    return { ok: true, id: data.id, message: "Project category added." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not add category." };
  }
}

export async function deleteProjectCategoryAction(id: string): Promise<ProjectActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const { error } = await supabase.from("project_categories").delete().eq("id", id);
    if (error) return { ok: false, error: error.message };
    revalidateProjectRoutes();
    return { ok: true, message: "Category deleted." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not delete category." };
  }
}

export async function createTechnologyAction(input: {
  name: string;
  slug: string;
  category?: string;
}): Promise<ProjectActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = technologySchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid technology." };
    }

    const { data, error } = await supabase
      .from("technologies")
      .insert({
        name: parsed.data.name,
        slug: parsed.data.slug,
        category: parsed.data.category,
      })
      .select("id")
      .single();

    if (error || !data) {
      return {
        ok: false,
        error:
          error?.code === "23505" ? "Technology already exists." : (error?.message ?? "Failed."),
      };
    }

    revalidateProjectRoutes();
    return { ok: true, id: data.id, message: "Technology added." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not add technology." };
  }
}

export async function deleteTechnologyAction(id: string): Promise<ProjectActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const { error } = await supabase.from("technologies").delete().eq("id", id);
    if (error) return { ok: false, error: error.message };
    revalidateProjectRoutes();
    return { ok: true, message: "Technology deleted." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not delete technology." };
  }
}