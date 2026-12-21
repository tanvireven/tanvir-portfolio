"use client";

import {
  ArrowDown,
  ArrowUp,
  Eye,
  Pencil,
  Plus,
  Star,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  createProjectCategoryAction,
  createTechnologyAction,
  deleteProjectAction,
  deleteProjectCategoryAction,
  deleteTechnologyAction,
  reorderProjectsAction,
  toggleProjectFeaturedAction,
  updateProjectStatusAction,
} from "@/features/projects/actions";
import { slugify } from "@/lib/validations";
import type { ContentStatus } from "@/types/database";
import type { ProjectCategory, ProjectWithRelations, Technology } from "@/types/domain";
import { cn } from "@/lib/utils";

interface ProjectsManagerClientProps {
  initialProjects: ProjectWithRelations[];
  initialCategories: ProjectCategory[];
  initialTechnologies: Technology[];
}

export function ProjectsManagerClient({
  initialProjects,
  initialCategories,
  initialTechnologies,
}: ProjectsManagerClientProps) {
  const router = useRouter();
  const [projects, setProjects] = useState(initialProjects);
  const [categories, setCategories] = useState(initialCategories);
  const [technologies, setTechnologies] = useState(initialTechnologies);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [newCatName, setNewCatName] = useState("");
  const [newTechName, setNewTechName] = useState("");
  const [newTechCat, setNewTechCat] = useState("");

  async function handleStatusChange(id: string, status: ContentStatus) {
    setBusyId(id);
    const res = await updateProjectStatusAction(id, status);
    setBusyId(null);
    if (!res.ok) {
      toast.error(res.error ?? "Status update failed.");
      return;
    }
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
    toast.success(res.message ?? "Updated.");
  }

  async function handleToggleFeatured(project: ProjectWithRelations) {
    const next = !project.is_featured;
    setBusyId(project.id);
    const res = await toggleProjectFeaturedAction(project.id, next);
    setBusyId(null);
    if (!res.ok) {
      toast.error(res.error ?? "Update failed.");
      return;
    }
    setProjects((prev) =>
      prev.map((p) => (p.id === project.id ? { ...p, is_featured: next } : p))
    );
    toast.success(res.message ?? "Updated.");
  }

  async function handleMove(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= projects.length) return;
    const reordered = [...projects];
    const currentItem = reordered[index];
    const swapItem = reordered[target];
    if (!currentItem || !swapItem) return;

    reordered[index] = swapItem;
    reordered[target] = currentItem;
    setProjects(reordered);

    const res = await reorderProjectsAction(reordered.map((p) => p.id));
    if (!res.ok) {
      toast.error(res.error ?? "Failed to reorder.");
      setProjects(projects);
      return;
    }
    toast.success("Display order saved.");
  }

  async function handleDelete(project: ProjectWithRelations) {
    if (!window.confirm(`Delete project "${project.title}"? This cannot be undone.`)) return;
    setBusyId(project.id);
    const res = await deleteProjectAction(project.id);
    setBusyId(null);
    if (!res.ok) {
      toast.error(res.error ?? "Delete failed.");
      return;
    }
    setProjects((prev) => prev.filter((p) => p.id !== project.id));
    toast.success("Project deleted.");
  }

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    const name = newCatName.trim();
    if (!name) return;
    const slug = slugify(name);
    const res = await createProjectCategoryAction({ name, slug });
    if (!res.ok || !res.id) {
      toast.error(res.error ?? "Failed to add category.");
      return;
    }
    setCategories((prev) => [
      ...prev,
      {
        id: res.id as string,
        name,
        slug,
        description: null,
        sort_order: prev.length,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ]);
    setNewCatName("");
    toast.success("Category added.");
    router.refresh();
  }

  async function handleDeleteCategory(id: string, name: string) {
    if (!window.confirm(`Delete category "${name}"? Projects remain intact.`)) return;
    const res = await deleteProjectCategoryAction(id);
    if (!res.ok) {
      toast.error(res.error ?? "Could not delete category.");
      return;
    }
    setCategories((prev) => prev.filter((c) => c.id !== id));
    toast.success("Category removed.");
  }

  async function handleAddTechnology(e: React.FormEvent) {
    e.preventDefault();
    const name = newTechName.trim();
    if (!name) return;
    const slug = slugify(name);
    const res = await createTechnologyAction({
      name,
      slug,
      category: newTechCat.trim() || undefined,
    });
    if (!res.ok || !res.id) {
      toast.error(res.error ?? "Failed to add technology.");
      return;
    }
    setTechnologies((prev) =>
      [
        ...prev,
        {
          id: res.id as string,
          name,
          slug,
          category: newTechCat.trim() || null,
          icon_name: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ].sort((a, b) => a.name.localeCompare(b.name))
    );
    setNewTechName("");
    setNewTechCat("");
    toast.success("Technology added.");
    router.refresh();
  }

  async function handleDeleteTechnology(id: string, name: string) {
    if (!window.confirm(`Remove technology "${name}"?`)) return;
    const res = await deleteTechnologyAction(id);
    if (!res.ok) {
      toast.error(res.error ?? "Could not delete technology.");
      return;
    }
    setTechnologies((prev) => prev.filter((t) => t.id !== id));
    toast.success("Technology removed.");
  }

  return (
    <div className="space-y-10">
      {/* Projects Table */}
      <div className="overflow-x-auto border border-border-subtle bg-bg-secondary">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-border-subtle bg-bg-primary font-mono text-[11px] uppercase tracking-wider text-text-secondary">
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Project</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Featured</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {projects.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center font-mono text-text-secondary">
                  No projects yet. Click &ldquo;New Project&rdquo; to create your first case study.
                </td>
              </tr>
            ) : (
              projects.map((project, idx) => (
                <tr key={project.id} className="hover:bg-surface-elevated/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMove(idx, -1)}
                        aria-label={`Move ${project.title} up`}
                        className="border border-border-subtle p-1 text-text-secondary hover:border-accent-lime hover:text-accent-lime disabled:opacity-30"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === projects.length - 1}
                        onClick={() => handleMove(idx, 1)}
                        aria-label={`Move ${project.title} down`}
                        className="border border-border-subtle p-1 text-text-secondary hover:border-accent-lime hover:text-accent-lime disabled:opacity-30"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/projects/${project.id}/edit`}
                      className="font-display text-sm font-medium text-text-primary hover:text-accent-lime"
                    >
                      {project.title}
                    </Link>
                    <p className="font-mono text-[11px] text-text-secondary">/{project.slug}</p>
                  </td>

                  <td className="px-4 py-3 font-mono text-text-secondary">
                    {project.category?.name ?? "—"}
                  </td>

                  <td className="px-4 py-3">
                    <select
                      aria-label={`Status for ${project.title}`}
                      disabled={busyId === project.id}
                      value={project.status}
                      onChange={(e) =>
                        handleStatusChange(project.id, e.target.value as ContentStatus)
                      }
                      className={cn(
                        "border bg-bg-primary px-2 py-1 font-mono text-[11px] uppercase focus:border-accent-lime focus:outline-none",
                        project.status === "published"
                          ? "border-accent-lime/60 text-accent-lime"
                          : "border-border-subtle text-text-secondary"
                      )}
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                      <option value="archived">Archived</option>
                    </select>
                  </td>

                  <td className="px-4 py-3">
                    <button
                      type="button"
                      disabled={busyId === project.id}
                      onClick={() => handleToggleFeatured(project)}
                      aria-label={
                        project.is_featured
                          ? `Unfeature ${project.title}`
                          : `Feature ${project.title}`
                      }
                      className={cn(
                        "inline-flex items-center gap-1 border px-2 py-1 font-mono text-[11px]",
                        project.is_featured
                          ? "border-accent-lime bg-accent-lime/10 text-accent-lime"
                          : "border-border-subtle text-text-secondary hover:text-text-primary"
                      )}
                    >
                      <Star
                        className={cn("h-3 w-3", project.is_featured && "fill-accent-lime")}
                        aria-hidden="true"
                      />
                      <span>{project.is_featured ? "Yes" : "No"}</span>
                    </button>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/projects/${project.slug}${project.status !== "published" ? "?preview=true" : ""}`}
                        target="_blank"
                        rel="noreferrer"
                        title="Preview project"
                        className={buttonVariants({ variant: "ghost", size: "icon" })}
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </Link>
                      <Link
                        href={`/admin/projects/${project.id}/edit`}
                        title="Edit project"
                        className={buttonVariants({ variant: "secondary", size: "icon" })}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Link>
                      <Button
                        type="button"
                        variant="danger"
                        size="icon"
                        title="Delete project"
                        disabled={busyId === project.id}
                        onClick={() => handleDelete(project)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Taxonomy Management: Project Categories & Technologies */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="border border-border-subtle bg-bg-secondary p-5">
          <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
            Project Categories
          </h2>
          <form onSubmit={handleAddCategory} className="mt-4 flex gap-2">
            <input
              type="text"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="New category name..."
              className="w-full border border-border-subtle bg-bg-primary px-3 py-2 text-xs text-text-primary focus:border-accent-lime focus:outline-none"
            />
            <Button type="submit" size="sm">
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </Button>
          </form>

          <ul className="mt-4 divide-y divide-border-subtle">
            {categories.map((cat) => (
              <li key={cat.id} className="flex items-center justify-between py-2 text-xs">
                <span className="text-text-primary">
                  {cat.name}{" "}
                  <span className="font-mono text-[10px] text-text-secondary">({cat.slug})</span>
                </span>
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(cat.id, cat.name)}
                  className="font-mono text-[11px] text-danger hover:underline"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="border border-border-subtle bg-bg-secondary p-5">
          <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
            Project Technologies
          </h2>
          <form onSubmit={handleAddTechnology} className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-12">
            <input
              type="text"
              value={newTechName}
              onChange={(e) => setNewTechName(e.target.value)}
              placeholder="Technology (e.g. Docker)"
              className="border border-border-subtle bg-bg-primary px-3 py-2 text-xs text-text-primary focus:border-accent-lime focus:outline-none sm:col-span-6"
            />
            <input
              type="text"
              value={newTechCat}
              onChange={(e) => setNewTechCat(e.target.value)}
              placeholder="Domain (optional)"
              className="border border-border-subtle bg-bg-primary px-3 py-2 text-xs text-text-primary focus:border-accent-lime focus:outline-none sm:col-span-4"
            />
            <Button type="submit" size="sm" className="sm:col-span-2">
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </Button>
          </form>

          <div className="mt-4 flex flex-wrap gap-2">
            {technologies.map((tech) => (
              <span
                key={tech.id}
                className="inline-flex items-center gap-1.5 border border-border-subtle bg-bg-primary px-2.5 py-1 font-mono text-[11px] text-text-primary"
              >
                <span>{tech.name}</span>
                <button
                  type="button"
                  aria-label={`Remove ${tech.name}`}
                  onClick={() => handleDeleteTechnology(tech.id, tech.name)}
                  className="text-text-secondary hover:text-danger"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}