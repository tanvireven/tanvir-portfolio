import { ArrowUpRight, FilePlus2, FolderPlus, ImagePlus, Mail } from "lucide-react";
import Link from "next/link";
import { DashboardContentChart } from "@/components/admin/dashboard-chart";
import { buttonVariants } from "@/components/ui/button";
import { getAdminDashboardSummary } from "@/features/auth/queries";
import { requireAdmin } from "@/lib/supabase/admin-guard";

export default async function AdminDashboardPage() {
  const [{ admin }, summary] = await Promise.all([
    requireAdmin(),
    getAdminDashboardSummary(),
  ]);

  const stats = [
    {
      label: "Projects",
      primary: summary?.projects.total ?? 0,
      sub: `${summary?.projects.published ?? 0} published · ${summary?.projects.draft ?? 0} draft`,
      href: "/admin/projects",
    },
    {
      label: "Blog Posts",
      primary: summary?.posts.total ?? 0,
      sub: `${summary?.posts.published ?? 0} published · ${summary?.posts.draft ?? 0} draft`,
      href: "/admin/posts",
    },
    {
      label: "Contact Inbox",
      primary: summary?.messages.unread ?? 0,
      sub: `unread of ${summary?.messages.total ?? 0} total`,
      href: "/admin/messages",
    },
    {
      label: "Media & Stack",
      primary: summary?.mediaCount ?? 0,
      sub: `assets · ${summary?.skillsCount ?? 0} skills`,
      href: "/admin/media",
    },
  ];

  const chartData = [
    {
      category: "Projects",
      Published: summary?.projects.published ?? 0,
      Draft: summary?.projects.draft ?? 0,
      Archived: summary?.projects.archived ?? 0,
    },
    {
      category: "Blog Posts",
      Published: summary?.posts.published ?? 0,
      Draft: summary?.posts.draft ?? 0,
      Archived: summary?.posts.archived ?? 0,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header & Quick Actions */}
      <div className="flex flex-col justify-between gap-4 border-b border-border-subtle pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
            {"// CMS_OVERVIEW"}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-text-primary">
            Portfolio Dashboard
          </h1>
          <p className="mt-1 font-mono text-xs text-text-secondary">
            Active administrator: {admin.email}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href="/admin/projects/new" className={buttonVariants({ variant: "primary", size: "sm" })}>
            <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>New Project</span>
          </Link>
          <Link href="/admin/posts/new" className={buttonVariants({ variant: "secondary", size: "sm" })}>
            <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>New Article</span>
          </Link>
          <Link href="/admin/media" className={buttonVariants({ variant: "secondary", size: "sm" })}>
            <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Upload Media</span>
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="group border border-border-subtle bg-bg-secondary p-5 transition-colors hover:border-accent-lime"
          >
            <div className="flex items-center justify-between">
              <p className="font-mono text-[11px] uppercase tracking-wider text-text-secondary">
                {card.label}
              </p>
              <ArrowUpRight
                className="h-3.5 w-3.5 text-text-secondary transition-colors group-hover:text-accent-lime"
                aria-hidden="true"
              />
            </div>
            <p className="mt-3 font-display text-4xl font-semibold text-accent-lime">
              {card.primary}
            </p>
            <p className="mt-2 font-mono text-[11px] text-text-secondary">{card.sub}</p>
          </Link>
        ))}
      </div>

      {/* Content Distribution Chart + Recent Messages */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="border border-border-subtle bg-bg-secondary p-6 xl:col-span-7">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
            Content Status Distribution
          </p>
          <p className="mt-1 mb-5 text-xs text-text-secondary">
            Live database counts across publishing states (no simulated visitor metrics).
          </p>
          <DashboardContentChart data={chartData} />
        </section>

        <section className="flex flex-col justify-between border border-border-subtle bg-bg-secondary p-6 xl:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
                Recent Inquiries
              </p>
              <Link
                href="/admin/messages"
                className="font-mono text-[11px] text-text-secondary hover:text-accent-lime"
              >
                Open Inbox →
              </Link>
            </div>

            {(summary?.recentMessages ?? []).length === 0 ? (
              <p className="mt-6 font-mono text-xs text-text-secondary">
                No contact messages yet.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-border-subtle">
                {(summary?.recentMessages ?? []).map((msg) => (
                  <li key={msg.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-medium text-text-primary">
                        {msg.sender_name}
                      </span>
                      <span
                        className={
                          msg.status === "unread"
                            ? "border border-accent-lime/50 bg-accent-lime/10 px-1.5 py-0.5 font-mono text-[10px] uppercase text-accent-lime"
                            : "font-mono text-[10px] uppercase text-text-secondary"
                        }
                      >
                        {msg.status}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-text-secondary">{msg.subject}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <Link
            href="/admin/messages"
            className="mt-6 inline-flex items-center gap-2 border-t border-border-subtle pt-4 font-mono text-xs text-accent-lime hover:underline"
          >
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Manage Contact Messages</span>
          </Link>
        </section>
      </div>

      {/* Recently Updated Content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="border border-border-subtle bg-bg-secondary p-6">
          <div className="flex items-center justify-between border-b border-border-subtle pb-3">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
              Recently Updated Projects
            </p>
            <Link
              href="/admin/projects"
              className="font-mono text-[11px] text-text-secondary hover:text-accent-lime"
            >
              View All →
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-border-subtle">
            {(summary?.recentProjects ?? []).map((project) => (
              <li key={project.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <Link
                    href={`/admin/projects/${project.id}/edit`}
                    className="block truncate text-sm font-medium text-text-primary hover:text-accent-lime"
                  >
                    {project.title}
                  </Link>
                  <span className="font-mono text-[10px] uppercase text-text-secondary">
                    {project.status}
                  </span>
                </div>
                <Link
                  href={`/admin/projects/${project.id}/edit`}
                  className="shrink-0 font-mono text-xs text-accent-lime hover:underline"
                >
                  Edit
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="border border-border-subtle bg-bg-secondary p-6">
          <div className="flex items-center justify-between border-b border-border-subtle pb-3">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
              Recently Updated Articles
            </p>
            <Link
              href="/admin/posts"
              className="font-mono text-[11px] text-text-secondary hover:text-accent-lime"
            >
              View All →
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-border-subtle">
            {(summary?.recentPosts ?? []).map((post) => (
              <li key={post.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <Link
                    href={`/admin/posts/${post.id}/edit`}
                    className="block truncate text-sm font-medium text-text-primary hover:text-accent-lime"
                  >
                    {post.title}
                  </Link>
                  <span className="font-mono text-[10px] uppercase text-text-secondary">
                    {post.status}
                  </span>
                </div>
                <Link
                  href={`/admin/posts/${post.id}/edit`}
                  className="shrink-0 font-mono text-xs text-accent-lime hover:underline"
                >
                  Edit
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}