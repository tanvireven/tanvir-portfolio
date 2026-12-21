import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectForm } from "@/components/admin/project-form";
import { getAdminMediaAssets } from "@/features/media/queries";
import {
  getAdminProjectById,
  getAllTechnologies,
  getProjectCategories,
} from "@/features/projects/queries";

export const metadata = {
  title: "Edit Project",
};

export default async function AdminEditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [project, categories, technologies, mediaAssets] = await Promise.all([
    getAdminProjectById(id),
    getProjectCategories(),
    getAllTechnologies(),
    getAdminMediaAssets("media"),
  ]);

  if (!project) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-border-subtle pb-5">
        <Link
          href="/admin/projects"
          className="font-mono text-xs text-text-secondary hover:text-accent-lime"
        >
          ← Back to Projects
        </Link>
        <h1 className="mt-2 font-display text-3xl font-semibold text-text-primary">
          Edit: {project.title}
        </h1>
      </div>

      <ProjectForm
        project={project}
        categories={categories}
        technologies={technologies}
        mediaAssets={mediaAssets}
      />
    </div>
  );
}