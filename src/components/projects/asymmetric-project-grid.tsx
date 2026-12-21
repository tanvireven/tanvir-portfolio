"use client";

import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import {
  ProjectCard,
  type ProjectCardVariant,
} from "@/components/projects/project-card-variants";
import { Button } from "@/components/ui/button";
import type { ProjectCategory, ProjectWithRelations, Technology } from "@/types/domain";
import { cn } from "@/lib/utils";

interface AsymmetricProjectGridProps {
  projects: ProjectWithRelations[];
  categories: ProjectCategory[];
  technologies: Technology[];
}

type SortOption = "featured" | "newest" | "title";

const PAGE_SIZE = 6;

function resolveCardVariant(index: number, isFeatured: boolean): ProjectCardVariant {
  if (index === 0 && isFeatured) return "featured-wide";
  const slot = index % 4;
  if (slot === 1 || slot === 0) return "editorial-split";
  return "compact-mono";
}

export function AsymmetricProjectGrid({
  projects,
  categories,
  technologies,
}: AsymmetricProjectGridProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedTech, setSelectedTech] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  // Only show filter options that actually appear in published projects.
  const activeCategories = useMemo(() => {
    const used = new Set(projects.map((p) => p.category?.slug).filter(Boolean));
    return categories.filter((c) => used.has(c.slug));
  }, [categories, projects]);

  const activeTechnologies = useMemo(() => {
    const used = new Set(projects.flatMap((p) => p.technologies.map((t) => t.slug)));
    return technologies.filter((t) => used.has(t.slug));
  }, [technologies, projects]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = projects.filter((project) => {
      if (selectedCategory !== "all" && project.category?.slug !== selectedCategory) {
        return false;
      }
      if (
        selectedTech !== "all" &&
        !project.technologies.some((t) => t.slug === selectedTech)
      ) {
        return false;
      }
      if (q) {
        const haystack = [
          project.title,
          project.short_description,
          project.category?.name ?? "",
          ...project.technologies.map((t) => t.name),
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === "title") {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === "newest") {
      sorted.sort(
        (a, b) =>
          new Date(b.published_at ?? b.created_at).getTime() -
          new Date(a.published_at ?? a.created_at).getTime()
      );
    }
    return sorted;
  }, [projects, selectedCategory, selectedTech, searchQuery, sortBy]);

  const visibleProjects = filtered.slice(0, visibleCount);
  const hasFilters =
    selectedCategory !== "all" || selectedTech !== "all" || searchQuery.trim().length > 0;

  return (
    <div className="space-y-8">
      {/* Controls Bar */}
      <div className="space-y-4 border border-border-subtle bg-bg-secondary p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <label htmlFor="project-search" className="sr-only">
              Search projects
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-text-secondary"
              aria-hidden="true"
            />
            <input
              id="project-search"
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search by project, problem, or technology..."
              className="w-full border border-border-subtle bg-bg-primary py-2.5 pr-4 pl-10 text-sm text-text-primary placeholder:text-text-secondary/60 focus:border-accent-lime focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="tech-filter" className="sr-only">
              Filter by technology
            </label>
            <select
              id="tech-filter"
              value={selectedTech}
              onChange={(e) => {
                setSelectedTech(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              className="w-full border border-border-subtle bg-bg-primary px-3 py-2.5 font-mono text-xs text-text-primary focus:border-accent-lime focus:outline-none"
            >
              <option value="all">All Technologies</option>
              {activeTechnologies.map((tech) => (
                <option key={tech.id} value={tech.slug}>
                  {tech.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="project-sort" className="sr-only">
              Sort projects
            </label>
            <select
              id="project-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full border border-border-subtle bg-bg-primary px-3 py-2.5 font-mono text-xs text-text-primary focus:border-accent-lime focus:outline-none"
            >
              <option value="featured">Sort: Featured First</option>
              <option value="newest">Sort: Most Recent</option>
              <option value="title">Sort: A → Z</option>
            </select>
          </div>
        </div>

        {/* Category Filter Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setVisibleCount(PAGE_SIZE);
              }}
              className={cn(
                "border px-3 py-1 font-mono text-[11px] uppercase tracking-wider transition-colors",
                selectedCategory === "all"
                  ? "border-accent-lime bg-accent-lime text-bg-primary font-semibold"
                  : "border-border-subtle bg-bg-primary text-text-secondary hover:border-text-secondary"
              )}
            >
              All ({projects.length})
            </button>

            {activeCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.slug);
                  setVisibleCount(PAGE_SIZE);
                }}
                className={cn(
                  "border px-3 py-1 font-mono text-[11px] uppercase tracking-wider transition-colors",
                  selectedCategory === cat.slug
                    ? "border-accent-lime bg-accent-lime text-bg-primary font-semibold"
                    : "border-border-subtle bg-bg-primary text-text-secondary hover:border-text-secondary"
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {hasFilters ? (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setSelectedTech("all");
                setSearchQuery("");
                setVisibleCount(PAGE_SIZE);
              }}
              className="inline-flex items-center gap-1 font-mono text-xs text-accent-lime hover:underline"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset filters</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Results Grid */}
      {visibleProjects.length === 0 ? (
        <div className="border border-border-subtle bg-bg-secondary p-12 text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-accent-lime">
            NO_MATCHES
          </p>
          <p className="mt-2 text-sm text-text-secondary">
            No published projects match your current filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {visibleProjects.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={index}
              variant={resolveCardVariant(index, project.is_featured)}
            />
          ))}
        </div>
      )}

      {visibleCount < filtered.length ? (
        <div className="flex justify-center pt-4">
          <Button
            variant="secondary"
            size="lg"
            onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
          >
            Load More Projects ({filtered.length - visibleCount} remaining)
          </Button>
        </div>
      ) : null}
    </div>
  );
}