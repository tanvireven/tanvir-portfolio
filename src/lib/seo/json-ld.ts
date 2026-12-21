import { getSiteUrl } from "@/lib/seo/metadata";
import type { PostWithRelations, SiteProfileWithMedia } from "@/types/domain";

export function buildWebsiteJsonLd(profile: SiteProfileWithMedia | null) {
  const url = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: profile?.display_name ?? "Tanvir Hossain",
    url,
    description: profile?.short_bio ?? "",
  };
}

export function buildPersonJsonLd(profile: SiteProfileWithMedia | null) {
  const url = getSiteUrl();
  const sameAs = Object.values(profile?.social_links ?? {}).filter(
    (href): href is string => typeof href === "string" && href.startsWith("http")
  );

  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile?.full_name ?? "Md Tanvir Hossain",
    url,
    description: profile?.short_bio ?? "",
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "Varendra University",
    },
    ...(profile?.public_email ? { email: `mailto:${profile.public_email}` } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function buildBlogPostingJsonLd(
  post: PostWithRelations,
  authorName: string
) {
  const url = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.seo_title ?? post.title,
    description: post.seo_description ?? post.excerpt,
    url: `${url}/blog/${post.slug}`,
    datePublished: post.published_at ?? post.created_at,
    dateModified: post.updated_at,
    author: {
      "@type": "Person",
      name: authorName,
      url,
    },
    ...(post.cover_image?.public_url ? { image: post.cover_image.public_url } : {}),
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  const url = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${url}${item.path.startsWith("/") ? item.path : `/${item.path}`}`,
    })),
  };
}