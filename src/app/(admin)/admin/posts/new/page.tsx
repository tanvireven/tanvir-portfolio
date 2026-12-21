import Link from "next/link";
import { PostForm } from "@/components/admin/post-form";
import { getAdminMediaAssets } from "@/features/media/queries";
import { getBlogCategories, getBlogTags } from "@/features/posts/queries";

export const metadata = {
  title: "New Article",
};

export default async function AdminNewPostPage() {
  const [categories, tags, mediaAssets] = await Promise.all([
    getBlogCategories(),
    getBlogTags(),
    getAdminMediaAssets("media"),
  ]);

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
          Write Technical Article
        </h1>
      </div>

      <PostForm categories={categories} tags={tags} mediaAssets={mediaAssets} />
    </div>
  );
}