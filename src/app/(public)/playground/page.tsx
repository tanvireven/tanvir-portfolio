import { Cpu, Terminal } from "lucide-react";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { EditorialContainer } from "@/components/shared/editorial-container";
import { SectionHeader } from "@/components/shared/section-header";
import { InteractiveTerminal } from "@/components/terminal/interactive-terminal";
import { siteConfig } from "@/config/site";
import { getPublicEducation, getPublicExperiences } from "@/features/experience/queries";
import { getPublishedPosts } from "@/features/posts/queries";
import { getPublishedProjects } from "@/features/projects/queries";
import { getPublicSiteProfile } from "@/features/settings/queries";
import { getSkillGroupsWithSkills } from "@/features/skills/queries";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { formatRecordPeriod, type TerminalPortfolioData } from "@/types/domain";

export const metadata = buildPageMetadata({
  title: "Playground",
  description:
    "Interactive developer shell backed by live portfolio records and an experimental bay for engineering demos.",
  path: "/playground",
});

export default async function PlaygroundPage() {
  const [profile, projects, skillGroups, experiences, education, posts] = await Promise.all([
    getPublicSiteProfile(),
    getPublishedProjects(),
    getSkillGroupsWithSkills(),
    getPublicExperiences(),
    getPublicEducation(),
    getPublishedPosts(10),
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
    projects: projects.map((p) => ({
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
    posts: posts.map((post) => ({
      title: post.title,
      slug: post.slug,
      readingTimeMinutes: post.reading_time_minutes,
      publishedAt: post.published_at,
    })),
  };

  return (
    <EditorialContainer as="section" className="py-14 md:py-20">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Playground" }]} />

      <SectionHeader
        index="05"
        label="DEVELOPER_PLAYGROUND"
        title="Interactive Shell & Lab"
        description="Explore live PostgreSQL-backed portfolio records using keyboard commands, history navigation (↑ / ↓), and quick triggers."
        className="mb-10"
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <InteractiveTerminal data={terminalData} />
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <div className="border border-border-subtle bg-bg-secondary p-6 font-mono text-xs">
            <p className="flex items-center gap-2 text-accent-lime">
              <Terminal className="h-4 w-4" aria-hidden="true" />
              <span>COMMAND_REFERENCE</span>
            </p>
            <ul className="mt-4 space-y-2 text-text-secondary">
              <li>
                <span className="text-text-primary">help</span> — list all commands
              </li>
              <li>
                <span className="text-text-primary">about</span> — profile summary
              </li>
              <li>
                <span className="text-text-primary">projects</span> — published builds
              </li>
              <li>
                <span className="text-text-primary">skills</span> — stack &amp; tiers
              </li>
              <li>
                <span className="text-text-primary">experience</span> — career timeline
              </li>
              <li>
                <span className="text-text-primary">education</span> — academic degree
              </li>
              <li>
                <span className="text-text-primary">blog</span> — recent articles
              </li>
              <li>
                <span className="text-text-primary">resume</span> — open CV PDF
              </li>
              <li>
                <span className="text-text-primary">clear</span> — clear output buffer
              </li>
            </ul>
          </div>

          <div className="border border-border-subtle bg-surface-elevated p-6">
            <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-accent-lime">
              <Cpu className="h-4 w-4" aria-hidden="true" />
              <span>Experiments Bay</span>
            </p>
            <p className="mt-3 text-sm leading-relaxed text-text-secondary">
              Dedicated sandbox space reserved for upcoming interactive engineering demos—such as
              SQL transaction locking visualizers, subnet calculators, and ESP32 telemetry
              simulators.
            </p>
          </div>
        </aside>
      </div>
    </EditorialContainer>
  );
}