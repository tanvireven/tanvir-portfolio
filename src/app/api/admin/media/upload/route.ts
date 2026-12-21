import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { requireAdminAction, UnauthorizedAdminError } from "@/lib/supabase/admin-guard";
import { slugify } from "@/lib/validations";

const ALLOWED_IMAGE_MIMES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

function hasValidMagicBytes(bytes: Uint8Array, mimeType: string): boolean {
  if (bytes.length < 12) return false;
  switch (mimeType) {
    case "image/jpeg":
      return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case "image/png":
      return (
        bytes[0] === 0x89 &&
        bytes[1] === 0x50 &&
        bytes[2] === 0x4e &&
        bytes[3] === 0x47
      );
    case "image/gif":
      return bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46;
    case "image/webp":
      return (
        bytes[0] === 0x52 &&
        bytes[1] === 0x49 &&
        bytes[2] === 0x46 &&
        bytes[3] === 0x46 &&
        bytes[8] === 0x57 &&
        bytes[9] === 0x45 &&
        bytes[10] === 0x42 &&
        bytes[11] === 0x50
      );
    case "application/pdf":
      return (
        bytes[0] === 0x25 &&
        bytes[1] === 0x50 &&
        bytes[2] === 0x44 &&
        bytes[3] === 0x46
      );
    default:
      return false;
  }
}

function extensionForMime(mimeType: string): string {
  switch (mimeType) {
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/gif":
      return "gif";
    case "application/pdf":
      return "pdf";
    default:
      return "bin";
  }
}

export async function POST(request: NextRequest) {
  try {
    const { supabase, admin } = await requireAdminAction();
    const formData = await request.formData();

    const fileEntry = formData.get("file");
    const rawBucket = String(formData.get("bucket") ?? "media");
    const rawFolder = String(formData.get("folder") ?? "uploads");
    const altText = String(formData.get("altText") ?? "").trim().slice(0, 240);

    if (!(fileEntry instanceof File)) {
      return NextResponse.json({ ok: false, error: "No file provided." }, { status: 400 });
    }

    const bucket: "media" | "resumes" = rawBucket === "resumes" ? "resumes" : "media";
    const mimeType = fileEntry.type;

    if (bucket === "media") {
      if (!ALLOWED_IMAGE_MIMES.has(mimeType)) {
        return NextResponse.json(
          { ok: false, error: "Only JPEG, PNG, WebP, and GIF images are allowed." },
          { status: 400 }
        );
      }
      if (fileEntry.size === 0 || fileEntry.size > MAX_IMAGE_BYTES) {
        return NextResponse.json(
          { ok: false, error: "Image must be between 1 byte and 5 MB." },
          { status: 400 }
        );
      }
    } else {
      if (mimeType !== "application/pdf") {
        return NextResponse.json(
          { ok: false, error: "Resume uploads must be a PDF file." },
          { status: 400 }
        );
      }
      if (fileEntry.size === 0 || fileEntry.size > MAX_PDF_BYTES) {
        return NextResponse.json(
          { ok: false, error: "PDF file must be between 1 byte and 10 MB." },
          { status: 400 }
        );
      }
    }

    const arrayBuffer = await fileEntry.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);

    if (!hasValidMagicBytes(bytes, mimeType)) {
      return NextResponse.json(
        { ok: false, error: "File contents do not match the declared file type." },
        { status: 400 }
      );
    }

    const now = new Date();
    const year = now.getUTCFullYear();
    const month = String(now.getUTCMonth() + 1).padStart(2, "0");
    const safeFolder = slugify(rawFolder) || "uploads";
    const baseName = slugify(fileEntry.name.replace(/\.[^.]+$/, "")) || "asset";
    const ext = extensionForMime(mimeType);
    const storagePath = `${safeFolder}/${year}/${month}/${randomUUID().slice(0, 8)}-${baseName}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(storagePath, bytes, {
        contentType: mimeType,
        cacheControl: "31536000",
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { ok: false, error: `Storage upload failed: ${uploadError.message}` },
        { status: 500 }
      );
    }

    const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(storagePath);

    const { data: asset, error: insertError } = await supabase
      .from("media_assets")
      .insert({
        bucket,
        storage_path: storagePath,
        public_url: urlData.publicUrl,
        file_name: fileEntry.name,
        mime_type: mimeType,
        file_size: fileEntry.size,
        alt_text: altText || baseName.replace(/-/g, " "),
        uploaded_by: admin.id,
      })
      .select("*")
      .single();

    if (insertError || !asset) {
      // Roll back uploaded storage object if DB insert fails
      await supabase.storage.from(bucket).remove([storagePath]);
      return NextResponse.json(
        { ok: false, error: insertError?.message ?? "Failed to record media metadata." },
        { status: 500 }
      );
    }

    revalidatePath("/admin/media");
    return NextResponse.json({ ok: true, asset }, { status: 201 });
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: 401 });
    }
    console.error("Media upload error:", err);
    return NextResponse.json({ ok: false, error: "Unexpected upload failure." }, { status: 500 });
  }
}