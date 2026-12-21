import { SkillsManagerClient } from "@/components/admin/skills-manager-client";
import { getAdminSkillGroupsWithSkills } from "@/features/skills/queries";

export const metadata = {
  title: "Skills & Stack",
};

export default async function AdminSkillsPage() {
  const groups = await getAdminSkillGroupsWithSkills();

  return (
    <div className="space-y-6">
      <div className="border-b border-border-subtle pb-5">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
          {"// STACK_CMS"}
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-text-primary">
          Skills &amp; Technology Stack
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Organize skill domains, update honest proficiency labels, and highlight core technologies.
        </p>
      </div>

      <SkillsManagerClient initialGroups={groups} />
    </div>
  );
}