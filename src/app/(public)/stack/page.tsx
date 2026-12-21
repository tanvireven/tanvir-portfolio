import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { EditorialContainer } from "@/components/shared/editorial-container";
import { SectionHeader } from "@/components/shared/section-header";
import { StackShowcase } from "@/components/stack/stack-showcase";
import { getSkillGroupsWithSkills } from "@/features/skills/queries";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Technology Stack",
  description:
    "Structured engineering stack covering languages, web frameworks, relational databases, embedded IoT, networking, and automation.",
  path: "/stack",
});

export default async function StackPage() {
  const groups = await getSkillGroupsWithSkills();

  return (
    <EditorialContainer as="section" className="py-14 md:py-20">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Technology Stack" }]} />

      <SectionHeader
        index="03"
        label="CAPABILITY_MATRIX"
        title="Technology Stack"
        description="Organized by engineering domain using honest proficiency tiers (Learning, Familiar, Working Knowledge, Proficient)—managed directly via the CMS."
        className="mb-10"
      />

      <StackShowcase groups={groups} />
    </EditorialContainer>
  );
}