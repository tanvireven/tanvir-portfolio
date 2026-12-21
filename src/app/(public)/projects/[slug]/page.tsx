import { ArrowLeft, ArrowUpRight, Code2, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TiptapRenderer } from "@/components/blog/tiptap-renderer";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { EditorialContainer } from "@/components/shared/editorial-container";
import { buttonVariants } from "@/components/ui/button";
import { getProjectBySlug, getRelatedProjects } from "@/features/projects/queries";
import { buildBreadcrumbJsonLd } from "@/lib/seo/json-ld";
import { buildPageMetadata } from "@/lib/seo/metadata";

interface ProjectDetailPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}

export async function generateMetadata({
  params,
  searchParams,
}: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { preview } = await searchParams;
  const { project, isPreview } = await getProjectBySlug(slug, preview === "true");

  if (!project) {
    return { title: "Project Not Found" };
  }

  return buildPageMetadata({
    title: project.seo_title || project.title,
    description: project.seo_description || project.short_description,
    path: `/projects/${project.slug}`,
    ogImageUrl: project.og_image?.public_url ?? project.cover_image?.public_url ?? null,
    noIndex: isPreview,
  });
}

export default async function ProjectDetailPage({
  params,
  searchParams,
}: ProjectDetailPageProps) {
  const { slug } = await params;
  const { preview } = await searchParams;
  const { project, isPreview } = await getProjectBySlug(slug, preview === "true");

  if (!project) {
    notFound();
  }

  const related = await getRelatedProjects(project.id, project.category_id, 3);
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Projects", path: "/projects" },
    { name: project.title, path: `/projects/${project.slug}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <EditorialContainer as="article" className="py-14 md:py-20">
        {isPreview ? (
          <div className="mb-6 border border-accent-lime bg-accent-lime/10 px-4 py-3 font-mono text-xs text-accent-lime">
            ADMIN PREVIEW MODE — Status: {project.status.toUpperCase()} (Hidden from public visitors)
          </div>
        ) : null}

        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Projects", href: "/projects" },
            { label: project.title },
          ]}
        />

        {/* Case Study Header */}
        <header className="grid grid-cols-1 gap-8 border-b border-border-subtle pb-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
              {project.category?.name ?? "ENGINEERING CASE STUDY"} ·{" "}
              {project.project_stage.replace("_", " ")}
            </p>
            <h1 className="mt-3 font-display text-4xl font-semibold text-text-primary sm:text-5xl">
              {project.title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-text-secondary sm:text-lg">
              {project.short_description}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              {project.github_url ? (
                <a
                  href={project.github_url}
                  target="_blank"
                  rel="noreferrer"
                  className={buttonVariants({ variant: "primary" })}
                >
                  <Code2 className="h-4 w-4" aria-hidden="true" />
                  <span>Source Repository</span>
                </a>
              ) : null}
              {project.live_url ? (
                <a
                  href={project.live_url}
                  target="_blank"
                  rel="noreferrer"
                  className={buttonVariants({ variant: "secondary" })}
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  <span>Live Demonstration</span>
                </a>
              ) : null}
            </div>
          </div>

          <aside className="border border-border-subtle bg-bg-secondary p-6 font-mono text-xs lg:col-span-4">
            <p className="text-accent-lime">{"// TECH_STACK"}</p>
            {project.technologies.length > 0 ? (
              <ul className="mt-4 flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <li
                    key={tech.id}
                    className="border border-border-subtle bg-bg-primary px-2.5 py-1 text-text-primary"
                  >
                    {tech.name}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-text-secondary">Stack details editable in CMS.</p>
            )}
          </aside>
        </header>

        {/* Cover Image */}
        {project.cover_image?.public_url ? (
          <div className="relative mt-10 aspect-[16/9] w-full overflow-hidden border border-border-subtle bg-bg-secondary">
            <Image
              src={project.cover_image.public_url}
              alt={project.cover_image.alt_text || project.title}
              fill
              priority
              sizes="(max-width: 1280px) 100vw, 1200px"
              className="object-cover"
            />
          </div>
        ) : null}

        {/* Structured Engineering Sections */}
        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-8">
            {project.problem_statement ? (
              <section>
                <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
                  01 // Problem Statement
                </h2>
                <p className="mt-3 text-base leading-relaxed text-text-secondary">
                  {project.problem_statement}
                </p>
              </section>
            ) : null}

            {project.solution_summary ? (
              <section>
                <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
                  02 // Proposed Solution
                </h2>
                <p className="mt-3 text-base leading-relaxed text-text-secondary">
                  {project.solution_summary}
                </p>
              </section>
            ) : null}

            {project.overview_json ? (
              <section>
                <h2 className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
                  03 // Engineering Breakdown
                </h2>
                <TiptapRenderer document={project.overview_json} />
              </section>
            ) : null}

            {project.architecture_notes ? (
              <section className="border border-border-subtle bg-bg-secondary p-6">
                <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
                  Architecture &amp; Database Decisions
                </h2>
                <p className="mt-3 leading-relaxed whitespace-pre-line text-text-secondary">
                  {project.architecture_notes}
                </p>
              </section>
            ) : null}

            {project.challenges ? (
              <section>
                <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
                  Technical Challenges
                </h2>
                <p className="mt-3 leading-relaxed whitespace-pre-line text-text-secondary">
                  {project.challenges}
                </p>
              </section>
            ) : null}

            {project.lessons_learned ? (
              <section>
                <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
                  Lessons Learned
                </h2>
                <p className="mt-3 leading-relaxed whitespace-pre-line text-text-secondary">
                  {project.lessons_learned}
                </p>
              </section>
            ) : null}
          </div>

          <aside className="space-y-6 lg:col-span-4">
            {project.features.length > 0 ? (
              <div className="border border-border-subtle bg-bg-secondary p-6">
                <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
                  Core Features
                </h2>
                <ul className="mt-4 space-y-3 text-sm text-text-primary">
                  {project.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <span
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-accent-lime"
                        aria-hidden="true"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </aside>
        </div>

        {/* Screenshot Gallery */}
        {project.gallery.length > 0 ? (
          <section className="mt-14 border-t border-border-subtle pt-12">
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
              System Gallery
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              {project.gallery.map((item) => (
                <figure key={item.id} className="border border-border-subtle bg-bg-secondary">
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    <Image
                      src={item.media.public_url}
                      alt={item.caption || item.media.alt_text || project.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                  {item.caption ? (
                    <figcaption className="border-t border-border-subtle px-4 py-2.5 font-mono text-xs text-text-secondary">
                      {item.caption}
                    </figcaption>
                  ) : null}
                </figure>
              ))}
            </div>
          </section>
        ) : null}

        {/* Related Projects */}
        {related.length > 0 ? (
          <section className="mt-16 border-t border-border-subtle pt-12">
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
              Related Projects
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.id}
                  href={`/projects/${item.slug}`}
                  className="group border border-border-subtle bg-bg-secondary p-5 transition-colors hover:border-accent-lime"
                >
                  <p className="font-mono text-[11px] uppercase text-text-secondary">
                    {item.category?.name ?? "Project"}
                  </p>
                  <h3 className="mt-2 font-display text-lg font-semibold text-text-primary group-hover:text-accent-lime">
                    {item.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-xs text-text-secondary">
                    {item.short_description}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 font-mono text-xs text-accent-lime">
                    <span>Inspect</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <div className="mt-12 border-t border-border-subtle pt-8">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 font-mono text-xs text-text-secondary hover:text-accent-lime"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to all projects</span>
          </Link>
        </div>
      </EditorialContainer>
    </>
  );
}