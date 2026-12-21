"use client";

import { Pencil, Plus, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  createExperienceAction,
  deleteExperienceAction,
  updateExperienceAction,
} from "@/features/experience/actions";
import type { ExperienceType } from "@/types/database";
import { type ExperienceItem, formatRecordPeriod } from "@/types/domain";

const inputCls =
  "w-full border border-border-subtle bg-bg-primary px-3 py-2 text-xs text-text-primary placeholder:text-text-secondary/50 focus:border-accent-lime focus:outline-none";

export function ExperienceManagerClient({
  initialExperiences,
}: {
  initialExperiences: ExperienceItem[];
}) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [organization, setOrganization] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
  const [type, setType] = useState<ExperienceType>("employment");
  const [location, setLocation] = useState("");
  const [displayPeriod, setDisplayPeriod] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isCurrent, setIsCurrent] = useState(false);
  const [summary, setSummary] = useState("");
  const [highlightsText, setHighlightsText] = useState("");
  const [isPublished, setIsPublished] = useState(true);
  const [sortOrder, setSortOrder] = useState<number>(initialExperiences.length + 1);
  const [busy, setBusy] = useState(false);

  function resetForm() {
    setEditingId(null);
    setOrganization("");
    setRoleTitle("");
    setType("employment");
    setLocation("");
    setDisplayPeriod("");
    setStartDate("");
    setEndDate("");
    setIsCurrent(false);
    setSummary("");
    setHighlightsText("");
    setIsPublished(true);
    setSortOrder(initialExperiences.length + 1);
  }

  function startEdit(item: ExperienceItem) {
    setEditingId(item.id);
    setOrganization(item.organization);
    setRoleTitle(item.role_title);
    setType(item.type);
    setLocation(item.location ?? "");
    setDisplayPeriod(item.display_period ?? "");
    setStartDate(item.start_date ?? "");
    setEndDate(item.end_date ?? "");
    setIsCurrent(item.is_current);
    setSummary(item.summary);
    setHighlightsText(item.highlights.join("\n"));
    setIsPublished(item.is_published);
    setSortOrder(item.sort_order);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);

    const payload = {
      organization,
      roleTitle,
      type,
      location,
      displayPeriod,
      startDate,
      endDate,
      isCurrent,
      summary,
      highlights: highlightsText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      isPublished,
      sortOrder,
    };

    const res = editingId
      ? await updateExperienceAction(editingId, payload)
      : await createExperienceAction(payload);

    setBusy(false);
    if (!res.ok) {
      toast.error(res.error ?? "Failed to save experience.");
      return;
    }

    toast.success(res.message ?? "Saved.");
    resetForm();
    router.refresh();
  }

  async function handleDelete(item: ExperienceItem) {
    if (!window.confirm(`Delete "${item.role_title} @ ${item.organization}"?`)) return;
    setBusy(true);
    const res = await deleteExperienceAction(item.id);
    setBusy(false);
    if (!res.ok) {
      toast.error(res.error ?? "Delete failed.");
      return;
    }
    toast.success("Experience deleted.");
    if (editingId === item.id) resetForm();
    router.refresh();
  }

  return (
    <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
      {/* Editor Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 border border-border-subtle bg-bg-secondary p-6 xl:col-span-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
            {editingId ? "Edit Experience" : "Add Timeline Entry"}
          </h2>
          {editingId ? (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 font-mono text-[11px] text-text-secondary hover:text-text-primary"
            >
              <X className="h-3 w-3" />
              <span>Cancel</span>
            </button>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="exp-org" className="mb-1 block font-mono text-[11px] text-text-secondary">
              Organization *
            </label>
            <input
              id="exp-org"
              type="text"
              required
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="exp-role" className="mb-1 block font-mono text-[11px] text-text-secondary">
              Role / Title *
            </label>
            <input
              id="exp-role"
              type="text"
              required
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="exp-type" className="mb-1 block font-mono text-[11px] text-text-secondary">
              Entry Type *
            </label>
            <select
              id="exp-type"
              value={type}
              onChange={(e) => setType(e.target.value as ExperienceType)}
              className={inputCls}
            >
              <option value="employment">Employment</option>
              <option value="internship">Internship</option>
              <option value="leadership">Leadership</option>
              <option value="milestone">Milestone</option>
            </select>
          </div>

          <div>
            <label htmlFor="exp-loc" className="mb-1 block font-mono text-[11px] text-text-secondary">
              Location
            </label>
            <input
              id="exp-loc"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Rajshahi, Bangladesh"
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="exp-period" className="mb-1 block font-mono text-[11px] text-text-secondary">
              Display Period
            </label>
            <input
              id="exp-period"
              type="text"
              value={displayPeriod}
              onChange={(e) => setDisplayPeriod(e.target.value)}
              placeholder="e.g. 2025–2026"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="exp-start" className="mb-1 block font-mono text-[11px] text-text-secondary">
              Start Date
            </label>
            <input
              id="exp-start"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="exp-end" className="mb-1 block font-mono text-[11px] text-text-secondary">
              End Date
            </label>
            <input
              id="exp-end"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <label htmlFor="exp-summary" className="mb-1 block font-mono text-[11px] text-text-secondary">
            Summary *
          </label>
          <textarea
            id="exp-summary"
            required
            rows={3}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor="exp-highlights" className="mb-1 block font-mono text-[11px] text-text-secondary">
            Key Highlights (One per line)
          </label>
          <textarea
            id="exp-highlights"
            rows={4}
            value={highlightsText}
            onChange={(e) => setHighlightsText(e.target.value)}
            className={inputCls}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-text-primary">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={isCurrent}
                onChange={(e) => setIsCurrent(e.target.checked)}
                className="h-4 w-4 accent-accent-lime"
              />
              <span>Current</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 accent-accent-lime"
              />
              <span>Published</span>
            </label>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="exp-order" className="font-mono text-[11px] text-text-secondary">
              Order
            </label>
            <input
              id="exp-order"
              type="number"
              min={0}
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
              className="w-20 border border-border-subtle bg-bg-primary px-2 py-1.5 text-xs text-text-primary"
            />
          </div>
        </div>

        <Button type="submit" disabled={busy}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{editingId ? "Update Entry" : "Add Entry"}</span>
        </Button>
      </form>

      {/* Records List */}
      <div className="space-y-4 xl:col-span-7">
        {initialExperiences.length === 0 ? (
          <div className="border border-border-subtle bg-bg-secondary p-10 text-center font-mono text-xs text-text-secondary">
            No experience entries recorded yet.
          </div>
        ) : (
          initialExperiences.map((item) => (
            <article
              key={item.id}
              className="border border-border-subtle bg-bg-secondary p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase">
                    <span className="text-accent-lime">{item.type}</span>
                    <span className="text-text-secondary">· {formatRecordPeriod(item)}</span>
                    <span className="border border-border-subtle px-1.5 py-0.5 text-[10px] text-text-secondary">
                      {item.is_published ? "Public" : "Hidden"}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-display text-xl font-semibold text-text-primary">
                    {item.role_title}
                  </h3>
                  <p className="font-mono text-xs text-accent-muted">
                    {item.organization}
                    {item.location ? ` · ${item.location}` : ""}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon"
                    title="Edit experience"
                    onClick={() => startEdit(item)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    size="icon"
                    title="Delete experience"
                    disabled={busy}
                    onClick={() => handleDelete(item)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-text-secondary">{item.summary}</p>
              {item.highlights.length > 0 ? (
                <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-text-secondary">
                  {item.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              ) : null}
            </article>
          ))
        )}
      </div>
    </div>
  );
}