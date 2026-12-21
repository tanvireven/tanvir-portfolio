import { Award, ExternalLink, GraduationCap } from "lucide-react";
import { AnimatedTimelineItem, Reveal } from "@/components/animations/motion-wrappers";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { EditorialContainer } from "@/components/shared/editorial-container";
import { SectionHeader } from "@/components/shared/section-header";
import {
  getPublicCertifications,
  getPublicEducation,
  getPublicExperiences,
} from "@/features/experience/queries";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { formatRecordPeriod } from "@/types/domain";

export const metadata = buildPageMetadata({
  title: "Experience & Education",
  description:
    "Professional internship, technical leadership, B.Sc. in Computer Science & Engineering education, and certifications.",
  path: "/experience",
});

export default async function ExperiencePage() {
  const [experiences, education, certifications] = await Promise.all([
    getPublicExperiences(),
    getPublicEducation(),
    getPublicCertifications(),
  ]);

  return (
    <EditorialContainer as="section" className="py-14 md:py-20">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Experience" }]} />

      <Reveal>
        <SectionHeader
          index="04"
          label="CAREER_TIMELINE"
          title="Experience, Education & Milestones"
          description="Chronological record of industrial internship, technical leadership, academic training, and verified credentials."
          className="mb-12"
        />
      </Reveal>

      {/* Animated Experience Timeline */}
      <section className="mb-16">
        <h2 className="mb-6 font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
          01 // Experience &amp; Leadership
        </h2>

        {experiences.length === 0 ? (
          <div className="border border-border-subtle bg-bg-secondary p-8 font-mono text-xs text-text-secondary">
            No timeline entries published yet.
          </div>
        ) : (
          <ol className="space-y-6 border-l border-border-subtle pl-6 sm:pl-8">
            {experiences.map((item, idx) => (
              <AnimatedTimelineItem
                key={item.id}
                index={idx}
                className="relative border border-border-subtle bg-bg-secondary p-6 transition-colors hover:border-accent-lime/70"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-7 -left-[31px] h-3 w-3 border-2 border-accent-lime bg-bg-primary sm:-left-[39px]"
                />
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider">
                  <span className="text-accent-lime">{item.type}</span>
                  <span className="text-text-secondary">{formatRecordPeriod(item)}</span>
                </div>

                <h3 className="mt-2 font-display text-2xl font-semibold text-text-primary">
                  {item.role_title}
                </h3>
                <p className="mt-1 font-mono text-xs text-accent-muted">
                  {item.organization}
                  {item.location ? ` · ${item.location}` : ""}
                </p>

                <p className="mt-4 text-sm leading-relaxed text-text-secondary">{item.summary}</p>

                {item.highlights.length > 0 ? (
                  <ul className="mt-4 space-y-2 border-t border-border-subtle pt-4 text-sm text-text-primary">
                    {item.highlights.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2.5">
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-accent-lime"
                          aria-hidden="true"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </AnimatedTimelineItem>
            ))}
          </ol>
        )}
      </section>

      {/* Education & Certifications */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <Reveal className="lg:col-span-7">
          <h2 className="mb-6 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
            <GraduationCap className="h-4 w-4" aria-hidden="true" />
            <span>02 // Education</span>
          </h2>

          <div className="space-y-4">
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
                <p className="mt-1 font-mono text-xs text-accent-muted">
                  {ed.institution}
                  {ed.location ? ` · ${ed.location}` : ""}
                </p>
                {ed.summary ? (
                  <p className="mt-3 text-sm leading-relaxed text-text-secondary">{ed.summary}</p>
                ) : null}
              </article>
            ))}
          </div>
        </Reveal>

        <Reveal delay={0.1} className="lg:col-span-5">
          <h2 className="mb-6 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
            <Award className="h-4 w-4" aria-hidden="true" />
            <span>03 // Certifications</span>
          </h2>

          {certifications.length === 0 ? (
            <div className="border border-border-subtle bg-bg-secondary p-6 font-mono text-xs text-text-secondary">
              No certifications added yet. Verified credentials can be published anytime from
              /admin/education.
            </div>
          ) : (
            <div className="space-y-4">
              {certifications.map((cert) => (
                <article
                  key={cert.id}
                  className="border border-border-subtle bg-surface-elevated p-5"
                >
                  <p className="font-mono text-[11px] uppercase text-accent-lime">
                    {cert.display_period ?? cert.issue_date ?? "Credential"}
                  </p>
                  <h3 className="mt-1.5 font-display text-lg font-semibold text-text-primary">
                    {cert.title}
                  </h3>
                  <p className="font-mono text-xs text-text-secondary">{cert.issuer}</p>
                  {cert.credential_url ? (
                    <a
                      href={cert.credential_url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-flex items-center gap-1 font-mono text-xs text-accent-lime hover:underline"
                    >
                      <span>Verify Credential</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </Reveal>
      </div>
    </EditorialContainer>
  );
}