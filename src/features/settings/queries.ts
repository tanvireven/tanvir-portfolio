import { requireAdmin } from "@/lib/supabase/admin-guard";
import { createClient } from "@/lib/supabase/server";
import {
  type HomepageSectionsConfig,
  type MediaAsset,
  parseSocialLinks,
  type SiteProfileWithMedia,
} from "@/types/domain";

const DEFAULT_SECTIONS: HomepageSectionsConfig = {
  show_selected_projects: true,
  show_technical_expertise: true,
  show_experience_preview: true,
  show_education_preview: true,
  show_recent_articles: true,
  show_interactive_terminal: true,
};

export async function getPublicSiteProfile(): Promise<SiteProfileWithMedia | null> {
  const supabase = await createClient();
  const { data: profile, error } = await supabase
    .from("site_profile")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (error || !profile) {
    return null;
  }

  const assetIds = [profile.profile_image_id, profile.resume_asset_id].filter(
    (id): id is string => Boolean(id)
  );

  const assetMap = new Map<string, MediaAsset>();
  if (assetIds.length > 0) {
    const { data: assets } = await supabase
      .from("media_assets")
      .select("*")
      .in("id", assetIds);

    for (const asset of assets ?? []) {
      assetMap.set(asset.id, asset);
    }
  }

  return {
    ...profile,
    social_links: parseSocialLinks(profile.social_links),
    profile_image: profile.profile_image_id
      ? (assetMap.get(profile.profile_image_id) ?? null)
      : null,
    resume_asset: profile.resume_asset_id
      ? (assetMap.get(profile.resume_asset_id) ?? null)
      : null,
  };
}

export async function getSiteSettingsMap(): Promise<Record<string, Record<string, unknown>>> {
  const supabase = await createClient();
  const { data } = await supabase.from("site_settings").select("key, value");

  const map: Record<string, Record<string, unknown>> = {};
  for (const row of data ?? []) {
    if (row.value && typeof row.value === "object" && !Array.isArray(row.value)) {
      map[row.key] = row.value as Record<string, unknown>;
    }
  }
  return map;
}

export async function getHomepageSectionsConfig(): Promise<HomepageSectionsConfig> {
  const settings = await getSiteSettingsMap();
  const raw = settings.homepage_sections;
  if (!raw) return DEFAULT_SECTIONS;

  return {
    show_selected_projects:
      typeof raw.show_selected_projects === "boolean"
        ? raw.show_selected_projects
        : DEFAULT_SECTIONS.show_selected_projects,
    show_technical_expertise:
      typeof raw.show_technical_expertise === "boolean"
        ? raw.show_technical_expertise
        : DEFAULT_SECTIONS.show_technical_expertise,
    show_experience_preview:
      typeof raw.show_experience_preview === "boolean"
        ? raw.show_experience_preview
        : DEFAULT_SECTIONS.show_experience_preview,
    show_education_preview:
      typeof raw.show_education_preview === "boolean"
        ? raw.show_education_preview
        : DEFAULT_SECTIONS.show_education_preview,
    show_recent_articles:
      typeof raw.show_recent_articles === "boolean"
        ? raw.show_recent_articles
        : DEFAULT_SECTIONS.show_recent_articles,
    show_interactive_terminal:
      typeof raw.show_interactive_terminal === "boolean"
        ? raw.show_interactive_terminal
        : DEFAULT_SECTIONS.show_interactive_terminal,
  };
}

export async function getAdminSettingsBundle() {
  await requireAdmin();
  const [profile, settingsMap, homepageSections] = await Promise.all([
    getPublicSiteProfile(),
    getSiteSettingsMap(),
    getHomepageSectionsConfig(),
  ]);

  return { profile, settingsMap, homepageSections };
}