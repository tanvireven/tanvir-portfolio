import { z } from "zod";
import { optionalUrlSchema } from "@/lib/validations";

const optionalDateSchema = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v && v.length > 0 ? v : null))
  .refine(
    (v) => v === null || /^\d{4}-\d{2}-\d{2}$/.test(v),
    "Date must follow YYYY-MM-DD format."
  );

const optionalText = (maxLen: number) =>
  z
    .string()
    .trim()
    .max(maxLen)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null));

export const experienceSchema = z.object({
  organization: z.string().trim().min(2, "Organization is required.").max(140),
  roleTitle: z.string().trim().min(2, "Role title is required.").max(140),
  type: z.enum(["employment", "internship", "leadership", "milestone"]),
  location: optionalText(140),
  displayPeriod: optionalText(80),
  startDate: optionalDateSchema,
  endDate: optionalDateSchema,
  isCurrent: z.boolean().default(false),
  summary: z.string().trim().min(10, "Summary must be at least 10 characters.").max(2000),
  highlights: z.array(z.string().trim().min(1).max(300)).max(15).default([]),
  isPublished: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

export const educationSchema = z.object({
  institution: z.string().trim().min(2, "Institution is required.").max(160),
  degree: z.string().trim().min(2, "Degree is required.").max(160),
  fieldOfStudy: optionalText(140),
  location: optionalText(140),
  displayPeriod: optionalText(80),
  startDate: optionalDateSchema,
  endDate: optionalDateSchema,
  summary: optionalText(2000),
  isPublished: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

export const certificationSchema = z.object({
  title: z.string().trim().min(2, "Certification title is required.").max(160),
  issuer: z.string().trim().min(2, "Issuer is required.").max(140),
  displayPeriod: optionalText(80),
  issueDate: optionalDateSchema,
  credentialId: optionalText(120),
  credentialUrl: optionalUrlSchema,
  isPublished: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

export type ExperiencePayload = z.input<typeof experienceSchema>;
export type EducationPayload = z.input<typeof educationSchema>;
export type CertificationPayload = z.input<typeof certificationSchema>;