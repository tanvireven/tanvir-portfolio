import { ArrowUpRight, Code2, ExternalLink } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ProjectWithRelations } from "@/types/domain";
import { cn } from "@/lib/utils";

export type ProjectCardVariant = "featured-wide" | "alternating";

interface ProjectCardProps {
  project: ProjectWithRelations;
  index: number;
  variant?: ProjectCardVariant;
}

const STAGE_LABEL: Record<ProjectWithRelations["project_stage"], string> = {
  in_progress: "IN PROGRESS",
  completed: "COMPLETED",
  maintained: "MAINTAINED",
  archived: "ARCHIVED",
};

function ProjectVisual({
  project,
  index,
  className,
}: {
  project: ProjectWithRelations;
  index: number;
  className?: string;
}) {
  if (project.cover_image?.public_url) {
    return (
      <div className={cn("relative overflow-hidden bg-bg-primary", className)}>
        <Image
          src={project.cover_image.public_url}
          alt={project.cover_image.alt_text || project.title}
          fill
          sizes="(max-width: 1024px) 100vw, 45vw"
          className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative flex flex-col justify-between overflow-hidden bg-bg-primary p-5 font-mono text-xs transition-colors duration-300 group-hover:bg-[#121519]",
        className
      )}
      style={{
        backgroundImage:
          "linear-gradient(to right, rgba(48,50,57,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(48,50,57,0.35) 1px, transparent 1px)",
        backgroundSize: "24px 24px",
      }}
    >
      <div className="flex items-center justify-between text-[11px] text-text-secondary">
        <span>PRJ // {String(index + 1).padStart(2, "0")}</span>
        <span className="text-accent-lime">{STAGE_LABEL[project.project_stage]}</span>
      </div>
      <div className="mt-8 border-t border-border-subtle pt-3 text-[11px] text-text-secondary">
        <p className="truncate text-text-primary transition-transform duration-300 group-hover:translate-x-1">
          {project.slug}
        </p>
        <p className="mt-1 truncate text-accent-muted">
          {project.technologies.map((t) => t.name).join(" · ") || "Engineering System"}
        </p>
      </div>
    </div>
  );
}

export function ProjectCard({ project, index }: ProjectCardProps) {
  const num = String(index + 1).padStart(2, "0");
  const imageOnRight = index % 2 === 1;

  return (
    <article
      data-cursor="INSPECT"
      className="group grid grid-cols-1 border border-border-subtle bg-bg-secondary transition-all duration-300 hover:-translate-y-0.5 hover:border-accent-lime lg:col-span-12 lg:grid-cols-12"
    >
      <ProjectVisual
        project={project}
        index={index}
        className={cn(
          "aspect-[16/10] w-full border-b border-border-subtle lg:col-span-5 lg:aspect-auto lg:min-h-[320px] lg:border-b-0",
          imageOnRight ? "lg:order-2 lg:border-l" : "lg:order-1 lg:border-r"
        )}
      />

      <div
        className={cn(
          "flex flex-col justify-between p-6 sm:p-8 lg:col-span-7",
          imageOnRight ? "lg:order-1" : "lg:order-2"
        )}
      >
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider">
            <span className="text-accent-lime">
              [{num}] // {project.category?.name ?? "Engineering"}
            </span>
            <span className="border border-border-subtle bg-bg-primary px-2 py-0.5 text-text-secondary">
              {STAGE_LABEL[project.project_stage]}
            </span>
          </div>

          <h3 className="mt-4 font-display text-2xl font-semibold text-text-primary transition-colors group-hover:text-accent-lime sm:text-3xl">
            <Link href={`/projects/${project.slug}`}>{project.title}</Link>
          </h3>

          <p className="mt-3 text-sm leading-relaxed text-text-secondary sm:text-base">
            {project.short_description}
          </p>

          {project.technologies.length > 0 ? (
            <ul className="mt-5 flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <li
                  key={tech.id}
                  className="border border-border-subtle bg-bg-primary px-2.5 py-1 font-mono text-[11px] text-text-secondary transition-colors group-hover:border-border-subtle/80"
                >
                  {tech.name}
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-4 font-mono text-xs">
          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1.5 text-accent-lime hover:underline"
          >
            <span>Inspect Case Study</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </Link>

          <div className="flex items-center gap-4 text-text-secondary">
            {project.github_url ? (
              <a
                href={project.github_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 hover:text-text-primary"
              >
                <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>GitHub</span>
              </a>
            ) : null}
            {project.live_url ? (
              <a
                href={project.live_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 hover:text-accent-lime"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Live Demo</span>
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}