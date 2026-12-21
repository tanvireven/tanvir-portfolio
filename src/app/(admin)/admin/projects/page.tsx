import { FolderPlus } from "lucide-react";
import Link from "next/link";
import { ProjectsManagerClient } from "@/components/admin/projects-manager-client";
import { buttonVariants } from "@/components/ui/button";
import {
  getAdminProjects,
  getAllTechnologies,
  getProjectCategories,
} from "@/features/projects/queries";

export const metadata = {
  title: "Manage Projects",
};

export default async function AdminProjectsPage() {
  const [projects, categories, technologies] = await Promise.all([
    getAdminProjects(),
    getProjectCategories(),
    getAllTechnologies(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border-subtle pb-5">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
            {"// PROJECTS_CMS"}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-text-primary">
            Projects
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Manage engineering case studies, display order, categories, and technology tags.
          </p>
        </div>

        <Link href="/admin/projects/new" className={buttonVariants({ variant: "primary" })}>
          <FolderPlus className="h-4 w-4" aria-hidden="true" />
          <span>New Project</span>
        </Link>
      </div>

      <ProjectsManagerClient
        initialProjects={projects}
        initialCategories={categories}
        initialTechnologies={technologies}
      />
    </div>
  );
}