"use client";

import {
  Briefcase,
  Cpu,
  ExternalLink,
  FileText,
  FolderKanban,
  GraduationCap,
  Image as ImageIcon,
  LayoutDashboard,
  Mail,
  Menu,
  Settings,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LogoutButton } from "@/components/admin/logout-button";
import { cn } from "@/lib/utils";

interface AdminSidebarProps {
  adminEmail: string;
  unreadMessages: number;
}

export function AdminSidebar({ adminEmail, unreadMessages }: AdminSidebarProps) {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const mobileOpen = openPath === pathname;

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenPath(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const navItems = [
    { label: "Overview", href: "/admin", icon: LayoutDashboard, exact: true },
    { label: "Projects", href: "/admin/projects", icon: FolderKanban },
    { label: "Blog Posts", href: "/admin/posts", icon: FileText },
    { label: "Media Library", href: "/admin/media", icon: ImageIcon },
    { label: "Skills & Stack", href: "/admin/skills", icon: Cpu },
    { label: "Experience", href: "/admin/experience", icon: Briefcase },
    { label: "Education & Certs", href: "/admin/education", icon: GraduationCap },
    {
      label: "Messages",
      href: "/admin/messages",
      icon: Mail,
      badge: unreadMessages > 0 ? unreadMessages : undefined,
    },
    { label: "Site Settings", href: "/admin/settings", icon: Settings },
  ];

  const renderLinks = () => (
    <nav aria-label="Admin navigation" className="flex-1 space-y-1 p-3">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpenPath(null)}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex items-center justify-between border px-3 py-2.5 font-mono text-xs transition-colors",
              isActive
                ? "border-accent-lime bg-accent-lime/10 text-accent-lime"
                : "border-transparent text-text-secondary hover:border-border-subtle hover:bg-surface-elevated hover:text-text-primary"
            )}
          >
            <span className="flex items-center gap-2.5">
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </span>
            {item.badge ? (
              <span className="bg-accent-lime px-1.5 py-0.5 font-mono text-[10px] font-semibold text-bg-primary">
                {item.badge}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Mobile Header Bar */}
      <div className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border-subtle bg-bg-secondary px-4 lg:hidden">
        <Link href="/admin" className="font-mono text-xs font-semibold uppercase tracking-wider">
          TANVIR<span className="text-accent-lime">.CMS</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="inline-flex h-8 items-center gap-1 border border-border-subtle px-2.5 font-mono text-[11px] text-text-secondary hover:text-accent-lime"
          >
            <span>Site</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setOpenPath((prev) => (prev === pathname ? null : pathname))}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close admin menu" : "Open admin menu"}
            className="inline-flex h-8 w-8 items-center justify-center border border-border-subtle bg-bg-primary text-text-primary"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 top-14 z-40 flex flex-col overflow-y-auto border-t border-border-subtle bg-bg-secondary lg:hidden">
          {renderLinks()}
          <div className="border-t border-border-subtle p-4">
            <p className="mb-3 truncate font-mono text-[11px] text-text-secondary">{adminEmail}</p>
            <LogoutButton />
          </div>
        </div>
      ) : null}

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border-subtle bg-bg-secondary lg:flex">
        <div className="flex h-16 items-center justify-between border-b border-border-subtle px-5">
          <Link
            href="/admin"
            className="font-mono text-sm font-semibold uppercase tracking-wider text-text-primary"
          >
            TANVIR<span className="text-accent-lime">.CMS</span>
          </Link>
          <Link
            href="/"
            target="_blank"
            rel="noreferrer"
            title="Open Public Site"
            className="inline-flex items-center gap-1 font-mono text-[11px] text-text-secondary hover:text-accent-lime"
          >
            <span>Site</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>

        {renderLinks()}

        <div className="border-t border-border-subtle p-4">
          <p className="mb-1 font-mono text-[10px] uppercase tracking-wider text-text-secondary">
            Owner Session
          </p>
          <p className="mb-3 truncate font-mono text-xs text-text-primary">{adminEmail}</p>
          <LogoutButton />
        </div>
      </aside>
    </>
  );
}