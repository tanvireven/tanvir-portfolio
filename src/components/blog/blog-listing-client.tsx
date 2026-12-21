"use client";

import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { ArticleCard, FeaturedArticleCard } from "@/components/blog/article-card";
import { Button } from "@/components/ui/button";
import type { BlogCategory, PostWithRelations, Tag } from "@/types/domain";
import { cn } from "@/lib/utils";

interface BlogListingClientProps {
  posts: PostWithRelations[];
  categories: BlogCategory[];
  tags: Tag[];
}

const PAGE_SIZE = 6;

export function BlogListingClient({ posts, categories, tags }: BlogListingClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedTag, setSelectedTag] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  const activeCategories = useMemo(() => {
    const used = new Set(posts.map((p) => p.category?.slug).filter(Boolean));
    return categories.filter((c) => used.has(c.slug));
  }, [categories, posts]);

  const activeTags = useMemo(() => {
    const used = new Set(posts.flatMap((p) => p.tags.map((t) => t.slug)));
    return tags.filter((t) => used.has(t.slug));
  }, [tags, posts]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      if (selectedCategory !== "all" && post.category?.slug !== selectedCategory) {
        return false;
      }
      if (selectedTag !== "all" && !post.tags.some((t) => t.slug === selectedTag)) {
        return false;
      }
      if (q) {
        const haystack = [
          post.title,
          post.excerpt,
          post.category?.name ?? "",
          ...post.tags.map((t) => t.name),
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [posts, selectedCategory, selectedTag, searchQuery]);

  const hasFilters =
    selectedCategory !== "all" || selectedTag !== "all" || searchQuery.trim().length > 0;

  const featuredPost = !hasFilters
    ? (filtered.find((p) => p.is_featured) ?? filtered[0] ?? null)
    : null;

  const remainingPosts = featuredPost
    ? filtered.filter((p) => p.id !== featuredPost.id)
    : filtered;

  const visiblePosts = remainingPosts.slice(0, visibleCount);

  if (posts.length === 0) {
    return (
      <div className="border border-border-subtle bg-bg-secondary p-10 sm:p-14">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
          {"// PUBLICATION_STATUS"}
        </p>
        <h2 className="mt-3 font-display text-2xl font-semibold text-text-primary">
          Technical articles are on the way.
        </h2>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-text-secondary">
          No articles have been published yet. New engineering notes on database design, PHP/MySQL
          architecture, Linux systems, and automation will appear here once published from the CMS.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Search & Filter Controls */}
      <div className="space-y-4 border border-border-subtle bg-bg-secondary p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="relative md:col-span-8">
            <label htmlFor="blog-search" className="sr-only">
              Search articles
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-text-secondary"
              aria-hidden="true"
            />
            <input
              id="blog-search"
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search articles by title, topic, or tag..."
              className="w-full border border-border-subtle bg-bg-primary py-2.5 pr-4 pl-10 text-sm text-text-primary placeholder:text-text-secondary/60 focus:border-accent-lime focus:outline-none"
            />
          </div>

          <div className="md:col-span-4">
            <label htmlFor="blog-tag-filter" className="sr-only">
              Filter by tag
            </label>
            <select
              id="blog-tag-filter"
              value={selectedTag}
              onChange={(e) => {
                setSelectedTag(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              className="w-full border border-border-subtle bg-bg-primary px-3 py-2.5 font-mono text-xs text-text-primary focus:border-accent-lime focus:outline-none"
            >
              <option value="all">All Tags</option>
              {activeTags.map((tag) => (
                <option key={tag.id} value={tag.slug}>
                  #{tag.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setVisibleCount(PAGE_SIZE);
              }}
              className={cn(
                "border px-3 py-1 font-mono text-[11px] uppercase tracking-wider transition-colors",
                selectedCategory === "all"
                  ? "border-accent-lime bg-accent-lime font-semibold text-bg-primary"
                  : "border-border-subtle bg-bg-primary text-text-secondary hover:border-text-secondary"
              )}
            >
              All ({posts.length})
            </button>
            {activeCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.slug);
                  setVisibleCount(PAGE_SIZE);
                }}
                className={cn(
                  "border px-3 py-1 font-mono text-[11px] uppercase tracking-wider transition-colors",
                  selectedCategory === cat.slug
                    ? "border-accent-lime bg-accent-lime font-semibold text-bg-primary"
                    : "border-border-subtle bg-bg-primary text-text-secondary hover:border-text-secondary"
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {hasFilters ? (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setSelectedTag("all");
                setSearchQuery("");
                setVisibleCount(PAGE_SIZE);
              }}
              className="inline-flex items-center gap-1 font-mono text-xs text-accent-lime hover:underline"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset filters</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Featured Article */}
      {featuredPost ? <FeaturedArticleCard post={featuredPost} /> : null}

      {/* Article Grid */}
      {filtered.length === 0 ? (
        <div className="border border-border-subtle bg-bg-secondary p-12 text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-accent-lime">NO_MATCHES</p>
          <p className="mt-2 text-sm text-text-secondary">
            No published articles match your current search or filter.
          </p>
        </div>
      ) : visiblePosts.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visiblePosts.map((post) => (
            <ArticleCard key={post.id} post={post} />
          ))}
        </div>
      ) : null}

      {visibleCount < remainingPosts.length ? (
        <div className="flex justify-center pt-4">
          <Button
            variant="secondary"
            size="lg"
            onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
          >
            Load More Articles ({remainingPosts.length - visibleCount} remaining)
          </Button>
        </div>
      ) : null}
    </div>
  );
}