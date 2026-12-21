"use client";

import { motion } from "motion/react";
import { useMemo, useState } from "react";
import type { ProficiencyLabel } from "@/types/database";
import type { SkillGroupWithSkills } from "@/types/domain";
import { cn } from "@/lib/utils";

const PROFICIENCY_TIERS: Array<"All" | ProficiencyLabel> = [
  "All",
  "Proficient",
  "Working Knowledge",
  "Familiar",
  "Learning",
];

const TIER_DOTS: Record<ProficiencyLabel, number> = {
  Learning: 1,
  Familiar: 2,
  "Working Knowledge": 3,
  Proficient: 4,
};

const TIER_BAR_COLOR: Record<ProficiencyLabel, string> = {
  Proficient: "bg-accent-lime",
  "Working Knowledge": "bg-accent-lime/70",
  Familiar: "bg-accent-muted",
  Learning: "bg-border-subtle",
};

export function StackShowcase({ groups }: { groups: SkillGroupWithSkills[] }) {
  const [selectedTier, setSelectedTier] = useState<"All" | ProficiencyLabel>("All");
  const [onlyFeatured, setOnlyFeatured] = useState(false);

  const tierCounts = useMemo(() => {
    const allSkills = groups.flatMap((g) => g.skills);
    const counts: Record<ProficiencyLabel, number> = {
      Proficient: 0,
      "Working Knowledge": 0,
      Familiar: 0,
      Learning: 0,
    };
    for (const s of allSkills) {
      counts[s.proficiency_label] += 1;
    }
    return { total: allSkills.length, counts };
  }, [groups]);

  const filteredGroups = useMemo(() => {
    return groups
      .map((group) => ({
        ...group,
        skills: group.skills.filter((skill) => {
          if (selectedTier !== "All" && skill.proficiency_label !== selectedTier) {
            return false;
          }
          if (onlyFeatured && !skill.is_featured) {
            return false;
          }
          return true;
        }),
      }))
      .filter((group) => group.skills.length > 0);
  }, [groups, selectedTier, onlyFeatured]);

  return (
    <div className="space-y-8">
      {/* Real Tier Distribution Bar */}
      {tierCounts.total > 0 ? (
        <div className="border border-border-subtle bg-bg-secondary p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-text-secondary">
            <span className="text-accent-lime">{"// STACK_DISTRIBUTION"}</span>
            <span>{tierCounts.total} tracked capabilities across {groups.length} domains</span>
          </div>

          <div
            aria-label="Skill distribution by proficiency tier"
            className="mt-4 flex h-2.5 w-full overflow-hidden bg-bg-primary"
          >
            {(["Proficient", "Working Knowledge", "Familiar", "Learning"] as const).map((tier) => {
              const count = tierCounts.counts[tier];
              if (count === 0) return null;
              const widthPct = (count / tierCounts.total) * 100;
              return (
                <button
                  key={tier}
                  type="button"
                  title={`${tier}: ${count}`}
                  onClick={() => setSelectedTier((prev) => (prev === tier ? "All" : tier))}
                  style={{ width: `${widthPct}%` }}
                  className={cn(
                    "h-full transition-opacity hover:opacity-100",
                    TIER_BAR_COLOR[tier],
                    selectedTier !== "All" && selectedTier !== tier ? "opacity-30" : "opacity-100"
                  )}
                />
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap gap-4 font-mono text-[11px] text-text-secondary">
            {(["Proficient", "Working Knowledge", "Familiar", "Learning"] as const).map((tier) => (
              <span key={tier} className="inline-flex items-center gap-1.5">
                <span className={cn("h-2 w-2", TIER_BAR_COLOR[tier])} aria-hidden="true" />
                <span>
                  {tier}: <strong className="text-text-primary">{tierCounts.counts[tier]}</strong>
                </span>
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {/* Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-border-subtle bg-bg-secondary p-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by proficiency level">
          {PROFICIENCY_TIERS.map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => setSelectedTier(tier)}
              className={cn(
                "border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors",
                selectedTier === tier
                  ? "border-accent-lime bg-accent-lime font-semibold text-bg-primary"
                  : "border-border-subtle bg-bg-primary text-text-secondary hover:border-text-secondary"
              )}
            >
              {tier}
            </button>
          ))}
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs text-text-secondary">
          <input
            type="checkbox"
            checked={onlyFeatured}
            onChange={(e) => setOnlyFeatured(e.target.checked)}
            className="h-4 w-4 accent-accent-lime"
          />
          <span>Core technologies only</span>
        </label>
      </div>

      {/* Grouped Matrix */}
      {filteredGroups.length === 0 ? (
        <div className="border border-border-subtle bg-bg-secondary p-10 text-center font-mono text-xs text-text-secondary">
          No skills match the selected filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {filteredGroups.map((group, idx) => (
            <motion.section
              key={group.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="border border-border-subtle bg-bg-secondary p-6 transition-colors hover:border-accent-lime/60"
            >
              <div className="flex items-baseline justify-between gap-4 border-b border-border-subtle pb-4">
                <div>
                  <p className="font-mono text-[11px] text-accent-lime">
                    [{String(idx + 1).padStart(2, "0")}]
                  </p>
                  <h2 className="mt-1 font-display text-xl font-semibold text-text-primary">
                    {group.name}
                  </h2>
                </div>
                <span className="font-mono text-xs text-text-secondary">
                  {group.skills.length} items
                </span>
              </div>

              {group.description ? (
                <p className="mt-3 text-xs leading-relaxed text-text-secondary">
                  {group.description}
                </p>
              ) : null}

              <ul className="mt-5 divide-y divide-border-subtle">
                {group.skills.map((skill) => {
                  const filled = TIER_DOTS[skill.proficiency_label];
                  return (
                    <li
                      key={skill.id}
                      className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-text-primary">
                          {skill.name}
                        </span>
                        {skill.is_featured ? (
                          <span className="border border-accent-lime/40 bg-accent-lime/10 px-1.5 py-0.5 font-mono text-[9px] uppercase text-accent-lime">
                            Core
                          </span>
                        ) : null}
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="font-mono text-[11px] text-text-secondary">
                          {skill.proficiency_label}
                        </span>
                        <span
                          aria-hidden="true"
                          className="hidden items-center gap-1 sm:inline-flex"
                        >
                          {[1, 2, 3, 4].map((step) => (
                            <span
                              key={step}
                              className={cn(
                                "h-1.5 w-2.5 transition-colors",
                                step <= filled ? "bg-accent-lime" : "bg-border-subtle"
                              )}
                            />
                          ))}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </motion.section>
          ))}
        </div>
      )}
    </div>
  );
}