import { requireAdmin } from "@/lib/supabase/admin-guard";
import type { MediaAsset } from "@/types/domain";

export async function getAdminMediaAssets(bucket?: "media" | "resumes"): Promise<MediaAsset[]> {
  const { supabase } = await requireAdmin();
  let query = supabase
    .from("media_assets")
    .select("*")
    .order("created_at", { ascending: false });

  if (bucket) {
    query = query.eq("bucket", bucket);
  }

  const { data } = await query;
  return data ?? [];
}