import { z } from "zod";
import { slugSchema } from "@/lib/validations";

export const proficiencyLabelSchema = z.enum([
  "Learning",
  "Familiar",
  "Working Knowledge",
  "Proficient",
]);

export const skillGroupSchema = z.object({
  name: z.string().trim().min(2, "Group name must be at least 2 characters.").max(80),
  slug: slugSchema,
  description: z
    .string()
    .trim()
    .max(240)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

export const skillSchema = z.object({
  groupId: z.string().uuid("Select a valid skill group."),
  name: z.string().trim().min(1, "Skill name is required.").max(80),
  proficiencyLabel: proficiencyLabelSchema,
  isFeatured: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

export type SkillGroupPayload = z.input<typeof skillGroupSchema>;
export type SkillPayload = z.input<typeof skillSchema>;