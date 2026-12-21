import { ArrowUpRight, Download } from "lucide-react";
import Link from "next/link";
import {
  HeroTextReveal,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from "@/components/animations/motion-wrappers";
import { ProjectCard } from "@/components/projects/project-card-variants";
import { EditorialContainer } from "@/components/shared/editorial-container";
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
import { formatRecordPeriod, type TerminalPortfolioData } from "@/types/domain";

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

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 1. Editorial Asymmetric Hero */}
      <EditorialContainer as="section" className="py-16 md:py-24">
        <div className="grid grid-cols-1 gap-10 border-b border-border-subtle pb-16 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <HeroTextReveal delay={0.02}>
              <StatusBadge
                label={profile?.availability_status ?? "OPEN TO SOFTWARE ENGINEERING ROLES"}
                active={profile?.is_available ?? true}
                className="mb-8"
              />
            </HeroTextReveal>

            <HeroTextReveal delay={0.08}>
              <h1 className="font-display text-4xl font-semibold leading-[1.04] text-text-primary sm:text-6xl lg:text-[68px]">
                {profile?.headline ?? "Engineering Ideas Into Functional Systems."}
              </h1>
            </HeroTextReveal>

            <HeroTextReveal delay={0.16}>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-text-secondary sm:text-lg">
                {profile?.short_bio ?? siteConfig.description}
              </p>
            </HeroTextReveal>

            <HeroTextReveal delay={0.22}>
              <div className="mt-10 flex flex-wrap items-center gap-3">
                <Link
                  href="/projects"
                  className={buttonVariants({ variant: "primary", size: "lg" })}
                >
                  View Projects
                </Link>
                <Link
                  href="/about"
                  className={buttonVariants({ variant: "secondary", size: "lg" })}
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

          <Reveal delay={0.18} className="lg:col-span-4">
            <aside className="flex h-full flex-col justify-between border border-border-subtle bg-bg-secondary p-6 font-mono text-xs">
              <div className="space-y-3">
                <p className="text-accent-lime">{"// ENGINEER_DOSSIER"}</p>
                <dl className="space-y-2.5 border-t border-border-subtle pt-4 text-text-secondary">
                  <div className="flex justify-between gap-2">
                    <dt>NAME</dt>
                    <dd className="text-right text-text-primary">
                      {profile?.full_name ?? "Md Tanvir Hossain"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt>DEGREE</dt>
                    <dd className="text-right text-text-primary">B.Sc. CSE</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt>LOCATION</dt>
                    <dd className="text-right text-text-primary">
                      {profile?.location ?? "Bangladesh"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt>DOMAINS</dt>
                    <dd className="text-right text-text-primary">WEB · DB · IOT · OPS</dd>
                  </div>
                </dl>
              </div>

              <div className="mt-8 border-t border-border-subtle pt-4">
                <p className="leading-relaxed text-text-secondary">
                  &ldquo;
                  {profile?.engineering_philosophy ??
                    "I care more about software that works and can be maintained than about using the newest tech."}
                  &rdquo;
                </p>
                <div className="mt-4 flex flex-wrap gap-4 text-[11px]">
                  {profile?.social_links.github ? (
                    <a
                      href={profile.social_links.github}
                      target="_blank"
                      rel="noreferrer"
                      className="text-accent-lime hover:underline"
                    >
                      GitHub ↗
                    </a>
                  ) : null}
                  {profile?.social_links.linkedin ? (
                    <a
                      href={profile.social_links.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="text-text-secondary hover:text-accent-lime"
                    >
                      LinkedIn ↗
                    </a>
                  ) : null}
                  {profile?.social_links.tnvcore ? (
                    <a
                      href={profile.social_links.tnvcore}
                      target="_blank"
                      rel="noreferrer"
                      className="text-text-secondary hover:text-accent-lime"
                    >
                      TNVCore ↗
                    </a>
                  ) : null}
                </div>
              </div>
            </aside>
          </Reveal>
        </div>
      </EditorialContainer>

      {/* 2. Selected Projects */}
      {sections.show_selected_projects ? (
        <EditorialContainer as="section" className="pb-20">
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
                <ProjectCard
                  key={project.id}
                  project={project}
                  index={index}
                  variant={
                    index === 0
                      ? "featured-wide"
                      : index % 2 === 1
                        ? "editorial-split"
                        : "compact-mono"
                  }
                />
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

      {/* 3. Technical Expertise */}
      {sections.show_technical_expertise ? (
        <EditorialContainer as="section" className="pb-20">
          <Reveal>
            <SectionHeader
              index="02"
              label="TECHNICAL_STACK"
              title="Core Capabilities"
              description="Honest proficiency tiers grounded in completed systems—no inflated percentages."
            />
          </Reveal>

          <StaggerGroup className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {skillGroups.slice(0, 4).map((group) => (
              <StaggerItem
                key={group.id}
                className="flex flex-col justify-between border border-border-subtle bg-bg-secondary p-5 transition-colors hover:border-accent-lime/70"
              >
                <div>
                  <h3 className="font-mono text-xs uppercase tracking-wider text-accent-lime">
                    {group.name}
                  </h3>
                  <ul className="mt-4 space-y-2.5">
                    {group.skills.slice(0, 5).map((skill) => (
                      <li
                        key={skill.id}
                        className="flex items-center justify-between gap-2 text-sm"
                      >
                        <span className="text-text-primary">{skill.name}</span>
                        <span className="font-mono text-[10px] uppercase text-text-secondary">
                          {skill.proficiency_label}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>

          <div className="mt-6 flex justify-end">
            <Link
              href="/stack"
              className="inline-flex items-center gap-1 font-mono text-xs text-accent-lime hover:underline"
            >
              <span>Inspect Full Technology Matrix</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </EditorialContainer>
      ) : null}

      {/* 4 & 5. Experience & Education Preview */}
      {sections.show_experience_preview || sections.show_education_preview ? (
        <EditorialContainer as="section" className="pb-20">
          <Reveal>
            <SectionHeader
              index="03"
              label="BACKGROUND"
              title="Experience & Education"
              description="Academic foundation, industrial IoT internship, and technical community leadership."
            />
          </Reveal>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {sections.show_experience_preview ? (
              <StaggerGroup className="space-y-4 lg:col-span-7">
                {experiences.slice(0, 3).map((item) => (
                  <StaggerItem key={item.id}>
                    <article className="border border-border-subtle bg-bg-secondary p-6 transition-colors hover:border-accent-lime/60">
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase text-text-secondary">
                        <span className="text-accent-lime">{item.type}</span>
                        <span>{formatRecordPeriod(item)}</span>
                      </div>
                      <h3 className="mt-2 font-display text-xl font-semibold text-text-primary">
                        {item.role_title}
                      </h3>
                      <p className="font-mono text-xs text-accent-muted">
                        {item.organization}
                        {item.location ? ` · ${item.location}` : ""}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                        {item.summary}
                      </p>
                    </article>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            ) : null}

            {sections.show_education_preview ? (
              <Reveal delay={0.12} className="flex flex-col justify-between space-y-4 lg:col-span-5">
                {education.map((ed) => (
                  <article
                    key={ed.id}
                    className="border border-border-subtle bg-surface-elevated p-6"
                  >
                    <p className="font-mono text-[11px] uppercase tracking-wider text-accent-lime">
                      EDUCATION // {formatRecordPeriod(ed)}
                    </p>
                    <h3 className="mt-3 font-display text-xl font-semibold text-text-primary">
                      {ed.degree}
                    </h3>
                    <p className="mt-1 font-mono text-xs text-text-secondary">
                      {ed.institution}
                      {ed.location ? ` — ${ed.location}` : ""}
                    </p>
                    {ed.summary ? (
                      <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                        {ed.summary}
                      </p>
                    ) : null}
                  </article>
                ))}

                <div className="border border-border-subtle bg-bg-secondary p-6">
                  <p className="font-mono text-xs uppercase tracking-wider text-text-secondary">
                    Full Timeline &amp; Credentials
                  </p>
                  <p className="mt-2 text-sm text-text-secondary">
                    Explore complete internship details, leadership highlights, and certifications.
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
      ) : null}

      {/* 6. Recent Technical Articles */}
      {sections.show_recent_articles ? (
        <EditorialContainer as="section" className="pb-20">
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