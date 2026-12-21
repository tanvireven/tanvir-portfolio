import { z } from "zod";
import { optionalUrlSchema, optionalUuidSchema } from "@/lib/validations";

export const siteProfileUpdateSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(120),
  displayName: z.string().trim().min(2, "Display name is required.").max(80),
  headline: z.string().trim().min(4, "Headline is required.").max(180),
  shortBio: z.string().trim().min(10, "Short bio must be at least 10 characters.").max(600),
  aboutContentJson: z.unknown().nullable().optional(),
  engineeringPhilosophy: z
    .string()
    .trim()
    .max(500)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  availabilityStatus: z.string().trim().min(2).max(120),
  isAvailable: z.boolean(),
  publicEmail: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null))
    .refine((v) => v === null || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "Invalid email address."),
  location: z
    .string()
    .trim()
    .max(120)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  githubUrl: optionalUrlSchema,
  linkedinUrl: optionalUrlSchema,
  twitterUrl: optionalUrlSchema,
  tnvcoreUrl: optionalUrlSchema,
  profileImageId: optionalUuidSchema,
  resumeAssetId: optionalUuidSchema,
});

export const siteSettingsUpdateSchema = z.object({
  seoTitle: z.string().trim().min(3).max(120),
  seoDescription: z.string().trim().min(10).max(260),
  footerNote: z.string().trim().min(2).max(200),
  copyrightHolder: z.string().trim().min(2).max(80),
  homepageSections: z.object({
    show_selected_projects: z.boolean(),
    show_technical_expertise: z.boolean(),
    show_experience_preview: z.boolean(),
    show_education_preview: z.boolean(),
    show_recent_articles: z.boolean(),
    show_interactive_terminal: z.boolean(),
  }),
});

export type SiteProfileUpdatePayload = z.input<typeof siteProfileUpdateSchema>;
export type SiteSettingsUpdatePayload = z.input<typeof siteSettingsUpdateSchema>;