"use client";

import { Copy, FileText, Search, Trash2, Upload } from "lucide-react";
import Image from "next/image";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { deleteMediaAssetAction, updateMediaAltAction } from "@/features/media/actions";
import type { MediaAsset } from "@/types/domain";
import { cn } from "@/lib/utils";

interface MediaLibraryClientProps {
  initialAssets: MediaAsset[];
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function MediaLibraryClient({ initialAssets }: MediaLibraryClientProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [assets, setAssets] = useState<MediaAsset[]>(initialAssets);
  const [bucketFilter, setBucketFilter] = useState<"all" | "media" | "resumes">("all");
  const [uploadBucket, setUploadBucket] = useState<"media" | "resumes">("media");
  const [uploadAlt, setUploadAlt] = useState("");
  const [search, setSearch] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editingAlt, setEditingAlt] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assets.filter((asset) => {
      if (bucketFilter !== "all" && asset.bucket !== bucketFilter) return false;
      if (q) {
        const hay = `${asset.file_name} ${asset.alt_text} ${asset.storage_path}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [assets, bucketFilter, search]);

  async function handleUpload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      toast.error("Select a file to upload.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("bucket", uploadBucket);
      formData.append("folder", uploadBucket === "resumes" ? "cv" : "library");
      formData.append("altText", uploadAlt);

      const response = await fetch("/api/admin/media/upload", {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        asset?: MediaAsset;
        error?: string;
      };

      if (!response.ok || !payload.ok || !payload.asset) {
        toast.error(payload.error ?? "Upload failed.");
        return;
      }

      setAssets((prev) => [payload.asset as MediaAsset, ...prev]);
      setUploadAlt("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      toast.success(`Uploaded ${payload.asset.file_name}`);
    } catch {
      toast.error("Network error while uploading file.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSaveAlt(asset: MediaAsset) {
    const nextAlt = (editingAlt[asset.id] ?? asset.alt_text).trim();
    setBusyId(asset.id);
    const result = await updateMediaAltAction({ id: asset.id, altText: nextAlt });
    setBusyId(null);

    if (!result.ok) {
      toast.error(result.error ?? "Failed to update alt text.");
      return;
    }

    setAssets((prev) =>
      prev.map((item) => (item.id === asset.id ? { ...item, alt_text: nextAlt } : item))
    );
    toast.success("Alt text saved.");
  }

  async function handleDelete(asset: MediaAsset) {
    if (!window.confirm(`Permanently delete "${asset.file_name}"?`)) return;
    setBusyId(asset.id);
    const result = await deleteMediaAssetAction(asset.id);
    setBusyId(null);

    if (!result.ok) {
      toast.error(result.error ?? "Could not delete asset.");
      return;
    }

    setAssets((prev) => prev.filter((item) => item.id !== asset.id));
    toast.success("Asset deleted.");
  }

  async function copyUrl(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Public URL copied to clipboard.");
    } catch {
      toast.error("Could not access clipboard.");
    }
  }

  return (
    <div className="space-y-8">
      {/* Upload Form */}
      <form
        onSubmit={handleUpload}
        className="grid grid-cols-1 gap-4 border border-border-subtle bg-bg-secondary p-5 md:grid-cols-12 md:items-end"
      >
        <div className="space-y-1.5 md:col-span-2">
          <label
            htmlFor="upload-bucket"
            className="block font-mono text-[11px] uppercase tracking-wider text-text-secondary"
          >
            Bucket
          </label>
          <select
            id="upload-bucket"
            value={uploadBucket}
            onChange={(e) => setUploadBucket(e.target.value as "media" | "resumes")}
            className="w-full border border-border-subtle bg-bg-primary px-3 py-2 font-mono text-xs text-text-primary focus:border-accent-lime focus:outline-none"
          >
            <option value="media">Images (media)</option>
            <option value="resumes">Resume PDF (resumes)</option>
          </select>
        </div>

        <div className="space-y-1.5 md:col-span-4">
          <label
            htmlFor="upload-file"
            className="block font-mono text-[11px] uppercase tracking-wider text-text-secondary"
          >
            File ({uploadBucket === "media" ? "JPG/PNG/WebP/GIF ≤ 5MB" : "PDF ≤ 10MB"})
          </label>
          <input
            ref={fileInputRef}
            id="upload-file"
            type="file"
            accept={
              uploadBucket === "media"
                ? "image/jpeg,image/png,image/webp,image/gif"
                : "application/pdf"
            }
            required
            className="w-full border border-border-subtle bg-bg-primary px-3 py-1.5 text-xs text-text-secondary file:mr-3 file:border-0 file:bg-surface-elevated file:px-2.5 file:py-1 file:font-mono file:text-xs file:text-text-primary"
          />
        </div>

        <div className="space-y-1.5 md:col-span-4">
          <label
            htmlFor="upload-alt"
            className="block font-mono text-[11px] uppercase tracking-wider text-text-secondary"
          >
            Alt Text / Label
          </label>
          <input
            id="upload-alt"
            type="text"
            value={uploadAlt}
            onChange={(e) => setUploadAlt(e.target.value)}
            placeholder="Descriptive alt text for accessibility"
            className="w-full border border-border-subtle bg-bg-primary px-3 py-2 text-xs text-text-primary placeholder:text-text-secondary/50 focus:border-accent-lime focus:outline-none"
          />
        </div>

        <div className="md:col-span-2">
          <Button type="submit" className="w-full" disabled={uploading}>
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{uploading ? "Uploading..." : "Upload"}</span>
          </Button>
        </div>
      </form>

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-border-subtle bg-bg-secondary p-4">
        <div className="flex gap-2">
          {(["all", "media", "resumes"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setBucketFilter(tab)}
              className={cn(
                "border px-3 py-1 font-mono text-[11px] uppercase tracking-wider",
                bucketFilter === tab
                  ? "border-accent-lime bg-accent-lime font-semibold text-bg-primary"
                  : "border-border-subtle bg-bg-primary text-text-secondary hover:text-text-primary"
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-text-secondary"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search media assets..."
            className="w-full border border-border-subtle bg-bg-primary py-2 pr-3 pl-9 text-xs text-text-primary focus:border-accent-lime focus:outline-none"
          />
        </div>
      </div>

      {/* Asset Grid */}
      {filtered.length === 0 ? (
        <div className="border border-border-subtle bg-bg-secondary p-12 text-center font-mono text-xs text-text-secondary">
          No media assets uploaded yet. Upload an image or resume PDF above.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((asset) => {
            const isImage = asset.mime_type.startsWith("image/");
            const altValue = editingAlt[asset.id] ?? asset.alt_text;

            return (
              <article
                key={asset.id}
                className="flex flex-col justify-between border border-border-subtle bg-bg-secondary"
              >
                <div>
                  <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden border-b border-border-subtle bg-bg-primary">
                    {isImage ? (
                      <Image
                        src={asset.public_url}
                        alt={asset.alt_text || asset.file_name}
                        fill
                        sizes="(max-width: 1280px) 50vw, 33vw"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2 font-mono text-xs text-text-secondary">
                        <FileText className="h-8 w-8 text-accent-lime" aria-hidden="true" />
                        <span>PDF DOCUMENT</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 p-4">
                    <div>
                      <p className="truncate font-mono text-xs font-medium text-text-primary">
                        {asset.file_name}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-text-secondary">
                        {asset.bucket} · {formatBytes(asset.file_size)}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        aria-label={`Alt text for ${asset.file_name}`}
                        value={altValue}
                        onChange={(e) =>
                          setEditingAlt((prev) => ({ ...prev, [asset.id]: e.target.value }))
                        }
                        className="w-full border border-border-subtle bg-bg-primary px-2.5 py-1.5 text-xs text-text-primary focus:border-accent-lime focus:outline-none"
                      />
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        disabled={busyId === asset.id}
                        onClick={() => handleSaveAlt(asset)}
                      >
                        Save
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-border-subtle px-4 py-3">
                  <button
                    type="button"
                    onClick={() => copyUrl(asset.public_url)}
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] text-text-secondary hover:text-accent-lime"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy URL</span>
                  </button>

                  <button
                    type="button"
                    disabled={busyId === asset.id}
                    onClick={() => handleDelete(asset)}
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-danger hover:underline disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}