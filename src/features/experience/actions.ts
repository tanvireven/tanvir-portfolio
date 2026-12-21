"use server";

import { revalidatePath } from "next/cache";
import {
  type CertificationPayload,
  certificationSchema,
  type EducationPayload,
  educationSchema,
  type ExperiencePayload,
  experienceSchema,
} from "@/features/experience/schemas";
import { requireAdminAction, UnauthorizedAdminError } from "@/lib/supabase/admin-guard";
import type { Json } from "@/types/database";

export interface TimelineActionResult {
  ok: boolean;
  message?: string;
  error?: string;
}

function revalidateTimelineRoutes() {
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/experience");
  revalidatePath("/playground");
  revalidatePath("/admin");
  revalidatePath("/admin/experience");
  revalidatePath("/admin/education");
}

// --- Experiences ---
export async function createExperienceAction(
  payload: ExperiencePayload
): Promise<TimelineActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = experienceSchema.safeParse(payload);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid experience entry." };
    }
    const v = parsed.data;

    const { error } = await supabase.from("experiences").insert({
      organization: v.organization,
      role_title: v.roleTitle,
      type: v.type,
      location: v.location,
      display_period: v.displayPeriod,
      start_date: v.startDate,
      end_date: v.endDate,
      is_current: v.isCurrent,
      summary: v.summary,
      highlights: v.highlights as Json,
      is_published: v.isPublished,
      sort_order: v.sortOrder,
    });

    if (error) return { ok: false, error: error.message };
    revalidateTimelineRoutes();
    return { ok: true, message: "Experience record added." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not create experience record." };
  }
}

export async function updateExperienceAction(
  id: string,
  payload: ExperiencePayload
): Promise<TimelineActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = experienceSchema.safeParse(payload);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid experience entry." };
    }
    const v = parsed.data;

    const { error } = await supabase
      .from("experiences")
      .update({
        organization: v.organization,
        role_title: v.roleTitle,
        type: v.type,
        location: v.location,
        display_period: v.displayPeriod,
        start_date: v.startDate,
        end_date: v.endDate,
        is_current: v.isCurrent,
        summary: v.summary,
        highlights: v.highlights as Json,
        is_published: v.isPublished,
        sort_order: v.sortOrder,
      })
      .eq("id", id);

    if (error) return { ok: false, error: error.message };
    revalidateTimelineRoutes();
    return { ok: true, message: "Experience record updated." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not update experience record." };
  }
}

export async function deleteExperienceAction(id: string): Promise<TimelineActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const { error } = await supabase.from("experiences").delete().eq("id", id);
    if (error) return { ok: false, error: error.message };
    revalidateTimelineRoutes();
    return { ok: true, message: "Experience record deleted." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not delete experience record." };
  }
}

// --- Education ---
export async function createEducationAction(
  payload: EducationPayload
): Promise<TimelineActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = educationSchema.safeParse(payload);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid education record." };
    }
    const v = parsed.data;

    const { error } = await supabase.from("education").insert({
      institution: v.institution,
      degree: v.degree,
      field_of_study: v.fieldOfStudy,
      location: v.location,
      display_period: v.displayPeriod,
      start_date: v.startDate,
      end_date: v.endDate,
      summary: v.summary,
      is_published: v.isPublished,
      sort_order: v.sortOrder,
    });

    if (error) return { ok: false, error: error.message };
    revalidateTimelineRoutes();
    return { ok: true, message: "Education record added." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not add education record." };
  }
}

export async function updateEducationAction(
  id: string,
  payload: EducationPayload
): Promise<TimelineActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = educationSchema.safeParse(payload);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid education record." };
    }
    const v = parsed.data;

    const { error } = await supabase
      .from("education")
      .update({
        institution: v.institution,
        degree: v.degree,
        field_of_study: v.fieldOfStudy,
        location: v.location,
        display_period: v.displayPeriod,
        start_date: v.startDate,
        end_date: v.endDate,
        summary: v.summary,
        is_published: v.isPublished,
        sort_order: v.sortOrder,
      })
      .eq("id", id);

    if (error) return { ok: false, error: error.message };
    revalidateTimelineRoutes();
    return { ok: true, message: "Education record updated." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not update education record." };
  }
}

export async function deleteEducationAction(id: string): Promise<TimelineActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const { error } = await supabase.from("education").delete().eq("id", id);
    if (error) return { ok: false, error: error.message };
    revalidateTimelineRoutes();
    return { ok: true, message: "Education record deleted." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not delete education record." };
  }
}

// --- Certifications ---
export async function createCertificationAction(
  payload: CertificationPayload
): Promise<TimelineActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = certificationSchema.safeParse(payload);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid certification." };
    }
    const v = parsed.data;

    const { error } = await supabase.from("certifications").insert({
      title: v.title,
      issuer: v.issuer,
      display_period: v.displayPeriod,
      issue_date: v.issueDate,
      credential_id: v.credentialId,
      credential_url: v.credentialUrl,
      is_published: v.isPublished,
      sort_order: v.sortOrder,
    });

    if (error) return { ok: false, error: error.message };
    revalidateTimelineRoutes();
    return { ok: true, message: "Certification added." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not add certification." };
  }
}

export async function updateCertificationAction(
  id: string,
  payload: CertificationPayload
): Promise<TimelineActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = certificationSchema.safeParse(payload);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid certification." };
    }
    const v = parsed.data;

    const { error } = await supabase
      .from("certifications")
      .update({
        title: v.title,
        issuer: v.issuer,
        display_period: v.displayPeriod,
        issue_date: v.issueDate,
        credential_id: v.credentialId,
        credential_url: v.credentialUrl,
        is_published: v.isPublished,
        sort_order: v.sortOrder,
      })
      .eq("id", id);

    if (error) return { ok: false, error: error.message };
    revalidateTimelineRoutes();
    return { ok: true, message: "Certification updated." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not update certification." };
  }
}

export async function deleteCertificationAction(id: string): Promise<TimelineActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const { error } = await supabase.from("certifications").delete().eq("id", id);
    if (error) return { ok: false, error: error.message };
    revalidateTimelineRoutes();
    return { ok: true, message: "Certification deleted." };
  } catch (err) {
    if (err instanceof UnauthorizedAdminError) return { ok: false, error: err.message };
    return { ok: false, error: "Could not delete certification." };
  }
}