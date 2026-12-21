import { z } from "zod";
import {
  contentStatusSchema,
  optionalUrlSchema,
  optionalUuidSchema,
  slugSchema,
} from "@/lib/validations";

export const projectStageSchema = z.enum([
  "in_progress",
  "completed",
  "maintained",
  "archived",
]);

export const projectGalleryInputSchema = z.object({
  mediaAssetId: z.string().uuid("Invalid gallery media asset ID."),
  caption: z
    .string()
    .trim()
    .max(240, "Caption must be 240 characters or fewer.")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
});

export const projectFormSchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters.").max(160),
  slug: slugSchema,
  shortDescription: z
    .string()
    .trim()
    .min(10, "Short description must be at least 10 characters.")
    .max(400),
  overviewJson: z.unknown().nullable().optional(),
  problemStatement: z
    .string()
    .trim()
    .max(5000)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  solutionSummary: z
    .string()
    .trim()
    .max(5000)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  architectureNotes: z
    .string()
    .trim()
    .max(10000)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  features: z.array(z.string().trim().min(1).max(240)).max(30).default([]),
  challenges: z
    .string()
    .trim()
    .max(5000)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  lessonsLearned: z
    .string()
    .trim()
    .max(5000)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  categoryId: optionalUuidSchema,
  coverImageId: optionalUuidSchema,
  ogImageId: optionalUuidSchema,
  githubUrl: optionalUrlSchema,
  liveUrl: optionalUrlSchema,
  projectStage: projectStageSchema.default("completed"),
  status: contentStatusSchema.default("draft"),
  isFeatured: z.boolean().default(false),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  seoTitle: z
    .string()
    .trim()
    .max(120)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  seoDescription: z
    .string()
    .trim()
    .max(260)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  technologyIds: z.array(z.string().uuid()).default([]),
  gallery: z.array(projectGalleryInputSchema).max(20).default([]),
});

export type ProjectFormPayload = z.input<typeof projectFormSchema>;

export const taxonomyNameSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(80),
  slug: slugSchema,
  description: z
    .string()
    .trim()
    .max(240)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
});

export const technologySchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(60),
  slug: slugSchema,
  category: z
    .string()
    .trim()
    .max(60)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
});