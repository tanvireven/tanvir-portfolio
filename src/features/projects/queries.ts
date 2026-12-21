import { getAdminSession, requireAdmin } from "@/lib/supabase/admin-guard";
import { createClient } from "@/lib/supabase/server";
import {
  type MediaAsset,
  parseStringArray,
  type ProjectCategory,
  type ProjectGalleryItem,
  type ProjectRow,
  type ProjectWithRelations,
  type Technology,
} from "@/types/domain";

async function hydrateProjects(rows: ProjectRow[]): Promise<ProjectWithRelations[]> {
  if (rows.length === 0) return [];

  const supabase = await createClient();
  const projectIds = rows.map((p) => p.id);
  const categoryIds = Array.from(
    new Set(rows.map((p) => p.category_id).filter((id): id is string => Boolean(id)))
  );

  const [categoriesRes, linksRes, galleryRes] = await Promise.all([
    categoryIds.length > 0
      ? supabase.from("project_categories").select("*").in("id", categoryIds)
      : Promise.resolve({ data: [] as ProjectCategory[] }),
    supabase.from("project_technologies").select("*").in("project_id", projectIds),
    supabase
      .from("project_images")
      .select("*")
      .in("project_id", projectIds)
      .order("sort_order", { ascending: true }),
  ]);

  const techIds = Array.from(new Set((linksRes.data ?? []).map((l) => l.technology_id)));
  const mediaIds = Array.from(
    new Set([
      ...rows.map((p) => p.cover_image_id).filter((id): id is string => Boolean(id)),
      ...rows.map((p) => p.og_image_id).filter((id): id is string => Boolean(id)),
      ...(galleryRes.data ?? []).map((g) => g.media_asset_id),
    ])
  );

  const [techRes, mediaRes] = await Promise.all([
    techIds.length > 0
      ? supabase.from("technologies").select("*").in("id", techIds)
      : Promise.resolve({ data: [] as Technology[] }),
    mediaIds.length > 0
      ? supabase.from("media_assets").select("*").in("id", mediaIds)
      : Promise.resolve({ data: [] as MediaAsset[] }),
  ]);

  const categoryMap = new Map((categoriesRes.data ?? []).map((c) => [c.id, c]));
  const techMap = new Map((techRes.data ?? []).map((t) => [t.id, t]));
  const mediaMap = new Map((mediaRes.data ?? []).map((m) => [m.id, m]));

  const projectTechMap = new Map<string, Technology[]>();
  for (const link of linksRes.data ?? []) {
    const tech = techMap.get(link.technology_id);
    if (!tech) continue;
    const list = projectTechMap.get(link.project_id) ?? [];
    list.push(tech);
    projectTechMap.set(link.project_id, list);
  }

  const projectGalleryMap = new Map<string, ProjectGalleryItem[]>();
  for (const img of galleryRes.data ?? []) {
    const media = mediaMap.get(img.media_asset_id);
    if (!media) continue;
    const list = projectGalleryMap.get(img.project_id) ?? [];
    list.push({
      id: img.id,
      caption: img.caption,
      sort_order: img.sort_order,
      media,
    });
    projectGalleryMap.set(img.project_id, list);
  }

  return rows.map((row) => ({
    ...row,
    features: parseStringArray(row.features),
    category: row.category_id ? (categoryMap.get(row.category_id) ?? null) : null,
    cover_image: row.cover_image_id ? (mediaMap.get(row.cover_image_id) ?? null) : null,
    og_image: row.og_image_id ? (mediaMap.get(row.og_image_id) ?? null) : null,
    technologies: projectTechMap.get(row.id) ?? [],
    gallery: projectGalleryMap.get(row.id) ?? [],
  }));
}

export async function getPublishedProjects(): Promise<ProjectWithRelations[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("projects")
    .select("*")
    .eq("status", "published")
    .order("is_featured", { ascending: false })
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  return hydrateProjects(data ?? []);
}

export async function getFeaturedProjects(limit = 4): Promise<ProjectWithRelations[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("projects")
    .select("*")
    .eq("status", "published")
    .eq("is_featured", true)
    .order("sort_order", { ascending: true })
    .limit(limit);

  return hydrateProjects(data ?? []);
}

export async function getProjectBySlug(
  slug: string,
  allowPreview = false
): Promise<{ project: ProjectWithRelations | null; isPreview: boolean }> {
  let canPreview = false;
  if (allowPreview) {
    const admin = await getAdminSession();
    canPreview = Boolean(admin);
  }

  const supabase = await createClient();
  let query = supabase.from("projects").select("*").eq("slug", slug);
  if (!canPreview) {
    query = query.eq("status", "published");
  }

  const { data } = await query.maybeSingle();
  if (!data) return { project: null, isPreview: false };

  const hydrated = await hydrateProjects([data]);
  const project = hydrated[0] ?? null;
  return {
    project,
    isPreview: Boolean(project && project.status !== "published"),
  };
}

export async function getRelatedProjects(
  currentProjectId: string,
  categoryId: string | null,
  limit = 3
): Promise<ProjectWithRelations[]> {
  const supabase = await createClient();
  let query = supabase
    .from("projects")
    .select("*")
    .eq("status", "published")
    .neq("id", currentProjectId)
    .order("is_featured", { ascending: false })
    .order("sort_order", { ascending: true })
    .limit(limit);

  if (categoryId) {
    query = query.eq("category_id", categoryId);
  }

  const { data } = await query;
  if ((data ?? []).length > 0) {
    return hydrateProjects(data ?? []);
  }

  const { data: fallback } = await supabase
    .from("projects")
    .select("*")
    .eq("status", "published")
    .neq("id", currentProjectId)
    .order("is_featured", { ascending: false })
    .order("sort_order", { ascending: true })
    .limit(limit);

  return hydrateProjects(fallback ?? []);
}

export async function getProjectCategories(): Promise<ProjectCategory[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("project_categories")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  return data ?? [];
}

export async function getAllTechnologies(): Promise<Technology[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("technologies")
    .select("*")
    .order("name", { ascending: true });
  return data ?? [];
}

export async function getAdminProjects(): Promise<ProjectWithRelations[]> {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("projects")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("updated_at", { ascending: false });

  return hydrateProjects(data ?? []);
}

export async function getAdminProjectById(id: string): Promise<ProjectWithRelations | null> {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("projects").select("*").eq("id", id).maybeSingle();
  if (!data) return null;
  const hydrated = await hydrateProjects([data]);
  return hydrated[0] ?? null;
}