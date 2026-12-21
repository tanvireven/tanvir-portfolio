import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim().toLowerCase() ?? "";
  const supabase = await createClient();

  const [projectsRes, postsRes, profileRes] = await Promise.all([
    supabase
      .from("projects")
      .select("title, slug, short_description")
      .eq("status", "published")
      .order("is_featured", { ascending: false })
      .order("sort_order", { ascending: true }),
    supabase
      .from("posts")
      .select("title, slug, excerpt, reading_time_minutes")
      .eq("status", "published")
      .order("published_at", { ascending: false, nullsFirst: false }),
    supabase.from("site_profile").select("resume_asset_id").limit(1).maybeSingle(),
  ]);

  let resumeUrl: string | null = null;
  if (profileRes.data?.resume_asset_id) {
    const { data: asset } = await supabase
      .from("media_assets")
      .select("public_url")
      .eq("id", profileRes.data.resume_asset_id)
      .maybeSingle();
    resumeUrl = asset?.public_url ?? null;
  }

  const projects = (projectsRes.data ?? []).filter((p) =>
    q ? `${p.title} ${p.short_description}`.toLowerCase().includes(q) : true
  );

  const posts = (postsRes.data ?? []).filter((p) =>
    q ? `${p.title} ${p.excerpt}`.toLowerCase().includes(q) : true
  );

  return NextResponse.json(
    { projects, posts, resumeUrl },
    {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    }
  );
}