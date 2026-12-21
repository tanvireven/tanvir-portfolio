"use client";

import { Eye, Pencil, Plus, Star, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  createBlogCategoryAction,
  createTagAction,
  deleteBlogCategoryAction,
  deletePostAction,
  deleteTagAction,
  togglePostFeaturedAction,
  updatePostStatusAction,
} from "@/features/posts/actions";
import { slugify } from "@/lib/validations";
import type { ContentStatus } from "@/types/database";
import type { BlogCategory, PostWithRelations, Tag } from "@/types/domain";
import { cn } from "@/lib/utils";

interface PostsManagerClientProps {
  initialPosts: PostWithRelations[];
  initialCategories: BlogCategory[];
  initialTags: Tag[];
}

export function PostsManagerClient({
  initialPosts,
  initialCategories,
  initialTags,
}: PostsManagerClientProps) {
  const router = useRouter();
  const [posts, setPosts] = useState(initialPosts);
  const [categories, setCategories] = useState(initialCategories);
  const [tags, setTags] = useState(initialTags);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [newCatName, setNewCatName] = useState("");
  const [newTagName, setNewTagName] = useState("");

  async function handleStatusChange(id: string, status: ContentStatus) {
    setBusyId(id);
    const res = await updatePostStatusAction(id, status);
    setBusyId(null);
    if (!res.ok) {
      toast.error(res.error ?? "Status update failed.");
      return;
    }
    setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
    toast.success(res.message ?? "Updated.");
  }

  async function handleToggleFeatured(post: PostWithRelations) {
    const next = !post.is_featured;
    setBusyId(post.id);
    const res = await togglePostFeaturedAction(post.id, next);
    setBusyId(null);
    if (!res.ok) {
      toast.error(res.error ?? "Update failed.");
      return;
    }
    setPosts((prev) => prev.map((p) => (p.id === post.id ? { ...p, is_featured: next } : p)));
    toast.success(res.message ?? "Updated.");
  }

  async function handleDelete(post: PostWithRelations) {
    if (!window.confirm(`Delete article "${post.title}"? This cannot be undone.`)) return;
    setBusyId(post.id);
    const res = await deletePostAction(post.id);
    setBusyId(null);
    if (!res.ok) {
      toast.error(res.error ?? "Delete failed.");
      return;
    }
    setPosts((prev) => prev.filter((p) => p.id !== post.id));
    toast.success("Article deleted.");
  }

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    const name = newCatName.trim();
    if (!name) return;
    const slug = slugify(name);
    const res = await createBlogCategoryAction({ name, slug });
    if (!res.ok || !res.id) {
      toast.error(res.error ?? "Failed to add category.");
      return;
    }
    setCategories((prev) => [
      ...prev,
      {
        id: res.id as string,
        name,
        slug,
        description: null,
        sort_order: prev.length,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ]);
    setNewCatName("");
    toast.success("Category added.");
    router.refresh();
  }

  async function handleDeleteCategory(id: string, name: string) {
    if (!window.confirm(`Delete category "${name}"? Articles remain intact.`)) return;
    const res = await deleteBlogCategoryAction(id);
    if (!res.ok) {
      toast.error(res.error ?? "Delete failed.");
      return;
    }
    setCategories((prev) => prev.filter((c) => c.id !== id));
    toast.success("Category removed.");
  }

  async function handleAddTag(e: React.FormEvent) {
    e.preventDefault();
    const name = newTagName.trim();
    if (!name) return;
    const slug = slugify(name);
    const res = await createTagAction({ name, slug });
    if (!res.ok || !res.id) {
      toast.error(res.error ?? "Failed to add tag.");
      return;
    }
    setTags((prev) =>
      [
        ...prev,
        {
          id: res.id as string,
          name,
          slug,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ].sort((a, b) => a.name.localeCompare(b.name))
    );
    setNewTagName("");
    toast.success("Tag added.");
    router.refresh();
  }

  async function handleDeleteTag(id: string, name: string) {
    if (!window.confirm(`Remove tag "#${name}"?`)) return;
    const res = await deleteTagAction(id);
    if (!res.ok) {
      toast.error(res.error ?? "Delete failed.");
      return;
    }
    setTags((prev) => prev.filter((t) => t.id !== id));
    toast.success("Tag removed.");
  }

  return (
    <div className="space-y-10">
      <div className="overflow-x-auto border border-border-subtle bg-bg-secondary">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-border-subtle bg-bg-primary font-mono text-[11px] uppercase tracking-wider text-text-secondary">
              <th className="px-4 py-3">Article</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Read Time</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Featured</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {posts.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center font-mono text-text-secondary">
                  No articles yet. Click &ldquo;New Article&rdquo; to start writing.
                </td>
              </tr>
            ) : (
              posts.map((post) => (
                <tr key={post.id} className="hover:bg-surface-elevated/50">
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/posts/${post.id}/edit`}
                      className="font-display text-sm font-medium text-text-primary hover:text-accent-lime"
                    >
                      {post.title}
                    </Link>
                    <p className="font-mono text-[11px] text-text-secondary">/blog/{post.slug}</p>
                  </td>

                  <td className="px-4 py-3 font-mono text-text-secondary">
                    {post.category?.name ?? "—"}
                  </td>

                  <td className="px-4 py-3 font-mono text-text-secondary">
                    {post.reading_time_minutes} min
                  </td>

                  <td className="px-4 py-3">
                    <select
                      aria-label={`Status for ${post.title}`}
                      disabled={busyId === post.id}
                      value={post.status}
                      onChange={(e) => handleStatusChange(post.id, e.target.value as ContentStatus)}
                      className={cn(
                        "border bg-bg-primary px-2 py-1 font-mono text-[11px] uppercase focus:border-accent-lime focus:outline-none",
                        post.status === "published"
                          ? "border-accent-lime/60 text-accent-lime"
                          : "border-border-subtle text-text-secondary"
                      )}
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                      <option value="archived">Archived</option>
                    </select>
                  </td>

                  <td className="px-4 py-3">
                    <button
                      type="button"
                      disabled={busyId === post.id}
                      onClick={() => handleToggleFeatured(post)}
                      className={cn(
                        "inline-flex items-center gap-1 border px-2 py-1 font-mono text-[11px]",
                        post.is_featured
                          ? "border-accent-lime bg-accent-lime/10 text-accent-lime"
                          : "border-border-subtle text-text-secondary hover:text-text-primary"
                      )}
                    >
                      <Star
                        className={cn("h-3 w-3", post.is_featured && "fill-accent-lime")}
                        aria-hidden="true"
                      />
                      <span>{post.is_featured ? "Yes" : "No"}</span>
                    </button>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/blog/${post.slug}${post.status !== "published" ? "?preview=true" : ""}`}
                        target="_blank"
                        rel="noreferrer"
                        title="Preview article"
                        className={buttonVariants({ variant: "ghost", size: "icon" })}
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </Link>
                      <Link
                        href={`/admin/posts/${post.id}/edit`}
                        title="Edit article"
                        className={buttonVariants({ variant: "secondary", size: "icon" })}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Link>
                      <Button
                        type="button"
                        variant="danger"
                        size="icon"
                        title="Delete article"
                        disabled={busyId === post.id}
                        onClick={() => handleDelete(post)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Blog Categories & Tags */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="border border-border-subtle bg-bg-secondary p-5">
          <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
            Blog Categories
          </h2>
          <form onSubmit={handleAddCategory} className="mt-4 flex gap-2">
            <input
              type="text"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="New blog category..."
              className="w-full border border-border-subtle bg-bg-primary px-3 py-2 text-xs text-text-primary focus:border-accent-lime focus:outline-none"
            />
            <Button type="submit" size="sm">
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </Button>
          </form>

          <ul className="mt-4 divide-y divide-border-subtle">
            {categories.map((cat) => (
              <li key={cat.id} className="flex items-center justify-between py-2 text-xs">
                <span className="text-text-primary">
                  {cat.name}{" "}
                  <span className="font-mono text-[10px] text-text-secondary">({cat.slug})</span>
                </span>
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(cat.id, cat.name)}
                  className="font-mono text-[11px] text-danger hover:underline"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="border border-border-subtle bg-bg-secondary p-5">
          <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
            Article Tags
          </h2>
          <form onSubmit={handleAddTag} className="mt-4 flex gap-2">
            <input
              type="text"
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              placeholder="New tag (e.g. postgresql, linux)..."
              className="w-full border border-border-subtle bg-bg-primary px-3 py-2 text-xs text-text-primary focus:border-accent-lime focus:outline-none"
            />
            <Button type="submit" size="sm">
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </Button>
          </form>

          <div className="mt-4 flex flex-wrap gap-2">
            {tags.length === 0 ? (
              <p className="font-mono text-xs text-text-secondary">No tags created yet.</p>
            ) : (
              tags.map((tag) => (
                <span
                  key={tag.id}
                  className="inline-flex items-center gap-1.5 border border-border-subtle bg-bg-primary px-2.5 py-1 font-mono text-[11px] text-text-primary"
                >
                  <span>#{tag.name}</span>
                  <button
                    type="button"
                    aria-label={`Remove tag ${tag.name}`}
                    onClick={() => handleDeleteTag(tag.id, tag.name)}
                    className="text-text-secondary hover:text-danger"
                  >
                    ×
                  </button>
                </span>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}