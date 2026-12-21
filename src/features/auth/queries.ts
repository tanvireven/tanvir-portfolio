import { getAdminSession } from "@/lib/supabase/admin-guard";
import type { ContentStatus } from "@/types/database";

export interface AdminDashboardSummary {
  projects: { total: number; published: number; draft: number; archived: number };
  posts: { total: number; published: number; draft: number; archived: number };
  messages: { total: number; unread: number };
  mediaCount: number;
  skillsCount: number;
  recentProjects: Array<{
    id: string;
    title: string;
    slug: string;
    status: ContentStatus;
    updated_at: string;
  }>;
  recentPosts: Array<{
    id: string;
    title: string;
    slug: string;
    status: ContentStatus;
    updated_at: string;
  }>;
  recentMessages: Array<{
    id: string;
    sender_name: string;
    subject: string;
    status: "unread" | "read" | "archived";
    created_at: string;
  }>;
}

export async function getAdminUnreadMessageCount(): Promise<number> {
  const session = await getAdminSession();
  if (!session) return 0;

  const { count } = await session.supabase
    .from("contact_messages")
    .select("id", { count: "exact", head: true })
    .eq("status", "unread");

  return count ?? 0;
}

export async function getAdminDashboardSummary(): Promise<AdminDashboardSummary | null> {
  const session = await getAdminSession();
  if (!session) return null;

  const { supabase } = session;

  const [
    projectsAllRes,
    postsAllRes,
    messagesAllRes,
    mediaCountRes,
    skillsCountRes,
    recentProjectsRes,
    recentPostsRes,
    recentMessagesRes,
  ] = await Promise.all([
    supabase.from("projects").select("status"),
    supabase.from("posts").select("status"),
    supabase.from("contact_messages").select("status"),
    supabase.from("media_assets").select("id", { count: "exact", head: true }),
    supabase.from("skills").select("id", { count: "exact", head: true }),
    supabase
      .from("projects")
      .select("id, title, slug, status, updated_at")
      .order("updated_at", { ascending: false })
      .limit(5),
    supabase
      .from("posts")
      .select("id, title, slug, status, updated_at")
      .order("updated_at", { ascending: false })
      .limit(5),
    supabase
      .from("contact_messages")
      .select("id, sender_name, subject, status, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const projectRows = projectsAllRes.data ?? [];
  const postRows = postsAllRes.data ?? [];
  const messageRows = messagesAllRes.data ?? [];

  return {
    projects: {
      total: projectRows.length,
      published: projectRows.filter((r) => r.status === "published").length,
      draft: projectRows.filter((r) => r.status === "draft").length,
      archived: projectRows.filter((r) => r.status === "archived").length,
    },
    posts: {
      total: postRows.length,
      published: postRows.filter((r) => r.status === "published").length,
      draft: postRows.filter((r) => r.status === "draft").length,
      archived: postRows.filter((r) => r.status === "archived").length,
    },
    messages: {
      total: messageRows.length,
      unread: messageRows.filter((r) => r.status === "unread").length,
    },
    mediaCount: mediaCountRes.count ?? 0,
    skillsCount: skillsCountRes.count ?? 0,
    recentProjects: recentProjectsRes.data ?? [],
    recentPosts: recentPostsRes.data ?? [],
    recentMessages: recentMessagesRes.data ?? [],
  };
}