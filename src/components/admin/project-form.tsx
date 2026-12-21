"use client";

import { Eye, Plus, Save, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { MediaPicker } from "@/components/admin/media-picker";
import { TiptapEditor } from "@/components/admin/tiptap-editor";
import { Button, buttonVariants } from "@/components/ui/button";
import { createProjectAction, updateProjectAction } from "@/features/projects/actions";
import { slugify } from "@/lib/validations";
import type { ContentStatus, Json, ProjectStage } from "@/types/database";
import type {
  MediaAsset,
  ProjectCategory,
  ProjectWithRelations,
  Technology,
} from "@/types/domain";
import { cn } from "@/lib/utils";

interface ProjectFormProps {
  project?: ProjectWithRelations | null;
  categories: ProjectCategory[];
  technologies: Technology[];
  mediaAssets: MediaAsset[];
}

interface GalleryDraftItem {
  mediaAssetId: string;
  caption: string;
  asset: MediaAsset;
}

const inputCls =
  "w-full border border-border-subtle bg-bg-primary px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-secondary/50 focus:border-accent-lime focus:outline-none";

const labelCls = "block font-mono text-[11px] uppercase tracking-wider text-text-secondary mb-1.5";

export function ProjectForm({
  project,
  categories,
  technologies,
  mediaAssets,
}: ProjectFormProps) {
  const router = useRouter();
  const isEditing = Boolean(project);

  const [title, setTitle] = useState(project?.title ?? "");
  const [slug, setSlug] = useState(project?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(project));
  const [shortDescription, setShortDescription] = useState(project?.short_description ?? "");
  const [overviewJson, setOverviewJson] = useState<Json | null>(project?.overview_json ?? null);
  const [problemStatement, setProblemStatement] = useState(project?.problem_statement ?? "");
  const [solutionSummary, setSolutionSummary] = useState(project?.solution_summary ?? "");
  const [architectureNotes, setArchitectureNotes] = useState(project?.architecture_notes ?? "");
  const [featuresText, setFeaturesText] = useState((project?.features ?? []).join("\n"));
  const [challenges, setChallenges] = useState(project?.challenges ?? "");
  const [lessonsLearned, setLessonsLearned] = useState(project?.lessons_learned ?? "");
  const [categoryId, setCategoryId] = useState<string>(project?.category_id ?? "");
  const [coverImageId, setCoverImageId] = useState<string | null>(project?.cover_image_id ?? null);
  const [ogImageId, setOgImageId] = useState<string | null>(project?.og_image_id ?? null);
  const [githubUrl, setGithubUrl] = useState(project?.github_url ?? "");
  const [liveUrl, setLiveUrl] = useState(project?.live_url ?? "");
  const [projectStage, setProjectStage] = useState<ProjectStage>(
    project?.project_stage ?? "completed"
  );
  const [status, setStatus] = useState<ContentStatus>(project?.status ?? "draft");
  const [isFeatured, setIsFeatured] = useState(project?.is_featured ?? false);
  const [sortOrder, setSortOrder] = useState<number>(project?.sort_order ?? 0);
  const [seoTitle, setSeoTitle] = useState(project?.seo_title ?? "");
  const [seoDescription, setSeoDescription] = useState(project?.seo_description ?? "");
  const [selectedTechIds, setSelectedTechIds] = useState<string[]>(
    project?.technologies.map((t) => t.id) ?? []
  );
  const [gallery, setGallery] = useState<GalleryDraftItem[]>(
    project?.gallery.map((g) => ({
      mediaAssetId: g.media.id,
      caption: g.caption ?? "",
      asset: g.media,
    })) ?? []
  );
  const [saving, setSaving] = useState(false);

  function toggleTech(techId: string) {
    setSelectedTechIds((prev) =>
      prev.includes(techId) ? prev.filter((id) => id !== techId) : [...prev, techId]
    );
  }

  function handleAddGalleryAsset(asset: MediaAsset | null) {
    if (!asset) return;
    if (gallery.some((g) => g.mediaAssetId === asset.id)) {
      toast.error("Image is already in the gallery.");
      return;
    }
    setGallery((prev) => [
      ...prev,
      { mediaAssetId: asset.id, caption: asset.alt_text || "", asset },
    ]);
  }

  async function handleSubmit(event: React.FormEvent, overrideStatus?: ContentStatus) {
    event.preventDefault();
    setSaving(true);

    const nextStatus = overrideStatus ?? status;
    const features = featuresText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const payload = {
      title,
      slug,
      shortDescription,
      overviewJson,
      problemStatement,
      solutionSummary,
      architectureNotes,
      features,
      challenges,
      lessonsLearned,
      categoryId,
      coverImageId: coverImageId ?? "",
      ogImageId: ogImageId ?? "",
      githubUrl,
      liveUrl,
      projectStage,
      status: nextStatus,
      isFeatured,
      sortOrder,
      seoTitle,
      seoDescription,
      technologyIds: selectedTechIds,
      gallery: gallery.map((item) => ({
        mediaAssetId: item.mediaAssetId,
        caption: item.caption,
      })),
    };

    const result =
      isEditing && project
        ? await updateProjectAction(project.id, payload)
        : await createProjectAction(payload);

    setSaving(false);

    if (!result.ok) {
      toast.error(result.error ?? "Failed to save project.");
      return;
    }

    setStatus(nextStatus);
    toast.success(result.message ?? "Saved.");

    if (!isEditing && result.id) {
      router.push(`/admin/projects/${result.id}/edit`);
    } else {
      router.refresh();
    }
  }

  return (
    <form onSubmit={(e) => handleSubmit(e)} className="space-y-8">
      {/* Sticky Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-border-subtle bg-bg-secondary p-4">
        <div className="flex items-center gap-3 font-mono text-xs">
          <span className="uppercase text-text-secondary">Status:</span>
          <span className="border border-accent-lime/50 bg-accent-lime/10 px-2 py-0.5 uppercase text-accent-lime">
            {status}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {project ? (
            <Link
              href={`/projects/${slug || project.slug}${status !== "published" ? "?preview=true" : ""}`}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Preview</span>
            </Link>
          ) : null}

          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={saving}
            onClick={(e) => handleSubmit(e, "draft")}
          >
            Save Draft
          </Button>

          <Button type="submit" size="sm" disabled={saving}>
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{saving ? "Saving..." : isEditing ? "Save Changes" : "Create Project"}</span>
          </Button>

          {status !== "published" ? (
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={saving}
              onClick={(e) => handleSubmit(e, "published")}
            >
              Publish Now
            </Button>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
        {/* Main Column */}
        <div className="space-y-6 xl:col-span-8">
          <section className="space-y-4 border border-border-subtle bg-bg-secondary p-6">
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
              Core Information
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="prj-title" className={labelCls}>
                  Project Title *
                </label>
                <input
                  id="prj-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    setTitle(nextTitle);
                    if (!slugTouched) setSlug(slugify(nextTitle));
                  }}
                  className={inputCls}
                />
              </div>

              <div>
                <label htmlFor="prj-slug" className={labelCls}>
                  URL Slug *
                </label>
                <input
                  id="prj-slug"
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(slugify(e.target.value));
                  }}
                  className={`${inputCls} font-mono text-xs`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="prj-short" className={labelCls}>
                Short Description *
              </label>
              <textarea
                id="prj-short"
                required
                rows={3}
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>Full Engineering Breakdown (Rich Text + Code)</label>
              <TiptapEditor
                initialContent={overviewJson}
                onChange={setOverviewJson}
                mediaAssets={mediaAssets}
              />
            </div>
          </section>

          <section className="space-y-4 border border-border-subtle bg-bg-secondary p-6">
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
              Case Study Details
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="prj-problem" className={labelCls}>
                  Problem Statement
                </label>
                <textarea
                  id="prj-problem"
                  rows={4}
                  value={problemStatement}
                  onChange={(e) => setProblemStatement(e.target.value)}
                  className={inputCls}
                />
              </div>

              <div>
                <label htmlFor="prj-solution" className={labelCls}>
                  Proposed Solution
                </label>
                <textarea
                  id="prj-solution"
                  rows={4}
                  value={solutionSummary}
                  onChange={(e) => setSolutionSummary(e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label htmlFor="prj-features" className={labelCls}>
                Core Features (One per line)
              </label>
              <textarea
                id="prj-features"
                rows={5}
                value={featuresText}
                onChange={(e) => setFeaturesText(e.target.value)}
                placeholder="Role-based access control&#10;ACID database transactions&#10;Printable PDF reports"
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="prj-arch" className={labelCls}>
                Technical Architecture &amp; Database Design
              </label>
              <textarea
                id="prj-arch"
                rows={4}
                value={architectureNotes}
                onChange={(e) => setArchitectureNotes(e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="prj-challenges" className={labelCls}>
                  Technical Challenges
                </label>
                <textarea
                  id="prj-challenges"
                  rows={4}
                  value={challenges}
                  onChange={(e) => setChallenges(e.target.value)}
                  className={inputCls}
                />
              </div>

              <div>
                <label htmlFor="prj-lessons" className={labelCls}>
                  Lessons Learned
                </label>
                <textarea
                  id="prj-lessons"
                  rows={4}
                  value={lessonsLearned}
                  onChange={(e) => setLessonsLearned(e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>
          </section>

          {/* Screenshot Gallery */}
          <section className="space-y-4 border border-border-subtle bg-bg-secondary p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
                Project Gallery Screenshots
              </h2>
              <MediaPicker
                assets={mediaAssets}
                selectedId={null}
                bucket="media"
                label="Add Gallery Image"
                onSelect={handleAddGalleryAsset}
              />
            </div>

            {gallery.length === 0 ? (
              <p className="font-mono text-xs text-text-secondary">
                No gallery images attached yet.
              </p>
            ) : (
              <div className="space-y-3">
                {gallery.map((item, idx) => (
                  <div
                    key={item.mediaAssetId}
                    className="flex flex-col gap-3 border border-border-subtle bg-bg-primary p-3 sm:flex-row sm:items-center"
                  >
                    <div className="relative h-16 w-24 shrink-0 overflow-hidden border border-border-subtle">
                      <Image
                        src={item.asset.public_url}
                        alt={item.caption || item.asset.file_name}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    </div>
                    <input
                      type="text"
                      value={item.caption}
                      onChange={(e) =>
                        setGallery((prev) =>
                          prev.map((g, i) => (i === idx ? { ...g, caption: e.target.value } : g))
                        )
                      }
                      placeholder="Screenshot caption..."
                      className="w-full border border-border-subtle bg-bg-secondary px-3 py-2 text-xs text-text-primary focus:border-accent-lime focus:outline-none"
                    />
                    <Button
                      type="button"
                      variant="danger"
                      size="icon"
                      aria-label="Remove gallery screenshot"
                      onClick={() =>
                        setGallery((prev) => prev.filter((_, i) => i !== idx))
                      }
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Sidebar Column */}
        <aside className="space-y-6 xl:col-span-4">
          <section className="space-y-4 border border-border-subtle bg-bg-secondary p-6">
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
              Publishing &amp; Links
            </h2>

            <div>
              <label htmlFor="prj-status" className={labelCls}>
                Content Status
              </label>
              <select
                id="prj-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ContentStatus)}
                className={inputCls}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div>
              <label htmlFor="prj-stage" className={labelCls}>
                Project Stage
              </label>
              <select
                id="prj-stage"
                value={projectStage}
                onChange={(e) => setProjectStage(e.target.value as ProjectStage)}
                className={inputCls}
              >
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="maintained">Maintained</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div>
              <label htmlFor="prj-category" className={labelCls}>
                Category
              </label>
              <select
                id="prj-category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className={inputCls}
              >
                <option value="">Uncategorized</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="prj-order" className={labelCls}>
                  Sort Order
                </label>
                <input
                  id="prj-order"
                  type="number"
                  min={0}
                  value={sortOrder}
                  onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
                  className={inputCls}
                />
              </div>

              <div className="flex items-end pb-2">
                <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs text-text-primary">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="h-4 w-4 accent-accent-lime"
                  />
                  <span>Featured</span>
                </label>
              </div>
            </div>

            <div>
              <label htmlFor="prj-github" className={labelCls}>
                GitHub URL
              </label>
              <input
                id="prj-github"
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/..."
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="prj-live" className={labelCls}>
                Live Demo URL
              </label>
              <input
                id="prj-live"
                type="url"
                value={liveUrl}
                onChange={(e) => setLiveUrl(e.target.value)}
                placeholder="https://..."
                className={inputCls}
              />
            </div>
          </section>

          <section className="space-y-4 border border-border-subtle bg-bg-secondary p-6">
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
              Cover Image
            </h2>
            <MediaPicker
              assets={mediaAssets}
              selectedId={coverImageId}
              bucket="media"
              label="Select Cover Image"
              onSelect={(asset) => setCoverImageId(asset?.id ?? null)}
            />
          </section>

          <section className="space-y-3 border border-border-subtle bg-bg-secondary p-6">
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
              Technologies ({selectedTechIds.length})
            </h2>
            <div className="flex max-h-56 flex-wrap gap-2 overflow-y-auto pt-1">
              {technologies.map((tech) => {
                const active = selectedTechIds.includes(tech.id);
                return (
                  <button
                    key={tech.id}
                    type="button"
                    onClick={() => toggleTech(tech.id)}
                    className={cn(
                      "inline-flex items-center gap-1 border px-2.5 py-1 font-mono text-[11px] transition-colors",
                      active
                        ? "border-accent-lime bg-accent-lime font-semibold text-bg-primary"
                        : "border-border-subtle bg-bg-primary text-text-secondary hover:text-text-primary"
                    )}
                  >
                    {!active ? <Plus className="h-3 w-3" aria-hidden="true" /> : null}
                    <span>{tech.name}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="space-y-4 border border-border-subtle bg-bg-secondary p-6">
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
              SEO &amp; Social Metadata
            </h2>

            <div>
              <label htmlFor="prj-seo-title" className={labelCls}>
                SEO Title Override
              </label>
              <input
                id="prj-seo-title"
                type="text"
                maxLength={120}
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="prj-seo-desc" className={labelCls}>
                SEO Description Override
              </label>
              <textarea
                id="prj-seo-desc"
                rows={3}
                maxLength={260}
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>Social Preview Image (OG)</label>
              <MediaPicker
                assets={mediaAssets}
                selectedId={ogImageId}
                bucket="media"
                label="Select OG Image"
                onSelect={(asset) => setOgImageId(asset?.id ?? null)}
              />
            </div>
          </section>
        </aside>
      </div>
    </form>
  );
}