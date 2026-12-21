import { ArrowUpRight, Clock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { PostWithRelations } from "@/types/domain";

function formatPublishDate(iso: string | null): string {
  if (!iso) return "Unpublished";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function FeaturedArticleCard({ post }: { post: PostWithRelations }) {
  return (
    <article className="group grid grid-cols-1 border border-border-subtle bg-bg-secondary transition-colors hover:border-accent-lime lg:grid-cols-12">
      {post.cover_image?.public_url ? (
        <div className="relative min-h-[240px] overflow-hidden border-b border-border-subtle lg:col-span-5 lg:min-h-[320px] lg:border-r lg:border-b-0">
          <Image
            src={post.cover_image.public_url}
            alt={post.cover_image.alt_text || post.title}
            fill
            sizes="(max-width: 1024px) 100vw, 45vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </div>
      ) : (
        <div
          className="flex min-h-[220px] flex-col justify-between border-b border-border-subtle bg-bg-primary p-6 font-mono text-xs lg:col-span-5 lg:border-r lg:border-b-0"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(48,50,57,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(48,50,57,0.35) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        >
          <span className="text-accent-lime">{"// FEATURED_ARTICLE"}</span>
          <span className="text-text-secondary">
            {post.category?.name ?? "Technical Publication"}
          </span>
        </div>
      )}

      <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
        <div>
          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-wider text-text-secondary">
            <span className="text-accent-lime">{post.category?.name ?? "Engineering"}</span>
            <span>·</span>
            <time dateTime={post.published_at ?? post.created_at}>
              {formatPublishDate(post.published_at ?? post.created_at)}
            </time>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {post.reading_time_minutes} min read
            </span>
          </div>

          <h2 className="mt-4 font-display text-2xl font-semibold text-text-primary transition-colors group-hover:text-accent-lime sm:text-3xl">
            <Link href={`/blog/${post.slug}`}>{post.title}</Link>
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-text-secondary sm:text-base">
            {post.excerpt}
          </p>

          {post.tags.length > 0 ? (
            <ul className="mt-5 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <li
                  key={tag.id}
                  className="border border-border-subtle bg-bg-primary px-2.5 py-0.5 font-mono text-[11px] text-text-secondary"
                >
                  #{tag.name}
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="mt-8 border-t border-border-subtle pt-4">
          <Link
            href={`/blog/${post.slug}`}
            className="inline-flex items-center gap-1.5 font-mono text-xs text-accent-lime hover:underline"
          >
            <span>Read Full Article</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function ArticleCard({ post }: { post: PostWithRelations }) {
  return (
    <article className="group flex flex-col justify-between border border-border-subtle bg-bg-secondary p-6 transition-colors hover:border-accent-lime">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-text-secondary">
          <span className="text-accent-lime">{post.category?.name ?? "Engineering"}</span>
          <span>{post.reading_time_minutes} min read</span>
        </div>

        <h3 className="mt-3 font-display text-xl font-semibold text-text-primary transition-colors group-hover:text-accent-lime">
          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
        </h3>

        <p className="mt-2.5 text-sm leading-relaxed text-text-secondary">{post.excerpt}</p>

        {post.tags.length > 0 ? (
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {post.tags.slice(0, 4).map((tag) => (
              <li
                key={tag.id}
                className="border border-border-subtle bg-bg-primary px-2 py-0.5 font-mono text-[10px] text-text-secondary"
              >
                #{tag.name}
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-border-subtle pt-4 font-mono text-xs">
        <time
          dateTime={post.published_at ?? post.created_at}
          className="text-[11px] text-text-secondary"
        >
          {formatPublishDate(post.published_at ?? post.created_at)}
        </time>
        <Link
          href={`/blog/${post.slug}`}
          className="inline-flex items-center gap-1 text-accent-lime hover:underline"
        >
          <span>Read</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}