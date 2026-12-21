import { ArrowUpRight, Download } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { TiptapRenderer } from "@/components/blog/tiptap-renderer";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { EditorialContainer } from "@/components/shared/editorial-container";
import { SectionHeader } from "@/components/shared/section-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { getPublicEducation, getPublicExperiences } from "@/features/experience/queries";
import { getPublicSiteProfile } from "@/features/settings/queries";
import { buildPersonJsonLd } from "@/lib/seo/json-ld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { formatRecordPeriod } from "@/types/domain";

export const metadata = buildPageMetadata({
  title: "About",
  description:
    "Background, education, IoT & automation internship, technical philosophy, and career timeline of Md Tanvir Hossain.",
  path: "/about",
});

export default async function AboutPage() {
  const [profile, education, experiences] = await Promise.all([
    getPublicSiteProfile(),
    getPublicEducation(),
    getPublicExperiences(),
  ]);

  const focusAreas = [
    "Software Development",
    "Web Application Engineering",
    "Database Systems & ACID Integrity",
    "IT Infrastructure & Linux Basics",
    "Networking Fundamentals",
    "Automation & Embedded IoT",
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildPersonJsonLd(profile)) }}
      />

      <EditorialContainer as="section" className="py-14 md:py-20">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About" }]} />

        <div className="grid grid-cols-1 gap-10 border-b border-border-subtle pb-14 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <StatusBadge
              label={profile?.availability_status ?? "Open to opportunities"}
              active={profile?.is_available ?? true}
              className="mb-6"
            />
            <h1 className="font-display text-4xl font-semibold text-text-primary sm:text-5xl">
              {profile?.full_name ?? "Md Tanvir Hossain"}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-text-secondary sm:text-lg">
              {profile?.short_bio}
            </p>

            {profile?.about_content_json ? (
              <div className="mt-8">
                <TiptapRenderer document={profile.about_content_json} />
              </div>
            ) : null}

            <div className="mt-8 flex flex-wrap gap-3">
              {profile?.resume_asset?.public_url ? (
                <a
                  href={profile.resume_asset.public_url}
                  target="_blank"
                  rel="noreferrer"
                  className={buttonVariants({ variant: "primary", size: "lg" })}
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download Resume</span>
                </a>
              ) : null}
              <Link href="/contact" className={buttonVariants({ variant: "secondary", size: "lg" })}>
                Get in Touch
              </Link>
            </div>
          </div>

          <aside className="space-y-6 lg:col-span-4">
            {profile?.profile_image?.public_url ? (
              <div className="relative aspect-[4/5] w-full overflow-hidden border border-border-subtle bg-bg-secondary">
                <Image
                  src={profile.profile_image.public_url}
                  alt={profile.profile_image.alt_text || profile.full_name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="border border-border-subtle bg-bg-secondary p-6 font-mono text-xs text-text-secondary">
                <p className="text-accent-lime">{"// PROFILE_MEDIA"}</p>
                <p className="mt-2">
                  Portrait photo can be uploaded anytime from /admin/settings.
                </p>
              </div>
            )}

            <div className="border border-border-subtle bg-surface-elevated p-6">
              <p className="font-mono text-xs uppercase tracking-wider text-accent-lime">
                Engineering Philosophy
              </p>
              <blockquote className="mt-3 text-sm leading-relaxed text-text-primary">
                &ldquo;
                {profile?.engineering_philosophy ??
                  "I care more about software that works and can be maintained than about using the newest tech."}
                &rdquo;
              </blockquote>
            </div>

            <div className="border border-border-subtle bg-bg-secondary p-6">
              <p className="font-mono text-xs uppercase tracking-wider text-text-secondary">
                Technical Focus
              </p>
              <ul className="mt-3 space-y-2 text-sm text-text-primary">
                {focusAreas.map((area) => (
                  <li key={area} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 bg-accent-lime" aria-hidden="true" />
                    <span>{area}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>

        {/* Career & Academic Snapshot */}
        <div className="mt-16 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionHeader
              index="01"
              label="JOURNEY"
              title="Experience & Leadership"
            />
            <ol className="mt-8 space-y-6 border-l border-border-subtle pl-6">
              {experiences.map((exp) => (
                <li key={exp.id} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 -left-[29px] h-2.5 w-2.5 border border-accent-lime bg-bg-primary"
                  />
                  <p className="font-mono text-[11px] uppercase tracking-wider text-accent-lime">
                    {exp.type} · {formatRecordPeriod(exp)}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-semibold text-text-primary">
                    {exp.role_title}
                  </h3>
                  <p className="font-mono text-xs text-accent-muted">
                    {exp.organization}
                    {exp.location ? ` · ${exp.location}` : ""}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-text-secondary">{exp.summary}</p>
                  {exp.highlights.length > 0 ? (
                    <ul className="mt-3 list-disc space-y-1 pl-4 text-sm text-text-secondary">
                      {exp.highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              ))}
            </ol>
          </div>

          <div className="lg:col-span-5">
            <SectionHeader index="02" label="ACADEMICS" title="Education" />
            <div className="mt-8 space-y-4">
              {education.map((ed) => (
                <article
                  key={ed.id}
                  className="border border-border-subtle bg-bg-secondary p-6"
                >
                  <p className="font-mono text-[11px] uppercase text-accent-lime">
                    {formatRecordPeriod(ed)}
                  </p>
                  <h3 className="mt-2 font-display text-xl font-semibold text-text-primary">
                    {ed.degree}
                  </h3>
                  <p className="mt-1 font-mono text-xs text-text-secondary">
                    {ed.institution}
                    {ed.location ? ` · ${ed.location}` : ""}
                  </p>
                  {ed.summary ? (
                    <p className="mt-3 text-sm leading-relaxed text-text-secondary">{ed.summary}</p>
                  ) : null}
                </article>
              ))}
            </div>

            <Link
              href="/projects"
              className="mt-6 inline-flex items-center gap-1 font-mono text-xs text-accent-lime hover:underline"
            >
              <span>Inspect Engineering Projects</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </EditorialContainer>
    </>
  );
}