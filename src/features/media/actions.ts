"use server";

import { revalidatePath } from "next/cache";
import { deleteMediaSchema, updateMediaAltSchema } from "@/features/media/schemas";
import { requireAdminAction, UnauthorizedAdminError } from "@/lib/supabase/admin-guard";

export interface MediaActionResult {
  ok: boolean;
  message?: string;
  error?: string;
}

export async function updateMediaAltAction(input: {
  id: string;
  altText: string;
}): Promise<MediaActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = updateMediaAltSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid alt text." };
    }

    const { error } = await supabase
      .from("media_assets")
      .update({ alt_text: parsed.data.altText })
      .eq("id", parsed.data.id);

    if (error) {
      return { ok: false, error: error.message };
    }

    revalidatePath("/admin/media");
    return { ok: true, message: "Alt text updated." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) {
      return { ok: false, error: err.message };
    }
    return { ok: false, error: "Could not update media metadata." };
  }
}

export async function deleteMediaAssetAction(id: string): Promise<MediaActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = deleteMediaSchema.safeParse({ id });
    if (!parsed.success) {
      return { ok: false, error: "Invalid asset ID." };
    }

    const assetId = parsed.data.id;

    // Fetch asset metadata first
    const { data: asset, error: fetchError } = await supabase
      .from("media_assets")
      .select("*")
      .eq("id", assetId)
      .maybeSingle();

    if (fetchError || !asset) {
      return { ok: false, error: "Media asset not found." };
    }

    // Verify the asset is not actively referenced by any entity before deleting
    const [profileRefs, projectRefs, galleryRefs, postRefs] = await Promise.all([
      supabase
        .from("site_profile")
        .select("id")
        .or(`profile_image_id.eq.${assetId},resume_asset_id.eq.${assetId}`),
      supabase
        .from("projects")
        .select("title")
        .or(`cover_image_id.eq.${assetId},og_image_id.eq.${assetId}`),
      supabase.from("project_images").select("id").eq("media_asset_id", assetId),
      supabase
        .from("posts")
        .select("title")
        .or(`cover_image_id.eq.${assetId},og_image_id.eq.${assetId}`),
    ]);

    const usages: string[] = [];
    if ((profileRefs.data ?? []).length > 0) usages.push("Site Profile / Resume");
    if ((projectRefs.data ?? []).length > 0) {
      usages.push(`Project (${projectRefs.data?.[0]?.title ?? "referenced"})`);
    }
    if ((galleryRefs.data ?? []).length > 0) usages.push("Project Gallery");
    if ((postRefs.data ?? []).length > 0) {
      usages.push(`Blog Post (${postRefs.data?.[0]?.title ?? "referenced"})`);
    }

    if (usages.length > 0) {
      return {
        ok: false,
        error: `Cannot delete: asset is actively used by ${usages.join(", ")}. Detach it first.`,
      };
    }

    const { error: storageError } = await supabase.storage
      .from(asset.bucket)
      .remove([asset.storage_path]);

    if (storageError) {
      return { ok: false, error: `Storage removal failed: ${storageError.message}` };
    }

    const { error: dbError } = await supabase
      .from("media_assets")
      .delete()
      .eq("id", assetId);

    if (dbError) {
      return { ok: false, error: dbError.message };
    }

    revalidatePath("/admin/media");
    return { ok: true, message: "Media asset permanently deleted." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) {
      return { ok: false, error: err.message };
    }
    return { ok: false, error: "Could not delete media asset." };
  }
}