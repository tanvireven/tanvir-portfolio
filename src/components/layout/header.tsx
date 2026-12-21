"use client";

import { Menu, Search, Terminal, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { COMMAND_PALETTE_EVENT } from "@/components/navigation/command-palette";
import { EditorialContainer } from "@/components/shared/editorial-container";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

interface HeaderProps {
  brandName: string;
}

const SKIPPED_PREFIXES = new Set(["md", "mr", "ms", "mrs", "dr", "engr"]);

function resolveWordmark(brandName: string): string {
  const parts = brandName.trim().split(/\s+/).filter(Boolean);
  const meaningful = parts.find((part) => {
    const clean = part.toLowerCase().replace(/\./g, "");
    return !SKIPPED_PREFIXES.has(clean);
  });
  return (meaningful ?? parts[0] ?? "TANVIR").toUpperCase();
}

export function Header({ brandName }: HeaderProps) {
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

  const wordmark = resolveWordmark(brandName);

  function openCommandPalette() {
    window.dispatchEvent(new Event(COMMAND_PALETTE_EVENT));
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-bg-primary/90 backdrop-blur-md">
      <EditorialContainer className="flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          onClick={() => setOpenPath(null)}
          className="font-mono text-sm font-semibold tracking-wider text-text-primary transition-colors hover:text-accent-lime"
        >
          {wordmark}
          <span className="text-accent-lime">.DEV</span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex">
          {siteConfig.navItems.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative py-1 font-mono text-xs uppercase tracking-wider transition-colors",
                  isActive
                    ? "text-accent-lime"
                    : "text-text-secondary hover:text-text-primary"
                )}
              >
                {item.label}
                {isActive ? (
                  <motion.span
                    layoutId="nav-active-underline"
                    aria-hidden="true"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="absolute right-0 -bottom-[21px] left-0 h-[2px] bg-accent-lime"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openCommandPalette}
            aria-keyshortcuts="Control+K Meta+K"
            className="inline-flex h-9 items-center gap-2 border border-border-subtle bg-bg-secondary px-2.5 font-mono text-[11px] text-text-secondary transition-colors hover:border-accent-lime hover:text-accent-lime"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="sr-only">Open command palette </span>
            <span className="hidden sm:inline">CTRL + K</span>
          </button>

          <Link
            href="/playground"
            className="hidden h-9 items-center gap-1.5 border border-border-subtle bg-bg-secondary px-2.5 font-mono text-[11px] text-text-secondary transition-colors hover:border-accent-lime hover:text-accent-lime lg:inline-flex"
            title="Open Interactive Terminal"
          >
            <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>SHELL</span>
          </Link>

          <button
            type="button"
            onClick={() =>
              setOpenPath((prev) => (prev === pathname ? null : pathname))
            }
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-9 w-9 items-center justify-center border border-border-subtle bg-bg-secondary text-text-primary hover:border-accent-lime hover:text-accent-lime md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </EditorialContainer>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.nav
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="border-t border-border-subtle bg-bg-secondary md:hidden"
          >
            <EditorialContainer className="flex flex-col divide-y divide-border-subtle py-2">
              {siteConfig.navItems.map((item) => {
                const isActive =
                  pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpenPath(null)}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "py-3.5 font-mono text-xs uppercase tracking-wider",
                      isActive
                        ? "text-accent-lime"
                        : "text-text-secondary hover:text-text-primary"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </EditorialContainer>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}