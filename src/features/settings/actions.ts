"use server";

import { revalidatePath } from "next/cache";
import {
  type SiteProfileUpdatePayload,
  siteProfileUpdateSchema,
  type SiteSettingsUpdatePayload,
  siteSettingsUpdateSchema,
} from "@/features/settings/schemas";
import { requireAdminAction, UnauthorizedAdminError } from "@/lib/supabase/admin-guard";
import type { Json } from "@/types/database";

export interface SettingsActionResult {
  ok: boolean;
  message?: string;
  error?: string;
}

function revalidateAllPublicAndSettings() {
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/contact");
  revalidatePath("/playground");
  revalidatePath("/admin");
  revalidatePath("/admin/settings");
}

export async function updateSiteProfileAction(
  payload: SiteProfileUpdatePayload
): Promise<SettingsActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = siteProfileUpdateSchema.safeParse(payload);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid profile fields." };
    }

    const v = parsed.data;
    const socialLinks: Record<string, string> = {};
    if (v.githubUrl) socialLinks.github = v.githubUrl;
    if (v.linkedinUrl) socialLinks.linkedin = v.linkedinUrl;
    if (v.twitterUrl) socialLinks.twitter = v.twitterUrl;
    if (v.tnvcoreUrl) socialLinks.tnvcore = v.tnvcoreUrl;

    const { error } = await supabase.from("site_profile").upsert(
      {
        singleton: true,
        full_name: v.fullName,
        display_name: v.displayName,
        headline: v.headline,
        short_bio: v.shortBio,
        about_content_json: (v.aboutContentJson ?? null) as Json | null,
        engineering_philosophy: v.engineeringPhilosophy,
        availability_status: v.availabilityStatus,
        is_available: v.isAvailable,
        public_email: v.publicEmail,
        location: v.location,
        social_links: socialLinks as Json,
        profile_image_id: v.profileImageId,
        resume_asset_id: v.resumeAssetId,
      },
      { onConflict: "singleton" }
    );

    if (error) return { ok: false, error: error.message };

    revalidateAllPublicAndSettings();
    return { ok: true, message: "Site profile updated." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not save site profile." };
  }
}

export async function updateSiteSettingsAction(
  payload: SiteSettingsUpdatePayload
): Promise<SettingsActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = siteSettingsUpdateSchema.safeParse(payload);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid settings data." };
    }

    const v = parsed.data;

    const rows = [
      {
        key: "seo_defaults",
        value: { title: v.seoTitle, description: v.seoDescription } as Json,
        description: "Fallback metadata when individual pages omit custom SEO values.",
      },
      {
        key: "footer",
        value: { note: v.footerNote, copyright_holder: v.copyrightHolder } as Json,
        description: "Footer legal line and engineering colophon.",
      },
      {
        key: "homepage_sections",
        value: v.homepageSections as Json,
        description: "Toggle visibility of sections on the public homepage.",
      },
    ];

    const { error } = await supabase.from("site_settings").upsert(rows, { onConflict: "key" });
    if (error) return { ok: false, error: error.message };

    revalidateAllPublicAndSettings();
    return { ok: true, message: "Site settings & SEO defaults saved." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not save site settings." };
  }
}