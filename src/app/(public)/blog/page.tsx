import { Rss } from "lucide-react";
import Link from "next/link";
import { BlogListingClient } from "@/components/blog/blog-listing-client";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { EditorialContainer } from "@/components/shared/editorial-container";
import { SectionHeader } from "@/components/shared/section-header";
import { getBlogCategories, getBlogTags, getPublishedPosts } from "@/features/posts/queries";
import { buildBreadcrumbJsonLd } from "@/lib/seo/json-ld";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Blog",
  description:
    "Technical articles and engineering notes on software development, relational databases, Linux, networking, and automation.",
  path: "/blog",
});

export default async function BlogPage() {
  const [posts, categories, tags] = await Promise.all([
    getPublishedPosts(),
    getBlogCategories(),
    getBlogTags(),
  ]);

  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <EditorialContainer as="section" className="py-14 md:py-20">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Blog" }]} />
          <Link
            href="/rss.xml"
            className="mb-6 inline-flex items-center gap-1.5 border border-border-subtle bg-bg-secondary px-3 py-1 font-mono text-[11px] text-text-secondary transition-colors hover:border-accent-lime hover:text-accent-lime"
          >
            <Rss className="h-3.5 w-3.5" aria-hidden="true" />
            <span>RSS Feed</span>
          </Link>
        </div>

        <SectionHeader
          index="02"
          label="TECHNICAL_PUBLICATION"
          title="Engineering Notes & Articles"
          description="Long-form write-ups covering database design, backend reliability, networking, and practical automation."
          className="mb-10"
        />

        <BlogListingClient posts={posts} categories={categories} tags={tags} />
      </EditorialContainer>
    </>
  );
}