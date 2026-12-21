import Link from "next/link";
import { notFound } from "next/navigation";
import { PostForm } from "@/components/admin/post-form";
import { getAdminMediaAssets } from "@/features/media/queries";
import { getAdminPostById, getBlogCategories, getBlogTags } from "@/features/posts/queries";

export const metadata = {
  title: "Edit Article",
};

export default async function AdminEditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [post, categories, tags, mediaAssets] = await Promise.all([
    getAdminPostById(id),
    getBlogCategories(),
    getBlogTags(),
    getAdminMediaAssets("media"),
  ]);

  if (!post) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-border-subtle pb-5">
        <Link
          href="/admin/posts"
          className="font-mono text-xs text-text-secondary hover:text-accent-lime"
        >
          ← Back to Blog Posts
        </Link>
        <h1 className="mt-2 font-display text-3xl font-semibold text-text-primary">
          Edit: {post.title}
        </h1>
      </div>

      <PostForm post={post} categories={categories} tags={tags} mediaAssets={mediaAssets} />
    </div>
  );
}