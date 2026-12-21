import { requireAdmin } from "@/lib/supabase/admin-guard";
import { createClient } from "@/lib/supabase/server";
import {
  type CertificationRow,
  type EducationRow,
  type ExperienceItem,
  parseStringArray,
} from "@/types/domain";

export async function getPublicExperiences(): Promise<ExperienceItem[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("experiences")
    .select("*")
    .eq("is_published", true)
    .order("sort_order", { ascending: true });

  return (data ?? []).map((row) => ({
    ...row,
    highlights: parseStringArray(row.highlights),
  }));
}

export async function getAdminExperiences(): Promise<ExperienceItem[]> {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("experiences")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  return (data ?? []).map((row) => ({
    ...row,
    highlights: parseStringArray(row.highlights),
  }));
}

export async function getPublicEducation(): Promise<EducationRow[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("education")
    .select("*")
    .eq("is_published", true)
    .order("sort_order", { ascending: true });

  return data ?? [];
}

export async function getAdminEducation(): Promise<EducationRow[]> {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("education")
    .select("*")
    .order("sort_order", { ascending: true });

  return data ?? [];
}

export async function getPublicCertifications(): Promise<CertificationRow[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("certifications")
    .select("*")
    .eq("is_published", true)
    .order("sort_order", { ascending: true });

  return data ?? [];
}

export async function getAdminCertifications(): Promise<CertificationRow[]> {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("certifications")
    .select("*")
    .order("sort_order", { ascending: true });

  return data ?? [];
}