import { z } from "zod";

export const mediaBucketSchema = z.enum(["media", "resumes"]);

export const updateMediaAltSchema = z.object({
  id: z.string().uuid("Invalid media asset ID."),
  altText: z.string().trim().max(240, "Alt text must be 240 characters or fewer."),
});

export const deleteMediaSchema = z.object({
  id: z.string().uuid("Invalid media asset ID."),
});