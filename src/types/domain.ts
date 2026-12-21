import type { Database, Json } from "@/types/database";

export type MediaAsset = Database["public"]["Tables"]["media_assets"]["Row"];
export type SiteProfileRow = Database["public"]["Tables"]["site_profile"]["Row"];
export type ProjectCategory = Database["public"]["Tables"]["project_categories"]["Row"];
export type Technology = Database["public"]["Tables"]["technologies"]["Row"];
export type ProjectRow = Database["public"]["Tables"]["projects"]["Row"];
export type BlogCategory = Database["public"]["Tables"]["categories"]["Row"];
export type Tag = Database["public"]["Tables"]["tags"]["Row"];
export type PostRow = Database["public"]["Tables"]["posts"]["Row"];
export type SkillGroupRow = Database["public"]["Tables"]["skill_groups"]["Row"];
export type SkillRow = Database["public"]["Tables"]["skills"]["Row"];
export type ExperienceRow = Database["public"]["Tables"]["experiences"]["Row"];
export type EducationRow = Database["public"]["Tables"]["education"]["Row"];
export type CertificationRow = Database["public"]["Tables"]["certifications"]["Row"];

export interface SocialLinks {
  github?: string;
  linkedin?: string;
  twitter?: string;
  tnvcore?: string;
  legacy_portfolio?: string;
  [key: string]: string | undefined;
}

export interface HomepageSectionsConfig {
  show_selected_projects: boolean;
  show_technical_expertise: boolean;
  show_experience_preview: boolean;
  show_education_preview: boolean;
  show_recent_articles: boolean;
  show_interactive_terminal: boolean;
}

export interface SiteProfileWithMedia extends Omit<SiteProfileRow, "social_links"> {
  social_links: SocialLinks;
  profile_image: MediaAsset | null;
  resume_asset: MediaAsset | null;
}

export interface ProjectGalleryItem {
  id: string;
  caption: string | null;
  sort_order: number;
  media: MediaAsset;
}

export interface ProjectWithRelations extends Omit<ProjectRow, "features"> {
  features: string[];
  category: ProjectCategory | null;
  cover_image: MediaAsset | null;
  og_image: MediaAsset | null;
  technologies: Technology[];
  gallery: ProjectGalleryItem[];
}

export interface PostWithRelations extends PostRow {
  category: BlogCategory | null;
  cover_image: MediaAsset | null;
  og_image: MediaAsset | null;
  tags: Tag[];
}

export interface SkillGroupWithSkills extends SkillGroupRow {
  skills: SkillRow[];
}

export interface ExperienceItem extends Omit<ExperienceRow, "highlights"> {
  highlights: string[];
}

export interface TiptapMark {
  type: string;
  attrs?: Record<string, unknown>;
}

export interface TiptapNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: TiptapNode[];
  marks?: TiptapMark[];
  text?: string;
}

export interface TiptapDocument {
  type: "doc";
  content: TiptapNode[];
}

export interface TerminalPortfolioData {
  profile: {
    fullName: string;
    headline: string;
    shortBio: string;
    location: string | null;
    publicEmail: string | null;
    availabilityStatus: string;
    resumeUrl: string | null;
    socialLinks: SocialLinks;
  };
  projects: Array<{
    title: string;
    slug: string;
    shortDescription: string;
    technologies: string[];
    githubUrl: string | null;
    liveUrl: string | null;
  }>;
  skillGroups: Array<{
    name: string;
    skills: Array<{ name: string; proficiency: string }>;
  }>;
  experiences: Array<{
    roleTitle: string;
    organization: string;
    period: string;
    type: string;
  }>;
  education: Array<{
    degree: string;
    institution: string;
    period: string;
  }>;
  posts: Array<{
    title: string;
    slug: string;
    readingTimeMinutes: number;
    publishedAt: string | null;
  }>;
}

export function parseStringArray(value: Json | null | undefined): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
}

export function parseSocialLinks(value: Json | null | undefined): SocialLinks {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const result: SocialLinks = {};
  for (const [key, val] of Object.entries(value)) {
    if (typeof val === "string" && val.trim().length > 0) {
      result[key] = val.trim();
    }
  }
  return result;
}

export function formatRecordPeriod(record: {
  display_period: string | null;
  start_date: string | null;
  end_date: string | null;
  is_current?: boolean;
}): string {
  if (record.display_period && record.display_period.trim().length > 0) {
    return record.display_period.trim();
  }
  const fmt = (iso: string) => {
    const parsed = new Date(iso);
    if (Number.isNaN(parsed.getTime())) return iso;
    return parsed.toLocaleDateString("en-US", { month: "short", year: "numeric" });
  };
  if (record.start_date && record.end_date) {
    return `${fmt(record.start_date)} — ${fmt(record.end_date)}`;
  }
  if (record.start_date) {
    return record.is_current ? `${fmt(record.start_date)} — Present` : fmt(record.start_date);
  }
  return "Timeline editable in CMS";
}