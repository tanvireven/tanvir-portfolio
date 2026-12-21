import { describe, expect, it } from "vitest";
import { extractHeadingsFromTiptap } from "@/components/blog/tiptap-renderer";
import {
  loginSchema,
  resetPasswordSchema,
  safeInternalPath,
} from "@/features/auth/schemas";
import { contactFormSchema } from "@/features/contact/schemas";
import { postFormSchema } from "@/features/posts/schemas";
import { projectFormSchema } from "@/features/projects/schemas";
import {
  estimateReadingTimeMinutes,
  optionalUrlSchema,
  slugify,
  slugSchema,
} from "@/lib/validations";
import { formatRecordPeriod, parseSocialLinks, parseStringArray } from "@/types/domain";

describe("Validation & Slug Utilities", () => {
  it("normalizes titles into clean URL slugs", () => {
    expect(slugify("LibraX — University LMS (PHP 8)")).toBe("librax-university-lms-php-8");
    expect(slugify("  Next.js 16 & Supabase!  ")).toBe("nextjs-16-supabase");
  });

  it("rejects malformed slugs", () => {
    expect(slugSchema.safeParse("valid-slug-01").success).toBe(true);
    expect(slugSchema.safeParse("Invalid_Slug").success).toBe(false);
    expect(slugSchema.safeParse("-leading-hyphen").success).toBe(false);
  });

  it("validates optional URLs and rejects javascript: protocol", () => {
    expect(optionalUrlSchema.parse("")).toBeNull();
    expect(optionalUrlSchema.parse("https://github.com/tanvireven")).toBe(
      "https://github.com/tanvireven"
    );
    expect(optionalUrlSchema.safeParse("javascript:alert(1)").success).toBe(false);
  });

  it("estimates reading time accurately from Tiptap JSON", () => {
    const words450 = Array.from({ length: 450 }, () => "engineering").join(" ");
    const doc = {
      type: "doc",
      content: [{ type: "paragraph", content: [{ type: "text", text: words450 }] }],
    };
    expect(estimateReadingTimeMinutes(doc)).toBe(3);
    expect(estimateReadingTimeMinutes(null)).toBe(1);
  });

  it("extracts deduplicated H2 and H3 headings for blog Table of Contents", () => {
    const doc = {
      type: "doc",
      content: [
        { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Overview" }] },
        { type: "heading", attrs: { level: 3 }, content: [{ type: "text", text: "Overview" }] },
        { type: "heading", attrs: { level: 4 }, content: [{ type: "text", text: "Ignored H4" }] },
      ],
    };
    expect(extractHeadingsFromTiptap(doc)).toEqual([
      { id: "overview", text: "Overview", level: 2 },
      { id: "overview-1", text: "Overview", level: 3 },
    ]);
  });
});

describe("Auth Schemas & Open-Redirect Protection", () => {
  it("prevents external and protocol-relative redirect targets", () => {
    expect(safeInternalPath("/admin/projects")).toBe("/admin/projects");
    expect(safeInternalPath("https://evil.example/phish")).toBe("/admin");
    expect(safeInternalPath("//evil.example")).toBe("/admin");
    expect(safeInternalPath("/\\evil.example")).toBe("/admin");
    expect(safeInternalPath(undefined)).toBe("/admin");
  });

  it("enforces login and password reset constraints", () => {
    expect(
      loginSchema.safeParse({ email: "admin@example.com", password: "short" }).success
    ).toBe(false);
    expect(
      resetPasswordSchema.safeParse({
        password: "StrongPassword123!",
        confirmPassword: "MismatchPassword!",
      }).success
    ).toBe(false);
  });
});

describe("Contact, Project & Post Schemas", () => {
  it("validates contact submissions strictly", () => {
    const valid = contactFormSchema.safeParse({
      senderName: "Recruiter Name",
      senderEmail: "recruiter@company.com",
      subject: "Backend Engineer Opportunity",
      message: "We reviewed your LibraX case study and would like to schedule an interview.",
      website: "",
    });
    expect(valid.success).toBe(true);

    const tooShort = contactFormSchema.safeParse({
      senderName: "A",
      senderEmail: "not-an-email",
      subject: "Hi",
      message: "short",
    });
    expect(tooShort.success).toBe(false);
  });

  it("validates project and post payloads", () => {
    const projectRes = projectFormSchema.safeParse({
      title: "LibraX LMS",
      slug: "librax-lms",
      shortDescription: "University library system with ACID circulation and RBAC.",
      githubUrl: "https://github.com/tanvireven/librax-library-management-php",
      liveUrl: "",
      status: "published",
      projectStage: "completed",
      isFeatured: true,
      sortOrder: 1,
    });
    expect(projectRes.success).toBe(true);

    const postRes = postFormSchema.safeParse({
      title: "PostgreSQL RLS Patterns",
      slug: "postgresql-rls-patterns",
      excerpt: "Practical guide to enforcing Row Level Security with Supabase and Next.js.",
      contentJson: { type: "doc", content: [] },
      status: "draft",
    });
    expect(postRes.success).toBe(true);
  });
});

describe("Domain Helpers", () => {
  it("parses JSONB arrays, social links, and timeline periods safely", () => {
    expect(parseStringArray(["A", "", 123, "B"])).toEqual(["A", "B"]);
    expect(parseSocialLinks({ github: " https://github.com/tanvireven ", empty: "" })).toEqual({
      github: "https://github.com/tanvireven",
    });
    expect(
      formatRecordPeriod({
        display_period: "2025–2026",
        start_date: null,
        end_date: null,
      })
    ).toBe("2025–2026");
  });
});