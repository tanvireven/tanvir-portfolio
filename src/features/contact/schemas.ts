import { z } from "zod";

export const contactFormSchema = z.object({
  senderName: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(120, "Name must be 120 characters or fewer."),
  senderEmail: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(254, "Email address is too long."),
  subject: z
    .string()
    .trim()
    .min(2, "Subject must be at least 2 characters.")
    .max(180, "Subject must be 180 characters or fewer."),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters.")
    .max(5000, "Message must be 5000 characters or fewer."),
  // Honeypot field: real visitors never see or fill this.
  website: z.string().max(200).optional().default(""),
});

export type ContactFormInput = z.infer<typeof contactFormSchema>;