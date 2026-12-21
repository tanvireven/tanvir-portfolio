import { getAdminSession, requireAdmin } from "@/lib/supabase/admin-guard";
import { createClient } from "@/lib/supabase/server";
import type {
  BlogCategory,
  MediaAsset,
  PostRow,
  PostWithRelations,
  Tag,
} from "@/types/domain";

async function hydratePosts(rows: PostRow[]): Promise<PostWithRelations[]> {
  if (rows.length === 0) return [];

  const supabase = await createClient();
  const postIds = rows.map((p) => p.id);
  const categoryIds = Array.from(
    new Set(rows.map((p) => p.category_id).filter((id): id is string => Boolean(id)))
  );
  const mediaIds = Array.from(
    new Set([
      ...rows.map((p) => p.cover_image_id).filter((id): id is string => Boolean(id)),
      ...rows.map((p) => p.og_image_id).filter((id): id is string => Boolean(id)),
    ])
  );

  const [categoriesRes, tagLinksRes, mediaRes] = await Promise.all([
    categoryIds.length > 0
      ? supabase.from("categories").select("*").in("id", categoryIds)
      : Promise.resolve({ data: [] as BlogCategory[] }),
    supabase.from("post_tags").select("*").in("post_id", postIds),
    mediaIds.length > 0
      ? supabase.from("media_assets").select("*").in("id", mediaIds)
      : Promise.resolve({ data: [] as MediaAsset[] }),
  ]);

  const tagIds = Array.from(new Set((tagLinksRes.data ?? []).map((l) => l.tag_id)));
  const tagsRes =
    tagIds.length > 0
      ? await supabase.from("tags").select("*").in("id", tagIds)
      : { data: [] as Tag[] };

  const categoryMap = new Map((categoriesRes.data ?? []).map((c) => [c.id, c]));
  const mediaMap = new Map((mediaRes.data ?? []).map((m) => [m.id, m]));
  const tagMap = new Map((tagsRes.data ?? []).map((t) => [t.id, t]));

  const postTagsMap = new Map<string, Tag[]>();
  for (const link of tagLinksRes.data ?? []) {
    const tag = tagMap.get(link.tag_id);
    if (!tag) continue;
    const list = postTagsMap.get(link.post_id) ?? [];
    list.push(tag);
    postTagsMap.set(link.post_id, list);
  }

  return rows.map((row) => ({
    ...row,
    category: row.category_id ? (categoryMap.get(row.category_id) ?? null) : null,
    cover_image: row.cover_image_id ? (mediaMap.get(row.cover_image_id) ?? null) : null,
    og_image: row.og_image_id ? (mediaMap.get(row.og_image_id) ?? null) : null,
    tags: postTagsMap.get(row.id) ?? [],
  }));
}

export async function getPublishedPosts(limit?: number): Promise<PostWithRelations[]> {
  const supabase = await createClient();
  let query = supabase
    .from("posts")
    .select("*")
    .eq("status", "published")
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  if (limit) {
    query = query.limit(limit);
  }

  const { data } = await query;
  return hydratePosts(data ?? []);
}

export async function getPostBySlug(
  slug: string,
  allowPreview = false
): Promise<{ post: PostWithRelations | null; isPreview: boolean }> {
  let canPreview = false;
  if (allowPreview) {
    const admin = await getAdminSession();
    canPreview = Boolean(admin);
  }

  const supabase = await createClient();
  let query = supabase.from("posts").select("*").eq("slug", slug);
  if (!canPreview) {
    query = query.eq("status", "published");
  }

  const { data } = await query.maybeSingle();
  if (!data) return { post: null, isPreview: false };

  const hydrated = await hydratePosts([data]);
  const post = hydrated[0] ?? null;
  return {
    post,
    isPreview: Boolean(post && post.status !== "published"),
  };
}

export async function getAdjacentPosts(currentSlug: string): Promise<{
  previous: { title: string; slug: string } | null;
  next: { title: string; slug: string } | null;
}> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("posts")
    .select("title, slug")
    .eq("status", "published")
    .order("published_at", { ascending: false, nullsFirst: false });

  const posts = data ?? [];
  const index = posts.findIndex((p) => p.slug === currentSlug);
  if (index === -1) return { previous: null, next: null };

  return {
    previous: posts[index + 1] ?? null,
    next: index > 0 ? (posts[index - 1] ?? null) : null,
  };
}

export async function getRelatedPosts(
  currentPostId: string,
  categoryId: string | null,
  limit = 3
): Promise<PostWithRelations[]> {
  const supabase = await createClient();
  let query = supabase
    .from("posts")
    .select("*")
    .eq("status", "published")
    .neq("id", currentPostId)
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(limit);

  if (categoryId) {
    query = query.eq("category_id", categoryId);
  }

  const { data } = await query;
  return hydratePosts(data ?? []);
}

export async function getBlogCategories(): Promise<BlogCategory[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  return data ?? [];
}

export async function getBlogTags(): Promise<Tag[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("tags").select("*").order("name", { ascending: true });
  return data ?? [];
}

export async function getAdminPosts(): Promise<PostWithRelations[]> {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("posts")
    .select("*")
    .order("updated_at", { ascending: false });

  return hydratePosts(data ?? []);
}

export async function getAdminPostById(id: string): Promise<PostWithRelations | null> {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("posts").select("*").eq("id", id).maybeSingle();
  if (!data) return null;
  const hydrated = await hydratePosts([data]);
  return hydrated[0] ?? null;
}