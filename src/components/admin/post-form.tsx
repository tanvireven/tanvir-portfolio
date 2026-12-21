"use client";

import { Eye, Plus, Save } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { MediaPicker } from "@/components/admin/media-picker";
import { TiptapEditor } from "@/components/admin/tiptap-editor";
import { Button, buttonVariants } from "@/components/ui/button";
import { createPostAction, updatePostAction } from "@/features/posts/actions";
import { estimateReadingTimeMinutes, slugify } from "@/lib/validations";
import type { ContentStatus, Json } from "@/types/database";
import type { BlogCategory, MediaAsset, PostWithRelations, Tag } from "@/types/domain";
import { cn } from "@/lib/utils";

interface PostFormProps {
  post?: PostWithRelations | null;
  categories: BlogCategory[];
  tags: Tag[];
  mediaAssets: MediaAsset[];
}

const inputCls =
  "w-full border border-border-subtle bg-bg-primary px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-secondary/50 focus:border-accent-lime focus:outline-none";
const labelCls = "block font-mono text-[11px] uppercase tracking-wider text-text-secondary mb-1.5";

export function PostForm({ post, categories, tags, mediaAssets }: PostFormProps) {
  const router = useRouter();
  const isEditing = Boolean(post);

  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(post));
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [contentJson, setContentJson] = useState<Json>(
    post?.content_json ?? { type: "doc", content: [{ type: "paragraph" }] }
  );
  const [categoryId, setCategoryId] = useState(post?.category_id ?? "");
  const [coverImageId, setCoverImageId] = useState<string | null>(post?.cover_image_id ?? null);
  const [ogImageId, setOgImageId] = useState<string | null>(post?.og_image_id ?? null);
  const [status, setStatus] = useState<ContentStatus>(post?.status ?? "draft");
  const [isFeatured, setIsFeatured] = useState(post?.is_featured ?? false);
  const [seoTitle, setSeoTitle] = useState(post?.seo_title ?? "");
  const [seoDescription, setSeoDescription] = useState(post?.seo_description ?? "");
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>(
    post?.tags.map((t) => t.id) ?? []
  );
  const [saving, setSaving] = useState(false);

  const liveReadTime = estimateReadingTimeMinutes(contentJson);

  function toggleTag(tagId: string) {
    setSelectedTagIds((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    );
  }

  async function handleSubmit(event: React.FormEvent, overrideStatus?: ContentStatus) {
    event.preventDefault();
    setSaving(true);

    const nextStatus = overrideStatus ?? status;
    const payload = {
      title,
      slug,
      excerpt,
      contentJson,
      categoryId,
      coverImageId: coverImageId ?? "",
      ogImageId: ogImageId ?? "",
      status: nextStatus,
      isFeatured,
      seoTitle,
      seoDescription,
      tagIds: selectedTagIds,
    };

    const result =
      isEditing && post
        ? await updatePostAction(post.id, payload)
        : await createPostAction(payload);

    setSaving(false);

    if (!result.ok) {
      toast.error(result.error ?? "Failed to save article.");
      return;
    }

    setStatus(nextStatus);
    toast.success(result.message ?? "Saved.");

    if (!isEditing && result.id) {
      router.push(`/admin/posts/${result.id}/edit`);
    } else {
      router.refresh();
    }
  }

  return (
    <form onSubmit={(e) => handleSubmit(e)} className="space-y-8">
      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-border-subtle bg-bg-secondary p-4">
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
          <span className="border border-accent-lime/50 bg-accent-lime/10 px-2 py-0.5 uppercase text-accent-lime">
            {status}
          </span>
          <span className="text-text-secondary">Est. reading time: {liveReadTime} min</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {post ? (
            <Link
              href={`/blog/${slug || post.slug}${status !== "published" ? "?preview=true" : ""}`}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Preview</span>
            </Link>
          ) : null}

          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={saving}
            onClick={(e) => handleSubmit(e, "draft")}
          >
            Save Draft
          </Button>

          <Button type="submit" size="sm" disabled={saving}>
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{saving ? "Saving..." : isEditing ? "Save Changes" : "Save Article"}</span>
          </Button>

          {status !== "published" ? (
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={saving}
              onClick={(e) => handleSubmit(e, "published")}
            >
              Publish
            </Button>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          <section className="space-y-4 border border-border-subtle bg-bg-secondary p-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="post-title" className={labelCls}>
                  Article Title *
                </label>
                <input
                  id="post-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => {
                    const val = e.target.value;
                    setTitle(val);
                    if (!slugTouched) setSlug(slugify(val));
                  }}
                  className={inputCls}
                />
              </div>

              <div>
                <label htmlFor="post-slug" className={labelCls}>
                  URL Slug *
                </label>
                <input
                  id="post-slug"
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(slugify(e.target.value));
                  }}
                  className={`${inputCls} font-mono text-xs`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="post-excerpt" className={labelCls}>
                Summary Excerpt *
              </label>
              <textarea
                id="post-excerpt"
                required
                rows={3}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>
                Article Content (Tiptap JSON · Code blocks highlighted via Shiki)
              </label>
              <TiptapEditor
                initialContent={contentJson}
                onChange={setContentJson}
                mediaAssets={mediaAssets}
              />
            </div>
          </section>
        </div>

        <aside className="space-y-6 xl:col-span-4">
          <section className="space-y-4 border border-border-subtle bg-bg-secondary p-6">
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
              Publishing Options
            </h2>

            <div>
              <label htmlFor="post-status" className={labelCls}>
                Status
              </label>
              <select
                id="post-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ContentStatus)}
                className={inputCls}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div>
              <label htmlFor="post-category" className={labelCls}>
                Category
              </label>
              <select
                id="post-category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className={inputCls}
              >
                <option value="">Uncategorized</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs text-text-primary">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 accent-accent-lime"
              />
              <span>Feature on /blog hero</span>
            </label>
          </section>

          <section className="space-y-4 border border-border-subtle bg-bg-secondary p-6">
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
              Cover Image
            </h2>
            <MediaPicker
              assets={mediaAssets}
              selectedId={coverImageId}
              bucket="media"
              label="Select Cover Image"
              onSelect={(asset) => setCoverImageId(asset?.id ?? null)}
            />
          </section>

          <section className="space-y-3 border border-border-subtle bg-bg-secondary p-6">
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
              Tags ({selectedTagIds.length})
            </h2>
            {tags.length === 0 ? (
              <p className="font-mono text-xs text-text-secondary">
                Create tags on the /admin/posts overview page.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => {
                  const active = selectedTagIds.includes(tag.id);
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => toggleTag(tag.id)}
                      className={cn(
                        "inline-flex items-center gap-1 border px-2.5 py-1 font-mono text-[11px]",
                        active
                          ? "border-accent-lime bg-accent-lime font-semibold text-bg-primary"
                          : "border-border-subtle bg-bg-primary text-text-secondary hover:text-text-primary"
                      )}
                    >
                      {!active ? <Plus className="h-3 w-3" aria-hidden="true" /> : null}
                      <span>#{tag.name}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          <section className="space-y-4 border border-border-subtle bg-bg-secondary p-6">
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
              SEO &amp; Social Metadata
            </h2>

            <div>
              <label htmlFor="post-seo-title" className={labelCls}>
                SEO Title Override
              </label>
              <input
                id="post-seo-title"
                type="text"
                maxLength={120}
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="post-seo-desc" className={labelCls}>
                SEO Description Override
              </label>
              <textarea
                id="post-seo-desc"
                rows={3}
                maxLength={260}
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>Social Preview Image (OG)</label>
              <MediaPicker
                assets={mediaAssets}
                selectedId={ogImageId}
                bucket="media"
                label="Select OG Image"
                onSelect={(asset) => setOgImageId(asset?.id ?? null)}
              />
            </div>
          </section>
        </aside>
      </div>
    </form>
  );
}