import { ArrowUpRight, Download, Globe, Mail, MapPin } from "lucide-react";
import { HeroTextReveal, Reveal } from "@/components/animations/motion-wrappers";
import { ContactForm } from "@/components/contact/contact-form";
import { CopyEmailButton } from "@/components/contact/copy-email-button";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { EditorialContainer } from "@/components/shared/editorial-container";
import { SectionBackdrop } from "@/components/shared/section-backdrop";
import { SectionHeader } from "@/components/shared/section-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { siteConfig } from "@/config/site";
import { getPublicSiteProfile } from "@/features/settings/queries";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Contact",
  description:
    "Reach out to Md Tanvir Hossain regarding software engineering roles, web & database systems, automation, or technical collaborations.",
  path: "/contact",
});

function formatProfileHandle(href: string): string {
  try {
    const parsed = new URL(href);
    const host = parsed.hostname.replace(/^www\./, "");
    const path = parsed.pathname.replace(/\/$/, "");
    return path && path !== "/" ? `${host}${path}` : host;
  } catch {
    return href;
  }
}

const FOCUS_TOPICS = [
  { label: "Web & Database Systems", accent: "bg-sky-400" },
  { label: "Automation & Reporting Workflows", accent: "bg-violet-400" },
  { label: "IoT & Hardware Prototyping", accent: "bg-rose-400" },
  { label: "Software Engineering & IT Roles", accent: "bg-accent-lime" },
] as const;

