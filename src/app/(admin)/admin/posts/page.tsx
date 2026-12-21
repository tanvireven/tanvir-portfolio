import { FilePlus2 } from "lucide-react";
import Link from "next/link";
import { PostsManagerClient } from "@/components/admin/posts-manager-client";
import { buttonVariants } from "@/components/ui/button";
import { getAdminPosts, getBlogCategories, getBlogTags } from "@/features/posts/queries";

export const metadata = {
  title: "Manage Blog Posts",
};

export default async function AdminPostsPage() {
  const [posts, categories, tags] = await Promise.all([
    getAdminPosts(),
    getBlogCategories(),
    getBlogTags(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border-subtle pb-5">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
            {"// BLOG_CMS"}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-text-primary">
            Blog Posts
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Draft, preview, publish, and organize technical articles, categories, and tags.
          </p>
        </div>

        <Link href="/admin/posts/new" className={buttonVariants({ variant: "primary" })}>
          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
          <span>New Article</span>
        </Link>
      </div>

      <PostsManagerClient
        initialPosts={posts}
        initialCategories={categories}
        initialTags={tags}
      />
    </div>
  );
}