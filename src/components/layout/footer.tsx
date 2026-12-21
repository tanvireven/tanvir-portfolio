import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { EditorialContainer } from "@/components/shared/editorial-container";
import { siteConfig } from "@/config/site";
import type { SiteProfileWithMedia } from "@/types/domain";

interface FooterProps {
  profile: SiteProfileWithMedia | null;
  footerNote?: string;
}

export function Footer({ profile, footerNote }: FooterProps) {
  const displayName = profile?.display_name ?? siteConfig.name;
  const publicEmail = profile?.public_email ?? siteConfig.publicEmail;
  const socialLinks = profile?.social_links ?? siteConfig.links;

  const externalLinks = [
    { label: "GitHub", href: socialLinks.github },
    { label: "LinkedIn", href: socialLinks.linkedin },
    { label: "Twitter / X", href: socialLinks.twitter },
    { label: "TNVCore", href: socialLinks.tnvcore },
  ].filter((item): item is { label: string; href: string } => Boolean(item.href));

  return (
    <footer className="border-t border-border-subtle bg-bg-secondary">
      <EditorialContainer className="py-14">
        <div className="grid grid-cols-1 gap-10 border-b border-border-subtle pb-10 md:grid-cols-12">
          <div className="space-y-4 md:col-span-5">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
              {"// EDITORIAL_ENGINEERING"}
            </p>
            <p className="font-display text-2xl font-semibold text-text-primary">{displayName}</p>
            <p className="max-w-md text-sm leading-relaxed text-text-secondary">
              {profile?.engineering_philosophy ??
                "Software that works and can be maintained over unnecessary complexity."}
            </p>
            {publicEmail ? (
              <a
                href={`mailto:${publicEmail}`}
                className="inline-block font-mono text-xs text-accent-lime hover:underline"
              >
                {publicEmail}
              </a>
            ) : null}
          </div>

          <div className="md:col-span-4">
            <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-text-secondary">
              Navigation
            </p>
            <ul className="grid grid-cols-2 gap-y-2.5 font-mono text-xs text-text-secondary">
              {siteConfig.navItems.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="transition-colors hover:text-accent-lime">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/rss.xml" className="transition-colors hover:text-accent-lime">
                  RSS Feed
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-text-secondary">
              External Profiles
            </p>
            <ul className="space-y-2.5 font-mono text-xs text-text-secondary">
              {externalLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 transition-colors hover:text-accent-lime"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-3 font-mono text-[11px] text-text-secondary sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {displayName}. All rights reserved.
          </p>
          <p>{footerNote ?? "Built with Next.js 16, TypeScript & Supabase."}</p>
        </div>
      </EditorialContainer>
    </footer>
  );
}