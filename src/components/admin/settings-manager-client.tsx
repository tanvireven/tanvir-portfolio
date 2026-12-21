"use client";

import { Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { MediaPicker } from "@/components/admin/media-picker";
import { TiptapEditor } from "@/components/admin/tiptap-editor";
import { Button } from "@/components/ui/button";
import {
  updateSiteProfileAction,
  updateSiteSettingsAction,
} from "@/features/settings/actions";
import type { Json } from "@/types/database";
import type {
  HomepageSectionsConfig,
  MediaAsset,
  SiteProfileWithMedia,
} from "@/types/domain";

interface SettingsManagerClientProps {
  profile: SiteProfileWithMedia | null;
  settingsMap: Record<string, Record<string, unknown>>;
  homepageSections: HomepageSectionsConfig;
  mediaAssets: MediaAsset[];
}

const inputCls =
  "w-full border border-border-subtle bg-bg-primary px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-secondary/50 focus:border-accent-lime focus:outline-none";
const labelCls = "block font-mono text-[11px] uppercase tracking-wider text-text-secondary mb-1.5";

export function SettingsManagerClient({
  profile,
  settingsMap,
  homepageSections: initialSections,
  mediaAssets,
}: SettingsManagerClientProps) {
  const router = useRouter();

  // Profile form state
  const [fullName, setFullName] = useState(profile?.full_name ?? "Md Tanvir Hossain");
  const [displayName, setDisplayName] = useState(profile?.display_name ?? "Tanvir Hossain");
  const [headline, setHeadline] = useState(
    profile?.headline ?? "Engineering Ideas Into Functional Systems."
  );
  const [shortBio, setShortBio] = useState(profile?.short_bio ?? "");
  const [aboutContentJson, setAboutContentJson] = useState<Json | null>(
    profile?.about_content_json ?? null
  );
  const [engineeringPhilosophy, setEngineeringPhilosophy] = useState(
    profile?.engineering_philosophy ?? ""
  );
  const [availabilityStatus, setAvailabilityStatus] = useState(
    profile?.availability_status ?? "Open to opportunities"
  );
  const [isAvailable, setIsAvailable] = useState(profile?.is_available ?? true);
  const [publicEmail, setPublicEmail] = useState(profile?.public_email ?? "");
  const [location, setLocation] = useState(profile?.location ?? "Bangladesh");
  const [githubUrl, setGithubUrl] = useState(profile?.social_links.github ?? "");
  const [linkedinUrl, setLinkedinUrl] = useState(profile?.social_links.linkedin ?? "");
  const [twitterUrl, setTwitterUrl] = useState(profile?.social_links.twitter ?? "");
  const [tnvcoreUrl, setTnvcoreUrl] = useState(profile?.social_links.tnvcore ?? "");
  const [profileImageId, setProfileImageId] = useState<string | null>(
    profile?.profile_image_id ?? null
  );
  const [resumeAssetId, setResumeAssetId] = useState<string | null>(
    profile?.resume_asset_id ?? null
  );
  const [savingProfile, setSavingProfile] = useState(false);

  // Site settings & SEO state
  const seo = settingsMap.seo_defaults ?? {};
  const footer = settingsMap.footer ?? {};

  const [seoTitle, setSeoTitle] = useState(
    typeof seo.title === "string"
      ? seo.title
      : "Tanvir Hossain — Software Developer & CSE Graduate"
  );
  const [seoDescription, setSeoDescription] = useState(
    typeof seo.description === "string" ? seo.description : ""
  );
  const [footerNote, setFooterNote] = useState(
    typeof footer.note === "string" ? footer.note : "Built with Next.js 16, TypeScript & Supabase."
  );
  const [copyrightHolder, setCopyrightHolder] = useState(
    typeof footer.copyright_holder === "string" ? footer.copyright_holder : "Tanvir Hossain"
  );
  const [sections, setSections] = useState<HomepageSectionsConfig>(initialSections);
  const [savingSettings, setSavingSettings] = useState(false);

  async function handleSaveProfile(event: React.FormEvent) {
    event.preventDefault();
    setSavingProfile(true);
    const res = await updateSiteProfileAction({
      fullName,
      displayName,
      headline,
      shortBio,
      aboutContentJson,
      engineeringPhilosophy,
      availabilityStatus,
      isAvailable,
      publicEmail,
      location,
      githubUrl,
      linkedinUrl,
      twitterUrl,
      tnvcoreUrl,
      profileImageId: profileImageId ?? "",
      resumeAssetId: resumeAssetId ?? "",
    });
    setSavingProfile(false);

    if (!res.ok) {
      toast.error(res.error ?? "Failed to save profile.");
      return;
    }
    toast.success(res.message ?? "Profile updated.");
    router.refresh();
  }

  async function handleSaveSettings(event: React.FormEvent) {
    event.preventDefault();
    setSavingSettings(true);
    const res = await updateSiteSettingsAction({
      seoTitle,
      seoDescription,
      footerNote,
      copyrightHolder,
      homepageSections: sections,
    });
    setSavingSettings(false);

    if (!res.ok) {
      toast.error(res.error ?? "Failed to save settings.");
      return;
    }
    toast.success(res.message ?? "Site settings updated.");
    router.refresh();
  }

  const sectionToggleLabels: Array<{ key: keyof HomepageSectionsConfig; label: string }> = [
    { key: "show_selected_projects", label: "Selected Projects Section" },
    { key: "show_technical_expertise", label: "Technical Expertise Matrix" },
    { key: "show_experience_preview", label: "Experience Preview" },
    { key: "show_education_preview", label: "Education Preview" },
    { key: "show_recent_articles", label: "Recent Technical Articles" },
    { key: "show_interactive_terminal", label: "Interactive Developer Terminal" },
  ];

  return (
    <div className="space-y-10">
      {/* 1. Profile & Identity Form */}
      <form onSubmit={handleSaveProfile} className="space-y-6 border border-border-subtle bg-bg-secondary p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-4">
          <div>
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
              01 // Personal Identity &amp; Profile
            </h2>
            <p className="mt-1 text-xs text-text-secondary">
              Controls the Hero, About page, Terminal, Resume download, and Footer links.
            </p>
          </div>
          <Button type="submit" size="sm" disabled={savingProfile}>
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{savingProfile ? "Saving..." : "Save Profile"}</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="prof-full" className={labelCls}>
              Full Name *
            </label>
            <input
              id="prof-full"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="prof-display" className={labelCls}>
              Display / Brand Name *
            </label>
            <input
              id="prof-display"
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <label htmlFor="prof-headline" className={labelCls}>
            Hero Headline *
          </label>
          <input
            id="prof-headline"
            type="text"
            required
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor="prof-bio" className={labelCls}>
            Short Introduction *
          </label>
          <textarea
            id="prof-bio"
            required
            rows={3}
            value={shortBio}
            onChange={(e) => setShortBio(e.target.value)}
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor="prof-phil" className={labelCls}>
            Engineering Philosophy Quote
          </label>
          <input
            id="prof-phil"
            type="text"
            value={engineeringPhilosophy}
            onChange={(e) => setEngineeringPhilosophy(e.target.value)}
            className={inputCls}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="prof-avail" className={labelCls}>
              Availability Status Label *
            </label>
            <input
              id="prof-avail"
              type="text"
              required
              value={availabilityStatus}
              onChange={(e) => setAvailabilityStatus(e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="prof-email" className={labelCls}>
              Public Email
            </label>
            <input
              id="prof-email"
              type="email"
              value={publicEmail}
              onChange={(e) => setPublicEmail(e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="prof-loc" className={labelCls}>
              Location
            </label>
            <input
              id="prof-loc"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs text-text-primary">
          <input
            type="checkbox"
            checked={isAvailable}
            onChange={(e) => setIsAvailable(e.target.checked)}
            className="h-4 w-4 accent-accent-lime"
          />
          <span>Show active lime indicator on availability badge</span>
        </label>

        {/* Media Assets: Portrait & Resume PDF */}
        <div className="grid grid-cols-1 gap-6 border-t border-border-subtle pt-5 md:grid-cols-2">
          <div>
            <p className={labelCls}>Profile Portrait Image</p>
            <MediaPicker
              assets={mediaAssets}
              selectedId={profileImageId}
              bucket="media"
              label="Select Portrait"
              onSelect={(asset) => setProfileImageId(asset?.id ?? null)}
            />
          </div>

          <div>
            <p className={labelCls}>Downloadable Resume PDF</p>
            <MediaPicker
              assets={mediaAssets}
              selectedId={resumeAssetId}
              bucket="resumes"
              label="Select Resume PDF"
              onSelect={(asset) => setResumeAssetId(asset?.id ?? null)}
            />
          </div>
        </div>

        {/* Social Links */}
        <div className="grid grid-cols-1 gap-4 border-t border-border-subtle pt-5 sm:grid-cols-2">
          <div>
            <label htmlFor="soc-gh" className={labelCls}>
              GitHub URL
            </label>
            <input
              id="soc-gh"
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="https://github.com/tanvireven"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="soc-li" className={labelCls}>
              LinkedIn URL
            </label>
            <input
              id="soc-li"
              type="url"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              placeholder="https://www.linkedin.com/in/tanvireven/"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="soc-x" className={labelCls}>
              Twitter / X URL
            </label>
            <input
              id="soc-x"
              type="url"
              value={twitterUrl}
              onChange={(e) => setTwitterUrl(e.target.value)}
              placeholder="https://twitter.com/tanvir_even"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="soc-tnv" className={labelCls}>
              TNVCore / Venture URL
            </label>
            <input
              id="soc-tnv"
              type="url"
              value={tnvcoreUrl}
              onChange={(e) => setTnvcoreUrl(e.target.value)}
              placeholder="https://tnvcore.com/"
              className={inputCls}
            />
          </div>
        </div>

        {/* Extended About Narrative */}
        <div className="border-t border-border-subtle pt-5">
          <p className={labelCls}>Extended About Page Narrative (Optional Rich Text)</p>
          <TiptapEditor
            initialContent={aboutContentJson}
            onChange={setAboutContentJson}
            mediaAssets={mediaAssets}
          />
        </div>
      </form>

      {/* 2. Site Settings, Homepage Toggles & SEO Defaults */}
      <form onSubmit={handleSaveSettings} className="space-y-6 border border-border-subtle bg-bg-secondary p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-4">
          <div>
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
              02 // Homepage Sections, Footer &amp; SEO Defaults
            </h2>
            <p className="mt-1 text-xs text-text-secondary">
              Toggle homepage modules and control fallback site metadata.
            </p>
          </div>
          <Button type="submit" size="sm" disabled={savingSettings}>
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{savingSettings ? "Saving..." : "Save Site Settings"}</span>
          </Button>
        </div>

        <div>
          <p className={labelCls}>Homepage Visible Sections</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {sectionToggleLabels.map(({ key, label }) => (
              <label
                key={key}
                className="flex cursor-pointer items-center gap-2.5 border border-border-subtle bg-bg-primary px-3.5 py-2.5 font-mono text-xs text-text-primary"
              >
                <input
                  type="checkbox"
                  checked={sections[key]}
                  onChange={(e) =>
                    setSections((prev) => ({ ...prev, [key]: e.target.checked }))
                  }
                  className="h-4 w-4 accent-accent-lime"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-border-subtle pt-5 sm:grid-cols-2">
          <div>
            <label htmlFor="seo-title" className={labelCls}>
              Default SEO Title *
            </label>
            <input
              id="seo-title"
              type="text"
              required
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="footer-holder" className={labelCls}>
              Copyright Holder *
            </label>
            <input
              id="footer-holder"
              type="text"
              required
              value={copyrightHolder}
              onChange={(e) => setCopyrightHolder(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <label htmlFor="seo-desc" className={labelCls}>
            Default SEO Description *
          </label>
          <textarea
            id="seo-desc"
            required
            rows={2}
            value={seoDescription}
            onChange={(e) => setSeoDescription(e.target.value)}
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor="footer-note" className={labelCls}>
            Footer Engineering Colophon *
          </label>
          <input
            id="footer-note"
            type="text"
            required
            value={footerNote}
            onChange={(e) => setFooterNote(e.target.value)}
            className={inputCls}
          />
        </div>
      </form>
    </div>
  );
}