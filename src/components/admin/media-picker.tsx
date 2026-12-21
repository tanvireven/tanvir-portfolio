"use client";

import { FileText, Image as ImageIcon, Upload, X } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { MediaAsset } from "@/types/domain";
import { cn } from "@/lib/utils";

interface MediaPickerProps {
  assets: MediaAsset[];
  selectedId: string | null;
  bucket?: "media" | "resumes";
  label?: string;
  onSelect: (asset: MediaAsset | null) => void;
}

export function MediaPicker({
  assets: initialAssets,
  selectedId,
  bucket = "media",
  label = "Select Media",
  onSelect,
}: MediaPickerProps) {
  const [open, setOpen] = useState(false);
  const [assets, setAssets] = useState<MediaAsset[]>(initialAssets);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = assets.filter((a) => a.bucket === bucket);
  const selected = filtered.find((a) => a.id === selectedId) ?? null;

  async function handleQuickUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("bucket", bucket);
      fd.append("folder", bucket === "resumes" ? "cv" : "content");

      const res = await fetch("/api/admin/media/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { ok?: boolean; asset?: MediaAsset; error?: string };

      if (!res.ok || !data.ok || !data.asset) {
        toast.error(data.error ?? "Upload failed.");
        return;
      }

      setAssets((prev) => [data.asset as MediaAsset, ...prev]);
      onSelect(data.asset);
      setOpen(false);
      toast.success("Uploaded and selected.");
    } catch {
      toast.error("Network error during upload.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="secondary" size="sm" onClick={() => setOpen(true)}>
          {bucket === "resumes" ? (
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{selected ? "Change Asset" : label}</span>
        </Button>

        {selected ? (
          <button
            type="button"
            onClick={() => onSelect(null)}
            className="font-mono text-xs text-danger hover:underline"
          >
            Clear
          </button>
        ) : null}
      </div>

      {selected ? (
        <div className="flex items-center gap-3 border border-border-subtle bg-bg-primary p-2.5">
          {selected.mime_type.startsWith("image/") ? (
            <div className="relative h-12 w-16 shrink-0 overflow-hidden border border-border-subtle">
              <Image
                src={selected.public_url}
                alt={selected.alt_text || selected.file_name}
                fill
                sizes="64px"
                className="object-cover"
              />
            </div>
          ) : (
            <FileText className="h-6 w-6 shrink-0 text-accent-lime" aria-hidden="true" />
          )}
          <div className="min-w-0">
            <p className="truncate font-mono text-xs text-text-primary">{selected.file_name}</p>
            <p className="truncate font-mono text-[10px] text-text-secondary">
              {selected.alt_text || selected.storage_path}
            </p>
          </div>
        </div>
      ) : null}

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={label}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div className="flex max-h-[85vh] w-full max-w-3xl flex-col border border-border-subtle bg-bg-secondary">
            <div className="flex items-center justify-between border-b border-border-subtle px-5 py-4">
              <p className="font-mono text-xs uppercase tracking-wider text-accent-lime">
                {label} ({bucket})
              </p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close media picker"
                className="text-text-secondary hover:text-text-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center justify-between border-b border-border-subtle bg-bg-primary px-5 py-3">
              <p className="font-mono text-[11px] text-text-secondary">
                Choose an existing file or upload a new one directly.
              </p>
              <label className="inline-flex cursor-pointer items-center gap-1.5 border border-accent-lime bg-accent-lime/10 px-3 py-1.5 font-mono text-xs text-accent-lime hover:bg-accent-lime hover:text-bg-primary">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{uploading ? "Uploading..." : "Quick Upload"}</span>
                <input
                  ref={fileRef}
                  type="file"
                  className="hidden"
                  disabled={uploading}
                  accept={
                    bucket === "media"
                      ? "image/jpeg,image/png,image/webp,image/gif"
                      : "application/pdf"
                  }
                  onChange={handleQuickUpload}
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3 overflow-y-auto p-5 sm:grid-cols-3">
              {filtered.length === 0 ? (
                <p className="col-span-full py-10 text-center font-mono text-xs text-text-secondary">
                  No files in the &ldquo;{bucket}&rdquo; bucket yet. Use Quick Upload above.
                </p>
              ) : (
                filtered.map((asset) => {
                  const isSelected = asset.id === selectedId;
                  return (
                    <button
                      key={asset.id}
                      type="button"
                      onClick={() => {
                        onSelect(asset);
                        setOpen(false);
                      }}
                      className={cn(
                        "flex flex-col border text-left transition-colors",
                        isSelected
                          ? "border-accent-lime bg-accent-lime/10"
                          : "border-border-subtle bg-bg-primary hover:border-accent-lime"
                      )}
                    >
                      <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden bg-bg-secondary">
                        {asset.mime_type.startsWith("image/") ? (
                          <Image
                            src={asset.public_url}
                            alt={asset.alt_text || asset.file_name}
                            fill
                            sizes="240px"
                            className="object-cover"
                          />
                        ) : (
                          <FileText className="h-7 w-7 text-accent-lime" aria-hidden="true" />
                        )}
                      </div>
                      <span className="truncate p-2 font-mono text-[11px] text-text-primary">
                        {asset.file_name}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}