import Link from "next/link";
import { ProjectForm } from "@/components/admin/project-form";
import { getAdminMediaAssets } from "@/features/media/queries";
import { getAllTechnologies, getProjectCategories } from "@/features/projects/queries";

export const metadata = {
  title: "New Project",
};

export default async function AdminNewProjectPage() {
  const [categories, technologies, mediaAssets] = await Promise.all([
    getProjectCategories(),
    getAllTechnologies(),
    getAdminMediaAssets("media"),
  ]);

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
          Create Project Case Study
        </h1>
      </div>

      <ProjectForm
        categories={categories}
        technologies={technologies}
        mediaAssets={mediaAssets}
      />
    </div>
  );
}