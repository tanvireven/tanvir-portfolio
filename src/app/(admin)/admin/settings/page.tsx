import { SettingsManagerClient } from "@/components/admin/settings-manager-client";
import { getAdminMediaAssets } from "@/features/media/queries";
import { getAdminSettingsBundle } from "@/features/settings/queries";

export const metadata = {
  title: "Site Settings",
};

export default async function AdminSettingsPage() {
  const [bundle, mediaAssets] = await Promise.all([
    getAdminSettingsBundle(),
    getAdminMediaAssets(),
  ]);

  return (
    <div className="space-y-6">
      <div className="border-b border-border-subtle pb-5">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
          {"// SITE_CONFIGURATION"}
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-text-primary">
          Site Profile &amp; Settings
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Update public profile details, resume PDF, social profiles, homepage layout toggles, and
          SEO defaults without editing code.
        </p>
      </div>

      <SettingsManagerClient
        profile={bundle.profile}
        settingsMap={bundle.settingsMap}
        homepageSections={bundle.homepageSections}
        mediaAssets={mediaAssets}
      />
    </div>
  );
}