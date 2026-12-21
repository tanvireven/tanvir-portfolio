import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { AsymmetricProjectGrid } from "@/components/projects/asymmetric-project-grid";
import { EditorialContainer } from "@/components/shared/editorial-container";
import { SectionHeader } from "@/components/shared/section-header";
import {
  getAllTechnologies,
  getProjectCategories,
  getPublishedProjects,
} from "@/features/projects/queries";
import { buildBreadcrumbJsonLd } from "@/lib/seo/json-ld";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Projects",
  description:
    "Engineering case studies covering full-stack PHP/MySQL platforms, Next.js web applications, automation utilities, and ESP32 IoT systems.",
  path: "/projects",
});

export default async function ProjectsPage() {
  const [projects, categories, technologies] = await Promise.all([
    getPublishedProjects(),
    getProjectCategories(),
    getAllTechnologies(),
  ]);

  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Projects", path: "/projects" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <EditorialContainer as="section" className="py-14 md:py-20">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Projects" }]} />

        <SectionHeader
          index="01"
          label="ENGINEERING_ARCHIVE"
          title="Selected Projects & Systems"
          description="Filter by domain category, technology stack, or keyword to explore problem statements, architecture, and source repositories."
          className="mb-10"
        />

        <AsymmetricProjectGrid
          projects={projects}
          categories={categories}
          technologies={technologies}
        />
      </EditorialContainer>
    </>
  );
}