// @vitest-environment node
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { UnauthorizedAdminError } from "@/lib/supabase/admin-guard";

const requireAdminActionMock = vi.fn();
const createClientMock = vi.fn();

vi.mock("@/lib/supabase/admin-guard", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/supabase/admin-guard")>();
  return {
    ...actual,
    requireAdminAction: (...args: unknown[]) => requireAdminActionMock(...args),
  };
});

vi.mock("@/lib/supabase/server", () => ({
  createClient: () => createClientMock(),
}));

vi.mock("@/config/env", () => ({
  getServerEnv: () => ({
    NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
    NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "test-anon-key",
    CONTACT_RATE_LIMIT_SALT: "test-salt-value-at-least-16-chars",
  }),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

import { POST as mediaUploadPost } from "@/app/api/admin/media/upload/route";
import { POST as contactPost } from "@/app/api/contact/route";

describe("POST /api/admin/media/upload — Auth & File Security", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects unauthenticated requests with 401", async () => {
    requireAdminActionMock.mockRejectedValueOnce(new UnauthorizedAdminError());

    const formData = new FormData();
    const request = new NextRequest("http://localhost:3000/api/admin/media/upload", {
      method: "POST",
      body: formData,
    });

    const response = await mediaUploadPost(request);
    expect(response.status).toBe(401);
  });

  it("rejects unsupported MIME types (e.g. SVG / executable scripts)", async () => {
    requireAdminActionMock.mockResolvedValueOnce({
      admin: { id: "admin-uuid" },
      supabase: {},
    });

    const svgFile = new File(["<svg onload='alert(1)'></svg>"], "xss.svg", {
      type: "image/svg+xml",
    });
    const formData = new FormData();
    formData.append("file", svgFile);
    formData.append("bucket", "media");

    const request = new NextRequest("http://localhost:3000/api/admin/media/upload", {
      method: "POST",
      body: formData,
    });

    const response = await mediaUploadPost(request);
    const json = (await response.json()) as { ok: boolean; error: string };
    expect(response.status).toBe(400);
    expect(json.ok).toBe(false);
  });

  it("rejects spoofed magic bytes claiming to be PNG", async () => {
    requireAdminActionMock.mockResolvedValueOnce({
      admin: { id: "admin-uuid" },
      supabase: {},
    });

    const fakePng = new File(["not-actually-a-png-file-payload"], "fake.png", {
      type: "image/png",
    });
    const formData = new FormData();
    formData.append("file", fakePng);
    formData.append("bucket", "media");

    const request = new NextRequest("http://localhost:3000/api/admin/media/upload", {
      method: "POST",
      body: formData,
    });

    const response = await mediaUploadPost(request);
    const json = (await response.json()) as { ok: boolean; error: string };
    expect(response.status).toBe(400);
    expect(json.error).toMatch(/do not match/i);
  });

  it("accepts a valid PNG upload and persists metadata", async () => {
    const uploadMock = vi.fn().mockResolvedValue({ error: null });
    const singleMock = vi.fn().mockResolvedValue({
      data: { id: "asset-1", file_name: "ok.png", public_url: "https://cdn/ok.png" },
      error: null,
    });

    requireAdminActionMock.mockResolvedValueOnce({
      admin: { id: "admin-uuid" },
      supabase: {
        storage: {
          from: () => ({
            upload: uploadMock,
            getPublicUrl: () => ({ data: { publicUrl: "https://cdn/ok.png" } }),
          }),
        },
        from: () => ({
          insert: () => ({
            select: () => ({ single: singleMock }),
          }),
        }),
      },
    });

    // Valid PNG magic header bytes + padding
    const pngBytes = new Uint8Array([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
    ]);
    const validPng = new File([pngBytes], "ok.png", { type: "image/png" });
    const formData = new FormData();
    formData.append("file", validPng);
    formData.append("bucket", "media");
    formData.append("altText", "Architecture diagram");

    const request = new NextRequest("http://localhost:3000/api/admin/media/upload", {
      method: "POST",
      body: formData,
    });

    const response = await mediaUploadPost(request);
    expect(response.status).toBe(201);
    expect(uploadMock).toHaveBeenCalledTimes(1);
  });
});

describe("POST /api/contact — Validation, Honeypot & Rate Limiting", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("silently drops honeypot spam without writing to PostgreSQL", async () => {
    const request = new NextRequest("http://localhost:3000/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        senderName: "Spam Bot",
        senderEmail: "bot@spam.example",
        subject: "Buy links",
        message: "Automated message longer than ten characters.",
        website: "https://spam-trap.example",
      }),
    });

    const response = await contactPost(request);
    expect(response.status).toBe(200);
    expect(createClientMock).not.toHaveBeenCalled();
  });

  it("returns 429 when sliding-window rate limit is exceeded", async () => {
    createClientMock.mockResolvedValueOnce({
      rpc: vi.fn().mockResolvedValue({ data: true, error: null }),
    });

    const request = new NextRequest("http://localhost:3000/api/contact", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "203.0.113.42",
      },
      body: JSON.stringify({
        senderName: "Real User",
        senderEmail: "user@example.com",
        subject: "Repeated Submission",
        message: "Testing the sliding window rate limiter behavior cleanly.",
        website: "",
      }),
    });

    const response = await contactPost(request);
    expect(response.status).toBe(429);
  });
});