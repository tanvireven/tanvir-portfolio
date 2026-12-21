import { requireAdmin } from "@/lib/supabase/admin-guard";
import { createClient } from "@/lib/supabase/server";
import type { SkillGroupWithSkills, SkillRow } from "@/types/domain";

export async function getSkillGroupsWithSkills(): Promise<SkillGroupWithSkills[]> {
  const supabase = await createClient();

  const [groupsRes, skillsRes] = await Promise.all([
    supabase
      .from("skill_groups")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true }),
    supabase
      .from("skills")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true }),
  ]);

  const byGroup = new Map<string, SkillRow[]>();
  for (const skill of skillsRes.data ?? []) {
    const list = byGroup.get(skill.group_id) ?? [];
    list.push(skill);
    byGroup.set(skill.group_id, list);
  }

  return (groupsRes.data ?? []).map((group) => ({
    ...group,
    skills: byGroup.get(group.id) ?? [],
  }));
}

export async function getAdminSkillGroupsWithSkills(): Promise<SkillGroupWithSkills[]> {
  await requireAdmin();
  return getSkillGroupsWithSkills();
}

export async function getFeaturedSkills(): Promise<SkillRow[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("skills")
    .select("*")
    .eq("is_featured", true)
    .order("sort_order", { ascending: true });

  return data ?? [];
}