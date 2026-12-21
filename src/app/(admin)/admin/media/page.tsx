import { MediaLibraryClient } from "@/components/admin/media-library-client";
import { getAdminMediaAssets } from "@/features/media/queries";

export const metadata = {
  title: "Media Library",
};

export default async function AdminMediaPage() {
  const assets = await getAdminMediaAssets();

  return (
    <div className="space-y-6">
      <div className="border-b border-border-subtle pb-5">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
          {"// MEDIA_STORAGE"}
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-text-primary">
          Media Library
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Upload images and resume PDFs to Supabase Storage, manage alt text, and safely remove
          unused assets.
        </p>
      </div>

      <MediaLibraryClient initialAssets={assets} />
    </div>
  );
}