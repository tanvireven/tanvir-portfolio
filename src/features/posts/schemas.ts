import { z } from "zod";
import { contentStatusSchema, optionalUuidSchema, slugSchema } from "@/lib/validations";

export const postFormSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters.").max(180),
  slug: slugSchema,
  excerpt: z.string().trim().min(10, "Excerpt must be at least 10 characters.").max(400),
  contentJson: z.unknown(),
  categoryId: optionalUuidSchema,
  coverImageId: optionalUuidSchema,
  ogImageId: optionalUuidSchema,
  status: contentStatusSchema.default("draft"),
  isFeatured: z.boolean().default(false),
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
  tagIds: z.array(z.string().uuid()).default([]),
});

export type PostFormPayload = z.input<typeof postFormSchema>;

export const blogTaxonomySchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(60),
  slug: slugSchema,
});