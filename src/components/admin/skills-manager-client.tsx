"use client";

import { Pencil, Plus, Star, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  createSkillAction,
  createSkillGroupAction,
  deleteSkillAction,
  deleteSkillGroupAction,
  updateSkillAction,
  updateSkillGroupAction,
} from "@/features/skills/actions";
import { slugify } from "@/lib/validations";
import type { ProficiencyLabel } from "@/types/database";
import type { SkillGroupWithSkills, SkillRow } from "@/types/domain";
import { cn } from "@/lib/utils";

const PROFICIENCY_OPTIONS: ProficiencyLabel[] = [
  "Learning",
  "Familiar",
  "Working Knowledge",
  "Proficient",
];

const inputCls =
  "w-full border border-border-subtle bg-bg-primary px-3 py-2 text-xs text-text-primary placeholder:text-text-secondary/50 focus:border-accent-lime focus:outline-none";

export function SkillsManagerClient({
  initialGroups,
}: {
  initialGroups: SkillGroupWithSkills[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  // Skill Group form state
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [groupName, setGroupName] = useState("");
  const [groupDescription, setGroupDescription] = useState("");
  const [groupSortOrder, setGroupSortOrder] = useState<number>(initialGroups.length + 1);

  // Skill form state
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);
  const [skillGroupId, setSkillGroupId] = useState<string>(initialGroups[0]?.id ?? "");
  const [skillName, setSkillName] = useState("");
  const [skillProficiency, setSkillProficiency] = useState<ProficiencyLabel>("Working Knowledge");
  const [skillFeatured, setSkillFeatured] = useState(false);
  const [skillSortOrder, setSkillSortOrder] = useState<number>(1);

  function resetGroupForm() {
    setEditingGroupId(null);
    setGroupName("");
    setGroupDescription("");
    setGroupSortOrder(initialGroups.length + 1);
  }

  function resetSkillForm() {
    setEditingSkillId(null);
    setSkillName("");
    setSkillProficiency("Working Knowledge");
    setSkillFeatured(false);
    setSkillSortOrder(1);
  }

  function startEditGroup(group: SkillGroupWithSkills) {
    setEditingGroupId(group.id);
    setGroupName(group.name);
    setGroupDescription(group.description ?? "");
    setGroupSortOrder(group.sort_order);
  }

  function startEditSkill(skill: SkillRow) {
    setEditingSkillId(skill.id);
    setSkillGroupId(skill.group_id);
    setSkillName(skill.name);
    setSkillProficiency(skill.proficiency_label);
    setSkillFeatured(skill.is_featured);
    setSkillSortOrder(skill.sort_order);
  }

  async function handleSaveGroup(event: React.FormEvent) {
    event.preventDefault();
    const slug = slugify(groupName);
    setBusy(true);
    const payload = {
      name: groupName,
      slug,
      description: groupDescription,
      sortOrder: groupSortOrder,
    };

    const res = editingGroupId
      ? await updateSkillGroupAction(editingGroupId, payload)
      : await createSkillGroupAction(payload);

    setBusy(false);
    if (!res.ok) {
      toast.error(res.error ?? "Failed to save group.");
      return;
    }

    toast.success(res.message ?? "Saved.");
    resetGroupForm();
    router.refresh();
  }

  async function handleDeleteGroup(group: SkillGroupWithSkills) {
    if (
      !window.confirm(
        `Delete group "${group.name}" and all ${group.skills.length} skills inside it?`
      )
    ) {
      return;
    }
    setBusy(true);
    const res = await deleteSkillGroupAction(group.id);
    setBusy(false);
    if (!res.ok) {
      toast.error(res.error ?? "Delete failed.");
      return;
    }
    toast.success("Skill group deleted.");
    if (editingGroupId === group.id) resetGroupForm();
    router.refresh();
  }

  async function handleSaveSkill(event: React.FormEvent) {
    event.preventDefault();
    if (!skillGroupId) {
      toast.error("Create a skill group first.");
      return;
    }

    setBusy(true);
    const payload = {
      groupId: skillGroupId,
      name: skillName,
      proficiencyLabel: skillProficiency,
      isFeatured: skillFeatured,
      sortOrder: skillSortOrder,
    };

    const res = editingSkillId
      ? await updateSkillAction(editingSkillId, payload)
      : await createSkillAction(payload);

    setBusy(false);
    if (!res.ok) {
      toast.error(res.error ?? "Failed to save skill.");
      return;
    }

    toast.success(res.message ?? "Saved.");
    resetSkillForm();
    router.refresh();
  }

  async function handleQuickToggleFeatured(skill: SkillRow) {
    setBusy(true);
    const res = await updateSkillAction(skill.id, {
      groupId: skill.group_id,
      name: skill.name,
      proficiencyLabel: skill.proficiency_label,
      isFeatured: !skill.is_featured,
      sortOrder: skill.sort_order,
    });
    setBusy(false);
    if (!res.ok) {
      toast.error(res.error ?? "Update failed.");
      return;
    }
    router.refresh();
  }

  async function handleDeleteSkill(skill: SkillRow) {
    if (!window.confirm(`Remove skill "${skill.name}"?`)) return;
    setBusy(true);
    const res = await deleteSkillAction(skill.id);
    setBusy(false);
    if (!res.ok) {
      toast.error(res.error ?? "Delete failed.");
      return;
    }
    toast.success("Skill removed.");
    if (editingSkillId === skill.id) resetSkillForm();
    router.refresh();
  }

  return (
    <div className="space-y-8">
      {/* Forms Row */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Skill Group Form */}
        <form
          onSubmit={handleSaveGroup}
          className="space-y-4 border border-border-subtle bg-bg-secondary p-5 xl:col-span-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
              {editingGroupId ? "Edit Skill Group" : "Add Skill Group"}
            </h2>
            {editingGroupId ? (
              <button
                type="button"
                onClick={resetGroupForm}
                className="inline-flex items-center gap-1 font-mono text-[11px] text-text-secondary hover:text-text-primary"
              >
                <X className="h-3 w-3" />
                <span>Cancel</span>
              </button>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <div className="sm:col-span-3">
              <label htmlFor="sg-name" className="mb-1 block font-mono text-[11px] text-text-secondary">
                Group Name *
              </label>
              <input
                id="sg-name"
                type="text"
                required
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="e.g. Linux & Infrastructure"
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="sg-order" className="mb-1 block font-mono text-[11px] text-text-secondary">
                Order
              </label>
              <input
                id="sg-order"
                type="number"
                min={0}
                value={groupSortOrder}
                onChange={(e) => setGroupSortOrder(Number(e.target.value) || 0)}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label htmlFor="sg-desc" className="mb-1 block font-mono text-[11px] text-text-secondary">
              Description (Optional)
            </label>
            <input
              id="sg-desc"
              type="text"
              value={groupDescription}
              onChange={(e) => setGroupDescription(e.target.value)}
              placeholder="Brief domain note displayed on /stack"
              className={inputCls}
            />
          </div>

          <Button type="submit" size="sm" disabled={busy}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{editingGroupId ? "Update Group" : "Create Group"}</span>
          </Button>
        </form>

        {/* Individual Skill Form */}
        <form
          onSubmit={handleSaveSkill}
          className="space-y-4 border border-border-subtle bg-bg-secondary p-5 xl:col-span-7"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
              {editingSkillId ? "Edit Skill" : "Add Skill"}
            </h2>
            {editingSkillId ? (
              <button
                type="button"
                onClick={resetSkillForm}
                className="inline-flex items-center gap-1 font-mono text-[11px] text-text-secondary hover:text-text-primary"
              >
                <X className="h-3 w-3" />
                <span>Cancel</span>
              </button>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <label htmlFor="sk-group" className="mb-1 block font-mono text-[11px] text-text-secondary">
                Skill Group *
              </label>
              <select
                id="sk-group"
                required
                value={skillGroupId}
                onChange={(e) => setSkillGroupId(e.target.value)}
                className={inputCls}
              >
                <option value="">Select group...</option>
                {initialGroups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-4">
              <label htmlFor="sk-name" className="mb-1 block font-mono text-[11px] text-text-secondary">
                Technology / Skill *
              </label>
              <input
                id="sk-name"
                type="text"
                required
                value={skillName}
                onChange={(e) => setSkillName(e.target.value)}
                placeholder="e.g. PostgreSQL"
                className={inputCls}
              />
            </div>

            <div className="sm:col-span-3">
              <label htmlFor="sk-order" className="mb-1 block font-mono text-[11px] text-text-secondary">
                Order
              </label>
              <input
                id="sk-order"
                type="number"
                min={0}
                value={skillSortOrder}
                onChange={(e) => setSkillSortOrder(Number(e.target.value) || 0)}
                className={inputCls}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="w-full sm:w-64">
              <label htmlFor="sk-prof" className="mb-1 block font-mono text-[11px] text-text-secondary">
                Proficiency Tier *
              </label>
              <select
                id="sk-prof"
                value={skillProficiency}
                onChange={(e) => setSkillProficiency(e.target.value as ProficiencyLabel)}
                className={inputCls}
              >
                {PROFICIENCY_OPTIONS.map((tier) => (
                  <option key={tier} value={tier}>
                    {tier}
                  </option>
                ))}
              </select>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 pb-1 font-mono text-xs text-text-primary">
              <input
                type="checkbox"
                checked={skillFeatured}
                onChange={(e) => setSkillFeatured(e.target.checked)}
                className="h-4 w-4 accent-accent-lime"
              />
              <span>Core / Featured</span>
            </label>

            <Button type="submit" size="sm" disabled={busy}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{editingSkillId ? "Update Skill" : "Add Skill"}</span>
            </Button>
          </div>
        </form>
      </div>

      {/* Grouped Lists */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {initialGroups.map((group) => (
          <section key={group.id} className="border border-border-subtle bg-bg-secondary p-5">
            <div className="flex items-start justify-between gap-4 border-b border-border-subtle pb-3">
              <div>
                <h3 className="font-display text-lg font-semibold text-text-primary">
                  {group.name}
                </h3>
                <p className="font-mono text-[10px] text-text-secondary">
                  order: {group.sort_order} · {group.skills.length} skills
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => startEditGroup(group)}
                  title="Edit group"
                  className="border border-border-subtle p-1.5 text-text-secondary hover:border-accent-lime hover:text-accent-lime"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleDeleteGroup(group)}
                  title="Delete group"
                  className="border border-danger/40 p-1.5 text-danger hover:bg-danger hover:text-bg-primary"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {group.skills.length === 0 ? (
              <p className="py-5 font-mono text-xs text-text-secondary">
                No skills in this group yet.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-border-subtle">
                {group.skills.map((skill) => (
                  <li key={skill.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm text-text-primary">{skill.name}</p>
                      <p className="font-mono text-[10px] text-text-secondary">
                        {skill.proficiency_label} · order {skill.sort_order}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleQuickToggleFeatured(skill)}
                        title={skill.is_featured ? "Unmark core" : "Mark as core"}
                        className={cn(
                          "border p-1.5",
                          skill.is_featured
                            ? "border-accent-lime text-accent-lime"
                            : "border-border-subtle text-text-secondary hover:text-text-primary"
                        )}
                      >
                        <Star className={cn("h-3 w-3", skill.is_featured && "fill-accent-lime")} />
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditSkill(skill)}
                        title="Edit skill"
                        className="border border-border-subtle p-1.5 text-text-secondary hover:border-accent-lime hover:text-accent-lime"
                      >
                        <Pencil className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleDeleteSkill(skill)}
                        title="Delete skill"
                        className="border border-danger/40 p-1.5 text-danger hover:bg-danger hover:text-bg-primary"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}