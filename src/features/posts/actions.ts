"use server";

import { revalidatePath } from "next/cache";
import {
  blogTaxonomySchema,
  type PostFormPayload,
  postFormSchema,
} from "@/features/posts/schemas";
import { requireAdminAction, UnauthorizedAdminError } from "@/lib/supabase/admin-guard";
import { contentStatusSchema, estimateReadingTimeMinutes } from "@/lib/validations";
import type { ContentStatus, Json } from "@/types/database";

export interface PostActionResult {
  ok: boolean;
  id?: string;
  slug?: string;
  message?: string;
  error?: string;
}

function revalidatePostRoutes(slug?: string) {
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/playground");
  revalidatePath("/admin");
  revalidatePath("/admin/posts");
  revalidatePath("/rss.xml");
  revalidatePath("/sitemap.xml");
  if (slug) {
    revalidatePath(`/blog/${slug}`);
  }
}

export async function createPostAction(payload: PostFormPayload): Promise<PostActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = postFormSchema.safeParse(payload);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid article data." };
    }

    const v = parsed.data;
    const contentJson = (
      v.contentJson && typeof v.contentJson === "object"
        ? v.contentJson
        : { type: "doc", content: [] }
    ) as Json;

    const readingTime = estimateReadingTimeMinutes(contentJson);

    const { data: created, error } = await supabase
      .from("posts")
      .insert({
        title: v.title,
        slug: v.slug,
        excerpt: v.excerpt,
        content_json: contentJson,
        category_id: v.categoryId,
        cover_image_id: v.coverImageId,
        og_image_id: v.ogImageId,
        status: v.status,
        is_featured: v.isFeatured,
        reading_time_minutes: readingTime,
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
            ? "An article with that slug already exists."
            : (error?.message ?? "Failed to create article."),
      };
    }

    if (v.tagIds.length > 0) {
      await supabase.from("post_tags").insert(
        v.tagIds.map((tag_id) => ({
          post_id: created.id,
          tag_id,
        }))
      );
    }

    revalidatePostRoutes(created.slug);
    return {
      ok: true,
      id: created.id,
      slug: created.slug,
      message: "Article saved successfully.",
    };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Unexpected error while creating article." };
  }
}

export async function updatePostAction(
  id: string,
  payload: PostFormPayload
): Promise<PostActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = postFormSchema.safeParse(payload);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid article data." };
    }

    const v = parsed.data;
    const contentJson = (
      v.contentJson && typeof v.contentJson === "object"
        ? v.contentJson
        : { type: "doc", content: [] }
    ) as Json;

    const readingTime = estimateReadingTimeMinutes(contentJson);

    const { data: existing } = await supabase
      .from("posts")
      .select("slug")
      .eq("id", id)
      .maybeSingle();

    const { data: updated, error } = await supabase
      .from("posts")
      .update({
        title: v.title,
        slug: v.slug,
        excerpt: v.excerpt,
        content_json: contentJson,
        category_id: v.categoryId,
        cover_image_id: v.coverImageId,
        og_image_id: v.ogImageId,
        status: v.status,
        is_featured: v.isFeatured,
        reading_time_minutes: readingTime,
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
            ? "Another article already uses that slug."
            : (error?.message ?? "Failed to update article."),
      };
    }

    await supabase.from("post_tags").delete().eq("post_id", id);
    if (v.tagIds.length > 0) {
      await supabase.from("post_tags").insert(
        v.tagIds.map((tag_id) => ({
          post_id: id,
          tag_id,
        }))
      );
    }

    if (existing?.slug && existing.slug !== updated.slug) {
      revalidatePath(`/blog/${existing.slug}`);
    }
    revalidatePostRoutes(updated.slug);
    revalidatePath(`/admin/posts/${id}/edit`);

    return {
      ok: true,
      id: updated.id,
      slug: updated.slug,
      message: "Article updated successfully.",
    };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Unexpected error while updating article." };
  }
}

export async function deletePostAction(id: string): Promise<PostActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const { data: existing } = await supabase
      .from("posts")
      .select("slug")
      .eq("id", id)
      .maybeSingle();

    const { error } = await supabase.from("posts").delete().eq("id", id);
    if (error) return { ok: false, error: error.message };

    revalidatePostRoutes(existing?.slug);
    return { ok: true, message: "Article deleted." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not delete article." };
  }
}

export async function updatePostStatusAction(
  id: string,
  status: ContentStatus
): Promise<PostActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const parsedStatus = contentStatusSchema.safeParse(status);
    if (!parsedStatus.success) return { ok: false, error: "Invalid status." };

    const { data, error } = await supabase
      .from("posts")
      .update({ status: parsedStatus.data })
      .eq("id", id)
      .select("slug")
      .single();

    if (error || !data) return { ok: false, error: error?.message ?? "Status update failed." };

    revalidatePostRoutes(data.slug);
    return { ok: true, message: `Article marked as ${parsedStatus.data}.` };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not update article status." };
  }
}

export async function togglePostFeaturedAction(
  id: string,
  isFeatured: boolean
): Promise<PostActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const { data, error } = await supabase
      .from("posts")
      .update({ is_featured: isFeatured })
      .eq("id", id)
      .select("slug")
      .single();

    if (error || !data) return { ok: false, error: error?.message ?? "Update failed." };

    revalidatePostRoutes(data.slug);
    return { ok: true, message: isFeatured ? "Article featured." : "Removed from featured." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not update featured state." };
  }
}

export async function createBlogCategoryAction(input: {
  name: string;
  slug: string;
}): Promise<PostActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = blogTaxonomySchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid category." };
    }

    const { data, error } = await supabase
      .from("categories")
      .insert({ name: parsed.data.name, slug: parsed.data.slug })
      .select("id")
      .single();

    if (error || !data) {
      return {
        ok: false,
        error: error?.code === "23505" ? "Category already exists." : (error?.message ?? "Failed."),
      };
    }

    revalidatePostRoutes();
    return { ok: true, id: data.id, message: "Blog category added." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not add category." };
  }
}

export async function deleteBlogCategoryAction(id: string): Promise<PostActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) return { ok: false, error: error.message };
    revalidatePostRoutes();
    return { ok: true, message: "Category deleted." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not delete category." };
  }
}

export async function createTagAction(input: {
  name: string;
  slug: string;
}): Promise<PostActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = blogTaxonomySchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid tag." };
    }

    const { data, error } = await supabase
      .from("tags")
      .insert({ name: parsed.data.name, slug: parsed.data.slug })
      .select("id")
      .single();

    if (error || !data) {
      return {
        ok: false,
        error: error?.code === "23505" ? "Tag already exists." : (error?.message ?? "Failed."),
      };
    }

    revalidatePostRoutes();
    return { ok: true, id: data.id, message: "Tag added." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not add tag." };
  }
}

export async function deleteTagAction(id: string): Promise<PostActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const { error } = await supabase.from("tags").delete().eq("id", id);
    if (error) return { ok: false, error: error.message };
    revalidatePostRoutes();
    return { ok: true, message: "Tag deleted." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not delete tag." };
  }
}