import { EducationManagerClient } from "@/components/admin/education-manager-client";
import { getAdminCertifications, getAdminEducation } from "@/features/experience/queries";

export const metadata = {
  title: "Education & Certifications",
};

export default async function AdminEducationPage() {
  const [education, certifications] = await Promise.all([
    getAdminEducation(),
    getAdminCertifications(),
  ]);

  return (
    <div className="space-y-6">
      <div className="border-b border-border-subtle pb-5">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
          {"// CREDENTIALS_CMS"}
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-text-primary">
          Education &amp; Certifications
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Manage academic degrees and verifiable professional certifications.
        </p>
      </div>

      <EducationManagerClient
        initialEducation={education}
        initialCertifications={certifications}
      />
    </div>
  );
}