export default async function ContactPage() {
  const profile = await getPublicSiteProfile();
  const publicEmail = profile?.public_email ?? siteConfig.publicEmail;
  const socialLinks = profile?.social_links ?? siteConfig.links;
  const location = profile?.location ?? "Bangladesh";
  const isBangladesh = location.toLowerCase().includes("bangladesh");

  const socials = [
    { label: "GitHub", href: socialLinks.github },
    { label: "LinkedIn", href: socialLinks.linkedin },
    { label: "Twitter / X", href: socialLinks.twitter },
    { label: "TNVCore", href: socialLinks.tnvcore },
  ].filter((item): item is { label: string; href: string } => Boolean(item.href));

  return (
    <section className="relative overflow-hidden py-14 md:py-20">
      <SectionBackdrop variant="contact" />

      <EditorialContainer className="relative z-10">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-4">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />
          <StatusBadge
            label={profile?.availability_status ?? "Open to opportunities"}
            active={profile?.is_available ?? true}
            className="mb-6 border-white/15 bg-[#14161b]/80 backdrop-blur-md"
          />
        </div>

        <HeroTextReveal>
          <SectionHeader
            index="06"
            label="COMMUNICATION"
            title="Get in Touch"
            description="Open to discussing software engineering roles, database-driven web applications, IT infrastructure, or automation collaborations."
            className="mb-10 border-white/10"
          />
        </HeroTextReveal>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Primary Inquiry Form Card */}
          <Reveal delay={0.08} className="min-w-0 lg:col-span-7">
            <div className="relative overflow-hidden border border-white/12 bg-[#14161b]/84 shadow-[0_24px_64px_rgba(0,0,0,0.42)] backdrop-blur-md">
              <div
                aria-hidden="true"
                className="h-[2px] w-full bg-gradient-to-r from-[#9f1239] via-[#7c3aed] to-[#38bdf8]"
              />
              <div className="p-6 sm:p-8">
                <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-3.5 font-mono text-xs">
                  <p className="tracking-wider text-accent-lime">{"// INQUIRY_FORM"}</p>
                  <span className="text-[10px] uppercase tracking-widest text-text-secondary">
                    Direct Message
                  </span>
                </div>

                <ContactForm />
              </div>
            </div>
          </Reveal>

          {/* Right Rail: Direct Channels, Socials & Scope */}
          <Reveal delay={0.14} className="min-w-0 space-y-6 lg:col-span-5">
            {/* Direct Channels */}
            <aside className="relative overflow-hidden border border-white/12 bg-[#14161b]/84 shadow-[0_20px_52px_rgba(0,0,0,0.38)] backdrop-blur-md">
              <div
                aria-hidden="true"
                className="h-[2px] w-full bg-gradient-to-r from-sky-400/80 via-violet-400/60 to-transparent"
              />
              <div className="p-6">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
                  Direct Channels
                </p>

                <div className="mt-5 divide-y divide-white/[0.08] text-sm">
                  {publicEmail ? (
                    <div className="flex items-start justify-between gap-3 pb-4">
                      <div className="flex min-w-0 items-start gap-3">
                        <Mail
                          className="mt-0.5 h-4 w-4 shrink-0 text-accent-lime"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="font-mono text-[11px] uppercase tracking-wider text-text-secondary">
                            Public Email
                          </p>
                          <a
                            href={`mailto:${publicEmail}`}
                            className="mt-0.5 block truncate text-text-primary transition-colors hover:text-accent-lime hover:underline"
                          >
                            {publicEmail}
                          </a>
                        </div>
                      </div>
                      <CopyEmailButton email={publicEmail} />
                    </div>
                  ) : null}

                  <div className="flex items-start gap-3 py-4">
                    <MapPin
                      className="mt-0.5 h-4 w-4 shrink-0 text-sky-400"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-text-secondary">
                        Location
                      </p>
                      <p className="mt-0.5 text-text-primary">{location}</p>
                    </div>
                  </div>

                  {isBangladesh ? (
                    <div className="flex items-start gap-3 py-4">
                      <Globe
                        className="mt-0.5 h-4 w-4 shrink-0 text-violet-400"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-mono text-[11px] uppercase tracking-wider text-text-secondary">
                          Time Zone
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-text-primary">
                          UTC+6 (Bangladesh Standard Time)
                        </p>
                      </div>
                    </div>
                  ) : null}

                  {profile?.resume_asset?.public_url ? (
                    <div className="pt-4">
                      <a
                        href={profile.resume_asset.public_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex w-full items-center justify-between border border-white/12 bg-white/[0.03] px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-text-primary transition-colors hover:border-accent-lime hover:text-accent-lime"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          Download Resume PDF
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  ) : null}
                </div>
              </div>
            </aside>

            {/* Social Profiles */}
            <aside className="relative overflow-hidden border border-white/12 bg-[#14161b]/84 shadow-[0_20px_52px_rgba(0,0,0,0.38)] backdrop-blur-md">
              <div
                aria-hidden="true"
                className="h-[2px] w-full bg-gradient-to-r from-[#9f1239]/90 via-violet-400/60 to-transparent"
              />
              <div className="p-6">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
                  External Profiles
                </p>

                <ul className="mt-4 divide-y divide-white/[0.08]">
                  {socials.map((item) => (
                    <li key={item.label} className="py-3 first:pt-0 last:pb-0">
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noreferrer"
                        className="group flex items-center justify-between gap-4 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="font-mono text-xs uppercase tracking-wider text-text-primary transition-colors group-hover:text-accent-lime">
                            {item.label}
                          </p>
                          <p className="mt-0.5 truncate font-mono text-[11px] text-text-secondary">
                            {formatProfileHandle(item.href)}
                          </p>
                        </div>
                        <ArrowUpRight
                          className="h-4 w-4 shrink-0 text-text-secondary transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent-lime"
                          aria-hidden="true"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>

            {/* Relevant Discussion Areas */}
            <aside className="border border-white/10 bg-[#14161b]/72 p-6 backdrop-blur-md">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-text-secondary">
                Topics Welcome
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-text-primary">
                {FOCUS_TOPICS.map((topic) => (
                  <li key={topic.label} className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 shrink-0 ${topic.accent}`}
                    />
                    <span>{topic.label}</span>
                  </li>
                ))}
              </ul>
            </aside>
          </Reveal>
        </div>
      </EditorialContainer>
    </section>
  );
}