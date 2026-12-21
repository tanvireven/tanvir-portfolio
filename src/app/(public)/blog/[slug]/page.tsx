import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/blog/article-card";
import { ReadingProgress } from "@/components/blog/reading-progress";
import { ShareButtons } from "@/components/blog/share-buttons";
import { TableOfContents } from "@/components/blog/table-of-contents";
import {
  extractHeadingsFromTiptap,
  TiptapRenderer,
} from "@/components/blog/tiptap-renderer";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { EditorialContainer } from "@/components/shared/editorial-container";
import {
  getAdjacentPosts,
  getPostBySlug,
  getRelatedPosts,
} from "@/features/posts/queries";
import { getPublicSiteProfile } from "@/features/settings/queries";
import { buildBlogPostingJsonLd, buildBreadcrumbJsonLd } from "@/lib/seo/json-ld";
import { buildPageMetadata, getSiteUrl } from "@/lib/seo/metadata";

interface BlogDetailPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}

export async function generateMetadata({
  params,
  searchParams,
}: BlogDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { preview } = await searchParams;
  const { post, isPreview } = await getPostBySlug(slug, preview === "true");

  if (!post) {
    return { title: "Article Not Found" };
  }

  return buildPageMetadata({
    title: post.seo_title || post.title,
    description: post.seo_description || post.excerpt,
    path: `/blog/${post.slug}`,
    type: "article",
    publishedTime: post.published_at ?? post.created_at,
    ogImageUrl: post.og_image?.public_url ?? post.cover_image?.public_url ?? null,
    noIndex: isPreview,
  });
}

export default async function BlogDetailPage({
  params,
  searchParams,
}: BlogDetailPageProps) {
  const { slug } = await params;
  const { preview } = await searchParams;
  const [{ post, isPreview }, profile] = await Promise.all([
    getPostBySlug(slug, preview === "true"),
    getPublicSiteProfile(),
  ]);

  if (!post) {
    notFound();
  }

  const [adjacent, related] = await Promise.all([
    getAdjacentPosts(post.slug),
    getRelatedPosts(post.id, post.category_id, 3),
  ]);

  const headings = extractHeadingsFromTiptap(post.content_json);
  const authorName = profile?.full_name ?? "Md Tanvir Hossain";
  const articleUrl = `${getSiteUrl()}/blog/${post.slug}`;

  const publishDate = new Date(post.published_at ?? post.created_at).toLocaleDateString(
    "en-US",
    { year: "numeric", month: "long", day: "numeric" }
  );

  const jsonLd = [
    buildBlogPostingJsonLd(post, authorName),
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Blog", path: "/blog" },
      { name: post.title, path: `/blog/${post.slug}` },
    ]),
  ];

  return (
    <>
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <EditorialContainer as="article" className="py-14 md:py-20">
        {isPreview ? (
          <div className="mb-6 border border-accent-lime bg-accent-lime/10 px-4 py-3 font-mono text-xs text-accent-lime">
            ADMIN PREVIEW MODE — Status: {post.status.toUpperCase()} (Hidden from public visitors)
          </div>
        ) : null}

        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Blog", href: "/blog" },
            { label: post.title },
          ]}
        />

        {/* Article Header */}
        <header className="max-w-4xl border-b border-border-subtle pb-10">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-wider text-text-secondary">
            <span className="text-accent-lime">{post.category?.name ?? "Engineering"}</span>
            <span>·</span>
            <time dateTime={post.published_at ?? post.created_at}>{publishDate}</time>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {post.reading_time_minutes} min read
            </span>
          </div>

          <h1 className="mt-4 font-display text-3xl font-semibold leading-tight text-text-primary sm:text-5xl">
            {post.title}
          </h1>

          <p className="mt-4 text-base leading-relaxed text-text-secondary sm:text-lg">
            {post.excerpt}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div className="font-mono text-xs text-text-secondary">
              By <span className="text-text-primary">{authorName}</span>
            </div>
            <ShareButtons title={post.title} url={articleUrl} />
          </div>
        </header>

        {post.cover_image?.public_url ? (
          <div className="relative mt-10 aspect-[16/9] max-w-4xl overflow-hidden border border-border-subtle bg-bg-secondary">
            <Image
              src={post.cover_image.public_url}
              alt={post.cover_image.alt_text || post.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 896px"
              className="object-cover"
            />
          </div>
        ) : null}

        {/* Article Body + Sticky TOC */}
        <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <TiptapRenderer document={post.content_json} />

            {post.tags.length > 0 ? (
              <div className="mt-12 flex flex-wrap items-center gap-2 border-t border-border-subtle pt-6">
                <span className="font-mono text-xs uppercase tracking-wider text-text-secondary">
                  Tags:
                </span>
                {post.tags.map((tag) => (
                  <span
                    key={tag.id}
                    className="border border-border-subtle bg-bg-secondary px-2.5 py-1 font-mono text-xs text-text-primary"
                  >
                    #{tag.name}
                  </span>
                ))}
              </div>
            ) : null}

            {/* Previous / Next Navigation */}
            {adjacent.previous || adjacent.next ? (
              <nav
                aria-label="Article pagination"
                className="mt-12 grid grid-cols-1 gap-4 border-t border-border-subtle pt-8 sm:grid-cols-2"
              >
                {adjacent.previous ? (
                  <Link
                    href={`/blog/${adjacent.previous.slug}`}
                    className="group border border-border-subtle bg-bg-secondary p-5 transition-colors hover:border-accent-lime"
                  >
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase text-text-secondary">
                      <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                      Previous Article
                    </span>
                    <p className="mt-2 font-display text-base font-semibold text-text-primary group-hover:text-accent-lime">
                      {adjacent.previous.title}
                    </p>
                  </Link>
                ) : (
                  <div />
                )}

                {adjacent.next ? (
                  <Link
                    href={`/blog/${adjacent.next.slug}`}
                    className="group border border-border-subtle bg-bg-secondary p-5 text-right transition-colors hover:border-accent-lime"
                  >
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase text-text-secondary">
                      Next Article
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </span>
                    <p className="mt-2 font-display text-base font-semibold text-text-primary group-hover:text-accent-lime">
                      {adjacent.next.title}
                    </p>
                  </Link>
                ) : null}
              </nav>
            ) : null}
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-6">
              <TableOfContents headings={headings} />

              <div className="border border-border-subtle bg-bg-secondary p-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent-lime">
                  About the Author
                </p>
                <p className="mt-2 font-display text-lg font-semibold text-text-primary">
                  {authorName}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                  {profile?.short_bio}
                </p>
                <Link
                  href="/about"
                  className="mt-4 inline-block font-mono text-xs text-accent-lime hover:underline"
                >
                  View Profile →
                </Link>
              </div>
            </div>
          </aside>
        </div>

        {/* Related Articles */}
        {related.length > 0 ? (
          <section className="mt-16 border-t border-border-subtle pt-12">
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
              Related Articles
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
              {related.map((item) => (
                <ArticleCard key={item.id} post={item} />
              ))}
            </div>
          </section>
        ) : null}
      </EditorialContainer>
    </>
  );
}