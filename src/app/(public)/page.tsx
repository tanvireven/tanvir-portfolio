import { ArrowRight, ArrowUpRight, Download, GraduationCap } from "lucide-react";
import Link from "next/link";
import { HeroCyberBackground } from "@/components/animations/hero-cyber-background";
import {
  HeroTextReveal,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from "@/components/animations/motion-wrappers";
import { ProjectCard } from "@/components/projects/project-card-variants";
import { EditorialContainer } from "@/components/shared/editorial-container";
import { SectionBackdrop } from "@/components/shared/section-backdrop";
import { SectionHeader } from "@/components/shared/section-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { InteractiveTerminal } from "@/components/terminal/interactive-terminal";
import { buttonVariants } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { getPublicEducation, getPublicExperiences } from "@/features/experience/queries";
import { getPublishedPosts } from "@/features/posts/queries";
import { getFeaturedProjects } from "@/features/projects/queries";
import { getHomepageSectionsConfig, getPublicSiteProfile } from "@/features/settings/queries";
import { getSkillGroupsWithSkills } from "@/features/skills/queries";
import { buildPersonJsonLd, buildWebsiteJsonLd } from "@/lib/seo/json-ld";
import { cn } from "@/lib/utils";
import type { ExperienceType, ProficiencyLabel } from "@/types/database";
import { formatRecordPeriod, type TerminalPortfolioData } from "@/types/domain";

const CAPABILITY_TOP_ACCENTS = [
  "from-sky-400/80 via-indigo-400/50 to-transparent",
  "from-violet-400/80 via-purple-400/50 to-transparent",
  "from-indigo-400/80 via-sky-400/50 to-transparent",
  "from-rose-500/80 via-violet-400/50 to-transparent",
] as const;

const PROFICIENCY_META: Record<
  ProficiencyLabel,
  { dots: number; textClass: string; fillClass: string }
> = {
  Proficient: {
    dots: 4,
    textClass: "text-accent-lime",
    fillClass: "bg-accent-lime",
  },
  "Working Knowledge": {
    dots: 3,
    textClass: "text-sky-300",
    fillClass: "bg-sky-400",
  },
  Familiar: {
    dots: 2,
    textClass: "text-violet-300",
    fillClass: "bg-violet-400",
  },
  Learning: {
    dots: 1,
    textClass: "text-slate-300",
    fillClass: "bg-slate-400",
  },
};

const EXPERIENCE_RAIL_CLASS: Record<ExperienceType, { rail: string; label: string }> = {
  employment: { rail: "bg-accent-lime", label: "text-accent-lime" },
  internship: { rail: "bg-sky-400", label: "text-sky-300" },
  leadership: { rail: "bg-violet-400", label: "text-violet-300" },
  milestone: { rail: "bg-rose-400", label: "text-rose-300" },
};

export default async function HomePage() {
  const [profile, sections, featuredProjects, skillGroups, experiences, education, recentPosts] =
    await Promise.all([
      getPublicSiteProfile(),
      getHomepageSectionsConfig(),
      getFeaturedProjects(4),
      getSkillGroupsWithSkills(),
      getPublicExperiences(),
      getPublicEducation(),
      getPublishedPosts(3),
    ]);

  const terminalData: TerminalPortfolioData = {
    profile: {
      fullName: profile?.full_name ?? "Md Tanvir Hossain",
      headline: profile?.headline ?? "Engineering Ideas Into Functional Systems.",
      shortBio: profile?.short_bio ?? siteConfig.description,
      location: profile?.location ?? "Bangladesh",
      publicEmail: profile?.public_email ?? siteConfig.publicEmail,
      availabilityStatus: profile?.availability_status ?? "Open to opportunities",
      resumeUrl: profile?.resume_asset?.public_url ?? null,
      socialLinks: profile?.social_links ?? siteConfig.links,
    },
    projects: featuredProjects.map((p) => ({
      title: p.title,
      slug: p.slug,
      shortDescription: p.short_description,
      technologies: p.technologies.map((t) => t.name),
      githubUrl: p.github_url,
      liveUrl: p.live_url,
    })),
    skillGroups: skillGroups.map((g) => ({
      name: g.name,
      skills: g.skills.map((s) => ({ name: s.name, proficiency: s.proficiency_label })),
    })),
    experiences: experiences.map((e) => ({
      roleTitle: e.role_title,
      organization: e.organization,
      period: formatRecordPeriod(e),
      type: e.type,
    })),
    education: education.map((ed) => ({
      degree: ed.degree,
      institution: ed.institution,
      period: formatRecordPeriod(ed),
    })),
    posts: recentPosts.map((post) => ({
      title: post.title,
      slug: post.slug,
      readingTimeMinutes: post.reading_time_minutes,
      publishedAt: post.published_at,
    })),
  };

  const jsonLd = [buildWebsiteJsonLd(profile), buildPersonJsonLd(profile)];

  const rawHeadline = profile?.headline ?? "Engineering Ideas Into Functional Systems.";
  const hasTrailingPeriod = rawHeadline.endsWith(".");
  const headlineText = hasTrailingPeriod ? rawHeadline.slice(0, -1) : rawHeadline;
  const primaryEducation = education[0]?.institution ?? "Varendra University";

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 1. Editorial Asymmetric Hero with Architectural Signal Wave Canvas */}
      <section className="relative overflow-hidden border-b border-border-subtle">
        <HeroCyberBackground />

        <EditorialContainer className="relative z-10 py-20 md:py-28 lg:py-32">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 xl:col-span-8">
              <HeroTextReveal delay={0.02}>
                <StatusBadge
                  label={profile?.availability_status ?? "Open to Software Engineering Roles"}
                  active={profile?.is_available ?? true}
                  className="mb-8 border-white/15 bg-bg-secondary/70 backdrop-blur-md"
                />
              </HeroTextReveal>

              <HeroTextReveal delay={0.08}>
                <h1 className="font-display text-4xl font-semibold leading-[1.03] tracking-[-0.03em] text-text-primary sm:text-6xl lg:text-[66px]">
                  {headlineText}
                  {hasTrailingPeriod ? <span className="text-accent-lime">.</span> : null}
                </h1>
              </HeroTextReveal>

              <HeroTextReveal delay={0.16}>
                <p className="mt-6 max-w-xl text-base leading-relaxed text-text-secondary sm:text-lg">
                  {profile?.short_bio ?? siteConfig.description}
                </p>
              </HeroTextReveal>

              <HeroTextReveal delay={0.22}>
                <div className="mt-10 flex flex-wrap items-center gap-3">
                  <Link
                    href="/projects"
                    className={buttonVariants({ variant: "primary", size: "lg" })}
                  >
                    <span>View Projects</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/about"
                    className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap border border-white/20 bg-bg-secondary/70 px-6 font-mono text-sm uppercase tracking-wider text-text-primary backdrop-blur-md transition-colors hover:border-accent-lime hover:text-accent-lime"
                  >
                    Explore About
                  </Link>
                  {profile?.resume_asset?.public_url ? (
                    <a
                      href={profile.resume_asset.public_url}
                      target="_blank"
                      rel="noreferrer"
                      className={buttonVariants({ variant: "ghost", size: "lg" })}
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      <span>Resume PDF</span>
                    </a>
                  ) : null}
                </div>
              </HeroTextReveal>
            </div>

            <Reveal delay={0.18} className="lg:col-span-5 xl:col-span-4">
              <aside className="relative overflow-hidden border border-white/12 bg-bg-secondary/72 shadow-[0_24px_80px_rgba(0,0,0,0.45)] backdrop-blur-md">
                <div
                  aria-hidden="true"
                  className="h-[2px] w-full bg-gradient-to-r from-[#9f1239] via-[#7c3aed] to-[#38bdf8]"
                />

                <div className="p-6 font-mono text-xs">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
                    <p className="tracking-wider text-accent-lime">{"// ENGINEER_DOSSIER"}</p>
                    <span className="text-[10px] uppercase tracking-widest text-text-secondary">
                      Profile
                    </span>
                  </div>

                  <dl className="divide-y divide-white/8 text-text-secondary">
                    <div className="flex items-center justify-between gap-4 py-3">
                      <dt className="text-[11px]">NAME</dt>
                      <dd className="text-right text-text-primary">
                        {profile?.full_name ?? "Md Tanvir Hossain"}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3">
                      <dt className="text-[11px]">DEGREE</dt>
                      <dd className="text-right text-text-primary">B.Sc. CSE</dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3">
                      <dt className="text-[11px]">INSTITUTION</dt>
                      <dd className="text-right text-text-primary">{primaryEducation}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3">
                      <dt className="text-[11px]">LOCATION</dt>
                      <dd className="text-right text-text-primary">
                        {profile?.location ?? "Bangladesh"}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3">
                      <dt className="text-[11px]">DOMAINS</dt>
                      <dd className="text-right text-text-primary">WEB · DB · IOT · OPS</dd>
                    </div>
                  </dl>

                  <blockquote className="mt-4 border-l-2 border-[#7c3aed]/70 bg-white/[0.03] px-3.5 py-3 leading-relaxed text-text-secondary">
                    &ldquo;
                    {profile?.engineering_philosophy ??
                      "I care more about software that works and can be maintained than about using the newest tech."}
                    &rdquo;
                  </blockquote>

                  <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-white/10 pt-4 text-[11px]">
                    {profile?.social_links.github ? (
                      <a
                        href={profile.social_links.github}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-accent-lime hover:underline"
                      >
                        <span>GitHub</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ) : null}
                    {profile?.social_links.linkedin ? (
                      <a
                        href={profile.social_links.linkedin}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-text-secondary transition-colors hover:text-text-primary"
                      >
                        <span>LinkedIn</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ) : null}
                    {profile?.social_links.tnvcore ? (
                      <a
                        href={profile.social_links.tnvcore}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-text-secondary transition-colors hover:text-text-primary"
                      >
                        <span>TNVCore</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </div>
              </aside>
            </Reveal>
          </div>
        </EditorialContainer>
      </section>

      {/* 2. Selected Projects (Clean Obsidian Gallery for True Screenshot Colors) */}
      {sections.show_selected_projects ? (
        <EditorialContainer as="section" className="py-16 md:py-20">
          <Reveal>
            <SectionHeader
              index="01"
              label="SELECTED_WORK"
              title="Engineering Projects"
              description="Database-backed web systems, automation tooling, and embedded IoT prototypes built for maintainability."
            />
          </Reveal>

          {featuredProjects.length === 0 ? (
            <div className="mt-8 border border-border-subtle bg-bg-secondary p-8 font-mono text-xs text-text-secondary">
              No featured projects published yet. Manage projects in /admin/projects.
            </div>
          ) : (
            <Reveal delay={0.08} className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
              {featuredProjects.map((project, index) => (
                <ProjectCard key={project.id} project={project} index={index} />
              ))}
            </Reveal>
          )}

          <div className="mt-8 flex justify-end">
            <Link href="/projects" className={buttonVariants({ variant: "secondary" })}>
              <span>View All Projects</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </EditorialContainer>
      ) : null}

      {/* 3. Technical Expertise (Atmospheric Dot-Matrix Backdrop + Glass-Tinted Cards) */}
      {sections.show_technical_expertise ? (
        <section className="relative overflow-hidden border-t border-white/10 py-16 md:py-24">
          <SectionBackdrop variant="capabilities" />

          <EditorialContainer className="relative z-10">
            <Reveal>
              <SectionHeader
                index="02"
                label="TECHNICAL_STACK"
                title="Core Capabilities"
                description="Honest proficiency tiers grounded in completed systems—no inflated percentages."
                className="border-white/10"
              />
            </Reveal>

            <StaggerGroup className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
              {skillGroups.slice(0, 4).map((group, idx) => {
                const topAccent =
                  CAPABILITY_TOP_ACCENTS[idx % CAPABILITY_TOP_ACCENTS.length] ??
                  CAPABILITY_TOP_ACCENTS[0];

                return (
                  <StaggerItem
                    key={group.id}
                    className="group relative flex flex-col justify-between overflow-hidden border border-white/10 bg-[#14161b]/80 shadow-[0_16px_44px_rgba(0,0,0,0.35)] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-white/25"
                  >
                    <div
                      aria-hidden="true"
                      className={cn("h-[2px] w-full bg-gradient-to-r", topAccent)}
                    />

                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex items-center justify-between border-b border-white/10 pb-3">
                        <h3 className="font-mono text-xs uppercase tracking-wider text-accent-lime">
                          {group.name}
                        </h3>
                        <span className="font-mono text-[10px] text-text-secondary">
                          0{idx + 1}
                        </span>
                      </div>

                      <ul className="mt-4 divide-y divide-white/[0.06]">
                        {group.skills.slice(0, 5).map((skill) => {
                          const meta = PROFICIENCY_META[skill.proficiency_label];
                          return (
                            <li
                              key={skill.id}
                              className="space-y-1.5 py-2.5 first:pt-0 last:pb-0"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-medium leading-snug text-text-primary">
                                  {skill.name}
                                </span>
                                <span
                                  aria-hidden="true"
                                  className="flex shrink-0 items-center gap-0.5"
                                >
                                  {[1, 2, 3, 4].map((step) => (
                                    <span
                                      key={step}
                                      className={cn(
                                        "h-1.5 w-2",
                                        step <= meta.dots ? meta.fillClass : "bg-white/12"
                                      )}
                                    />
                                  ))}
                                </span>
                              </div>
                              <p
                                className={cn(
                                  "font-mono text-[10px] uppercase tracking-wider",
                                  meta.textClass
                                )}
                              >
                                {skill.proficiency_label}
                              </p>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </StaggerItem>
                );
              })}
            </StaggerGroup>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
              <div className="flex flex-wrap items-center gap-4 font-mono text-[10px] uppercase tracking-wider text-text-secondary">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-2.5 bg-accent-lime" aria-hidden="true" />
                  Proficient
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-2.5 bg-sky-400" aria-hidden="true" />
                  Working Knowledge
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-2.5 bg-violet-400" aria-hidden="true" />
                  Familiar
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-2.5 bg-slate-400" aria-hidden="true" />
                  Learning
                </span>
              </div>

              <Link
                href="/stack"
                className="inline-flex items-center gap-1 font-mono text-xs text-accent-lime hover:underline"
              >
                <span>Inspect Full Technology Matrix</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </EditorialContainer>
        </section>
      ) : null}

      {/* 4 & 5. Experience & Education (Drafting Coordinate Grid + Maroon/Violet Wash) */}
      {sections.show_experience_preview || sections.show_education_preview ? (
        <section className="relative overflow-hidden border-t border-white/10 py-16 md:py-24">
          <SectionBackdrop variant="background" />

          <EditorialContainer className="relative z-10">
            <Reveal>
              <SectionHeader
                index="03"
                label="BACKGROUND"
                title="Experience & Education"
                description="Academic foundation, industrial IoT internship, and technical community leadership."
                className="border-white/10"
              />
            </Reveal>

            <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
              {sections.show_experience_preview ? (
                <StaggerGroup className="space-y-4 lg:col-span-7">
                  {experiences.slice(0, 3).map((item) => {
                    const accent = EXPERIENCE_RAIL_CLASS[item.type];
                    return (
                      <StaggerItem key={item.id}>
                        <article className="group relative overflow-hidden border border-white/10 bg-[#14161b]/82 shadow-[0_16px_44px_rgba(0,0,0,0.35)] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-white/25">
                          <span
                            aria-hidden="true"
                            className={cn(
                              "absolute top-0 bottom-0 left-0 w-[2px] opacity-80 transition-opacity group-hover:opacity-100",
                              accent.rail
                            )}
                          />
                          <div className="p-6 pl-7">
                            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider">
                              <span className={accent.label}>{item.type}</span>
                              <span className="border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] text-text-secondary">
                                {formatRecordPeriod(item)}
                              </span>
                            </div>
                            <h3 className="mt-3 font-display text-xl font-semibold text-text-primary">
                              {item.role_title}
                            </h3>
                            <p className="mt-1 font-mono text-xs text-accent-muted">
                              {item.organization}
                              {item.location ? ` · ${item.location}` : ""}
                            </p>
                            <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                              {item.summary}
                            </p>
                          </div>
                        </article>
                      </StaggerItem>
                    );
                  })}
                </StaggerGroup>
              ) : null}

              {sections.show_education_preview ? (
                <Reveal
                  delay={0.12}
                  className="flex flex-col justify-between space-y-5 lg:col-span-5"
                >
                  <div className="space-y-4">
                    {education.map((ed) => (
                      <article
                        key={ed.id}
                        className="relative overflow-hidden border border-white/12 bg-[#161820]/85 shadow-[0_20px_56px_rgba(0,0,0,0.42)] backdrop-blur-md"
                      >
                        <div
                          aria-hidden="true"
                          className="h-[2px] w-full bg-gradient-to-r from-[#9f1239] via-[#7c3aed] to-[#38bdf8]"
                        />
                        <div className="p-6">
                          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider">
                            <span className="inline-flex items-center gap-1.5 text-accent-lime">
                              <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                              Education
                            </span>
                            <span className="text-[10px] text-text-secondary">
                              {formatRecordPeriod(ed)}
                            </span>
                          </div>
                          <h3 className="mt-4 font-display text-xl font-semibold text-text-primary sm:text-2xl">
                            {ed.degree}
                          </h3>
                          <p className="mt-1.5 font-mono text-xs text-text-secondary">
                            {ed.institution}
                            {ed.location ? ` — ${ed.location}` : ""}
                          </p>
                          {ed.summary ? (
                            <p className="mt-4 border-t border-white/10 pt-4 text-sm leading-relaxed text-text-secondary">
                              {ed.summary}
                            </p>
                          ) : null}
                        </div>
                      </article>
                    ))}
                  </div>

                  <div className="border border-white/10 bg-[#14161b]/75 p-6 backdrop-blur-md">
                    <p className="font-mono text-xs uppercase tracking-wider text-text-primary">
                      Full Timeline &amp; Credentials
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                      Explore complete internship details, leadership highlights, and
                      certifications.
                    </p>
                    <Link
                      href="/experience"
                      className="mt-4 inline-flex items-center gap-1 font-mono text-xs text-accent-lime hover:underline"
                    >
                      <span>Open Career Timeline</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </Reveal>
              ) : null}
            </div>
          </EditorialContainer>
        </section>
      ) : null}

      {/* 6. Recent Technical Articles */}
      {sections.show_recent_articles ? (
        <EditorialContainer as="section" className="border-t border-border-subtle/70 py-16 md:py-20">
          <Reveal>
            <SectionHeader
              index="04"
              label="PUBLICATION"
              title="Technical Articles"
              description="Architecture notes, database lessons, and systems engineering write-ups."
            />
          </Reveal>

          {recentPosts.length === 0 ? (
            <Reveal delay={0.08}>
              <div className="mt-8 flex flex-col justify-between gap-4 border border-border-subtle bg-bg-secondary p-6 sm:flex-row sm:items-center">
                <div>
                  <p className="font-mono text-xs uppercase tracking-wider text-accent-lime">
                    PUBLICATION_QUEUE
                  </p>
                  <p className="mt-1 text-sm text-text-secondary">
                    Technical articles are currently being drafted and will appear here once
                    published.
                  </p>
                </div>
                <Link href="/blog" className={buttonVariants({ variant: "secondary", size: "sm" })}>
                  Visit Blog
                </Link>
              </div>
            </Reveal>
          ) : (
            <StaggerGroup className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {recentPosts.map((post) => (
                <StaggerItem key={post.id}>
                  <article
                    data-cursor="READ"
                    className="flex h-full flex-col justify-between border border-border-subtle bg-bg-secondary p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-accent-lime"
                  >
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-text-secondary">
                        {post.category?.name ?? "Engineering"} · {post.reading_time_minutes} min
                        read
                      </p>
                      <h3 className="mt-3 font-display text-xl font-semibold text-text-primary">
                        <Link href={`/blog/${post.slug}`} className="hover:text-accent-lime">
                          {post.title}
                        </Link>
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-text-secondary">
                        {post.excerpt}
                      </p>
                    </div>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="mt-6 inline-flex items-center gap-1 font-mono text-xs text-accent-lime hover:underline"
                    >
                      <span>Read Article</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </article>
                </StaggerItem>
              ))}
            </StaggerGroup>
          )}
        </EditorialContainer>
      ) : null}

      {/* 7. Interactive Developer Terminal Preview */}
      {sections.show_interactive_terminal ? (
        <EditorialContainer as="section" className="pb-20">
          <Reveal>
            <SectionHeader
              index="05"
              label="PLAYGROUND"
              title="Interactive Developer Shell"
              description="Query live portfolio data directly from a keyboard-driven terminal interface."
            />
          </Reveal>
          <Reveal delay={0.1} className="mt-8">
            <InteractiveTerminal data={terminalData} compact />
          </Reveal>
        </EditorialContainer>
      ) : null}

      {/* 8. Contact CTA */}
      <EditorialContainer as="section" className="pb-24">
        <Reveal>
          <div className="grid grid-cols-1 items-center gap-8 border border-border-subtle bg-bg-secondary p-8 sm:p-12 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
                {"// INITIATE_CONTACT"}
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold text-text-primary sm:text-4xl">
                Looking for a grounded, systems-minded software developer?
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-text-secondary sm:text-base">
                Available to discuss software engineering roles, web &amp; database systems, IT
                infrastructure, or automation collaborations.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              <Link href="/contact" className={buttonVariants({ variant: "primary", size: "lg" })}>
                Send a Message
              </Link>
              <Link
                href="/experience"
                className={buttonVariants({ variant: "secondary", size: "lg" })}
              >
                Credentials
              </Link>
            </div>
          </div>
        </Reveal>
      </EditorialContainer>
    </>
  );
}