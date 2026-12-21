import { ExperienceManagerClient } from "@/components/admin/experience-manager-client";
import { getAdminExperiences } from "@/features/experience/queries";

export const metadata = {
  title: "Experience",
};

export default async function AdminExperiencePage() {
  const experiences = await getAdminExperiences();

  return (
    <div className="space-y-6">
      <div className="border-b border-border-subtle pb-5">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
          {"// TIMELINE_CMS"}
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-text-primary">
          Experience &amp; Milestones
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Manage internships, employment, leadership roles, and key technical milestones.
        </p>
      </div>

      <ExperienceManagerClient initialExperiences={experiences} />
    </div>
  );
}