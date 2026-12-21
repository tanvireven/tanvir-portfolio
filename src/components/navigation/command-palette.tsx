"use client";

import {
  ArrowRight,
  Download,
  FileText,
  FolderKanban,
  Mail,
  Search,
  Terminal,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export const COMMAND_PALETTE_EVENT = "open-command-palette";

interface SearchApiResponse {
  projects: Array<{ title: string; slug: string; short_description: string }>;
  posts: Array<{ title: string; slug: string; excerpt: string; reading_time_minutes: number }>;
  resumeUrl: string | null;
}

interface CommandItem {
  id: string;
  group: "Navigation" | "Projects" | "Articles" | "Quick Actions";
  title: string;
  subtitle?: string;
  keywords: string;
  icon: "route" | "project" | "post" | "terminal" | "contact" | "resume";
  action: () => void;
}

export function CommandPalette() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [data, setData] = useState<SearchApiResponse>({
    projects: [],
    posts: [],
    resumeUrl: null,
  });

  const fetchIndex = useCallback(async () => {
    if (loaded || loading) return;
    setLoading(true);
    try {
      const response = await fetch("/api/search");
      if (response.ok) {
        const json = (await response.json()) as SearchApiResponse;
        setData({
          projects: json.projects ?? [],
          posts: json.posts ?? [],
          resumeUrl: json.resumeUrl ?? null,
        });
        setLoaded(true);
      }
    } catch {
      // Keep navigation items functional even if search fetch fails
    } finally {
      setLoading(false);
    }
  }, [loaded, loading]);

  const openPalette = useCallback(() => {
    setOpen(true);
    setQuery("");
    setActiveIndex(0);
    void fetchIndex();
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [fetchIndex]);

  const closePalette = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (open) {
          closePalette();
        } else {
          openPalette();
        }
      } else if (event.key === "Escape" && open) {
        event.preventDefault();
        closePalette();
      }
    };

    const onCustomOpen = () => openPalette();

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(COMMAND_PALETTE_EVENT, onCustomOpen);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(COMMAND_PALETTE_EVENT, onCustomOpen);
    };
  }, [open, openPalette, closePalette]);

  const navigateTo = useCallback(
    (href: string) => {
      closePalette();
      router.push(href);
    },
    [closePalette, router]
  );

  const allItems = useMemo<CommandItem[]>(() => {
    const navItems: CommandItem[] = [
      {
        id: "nav-home",
        group: "Navigation",
        title: "Home",
        subtitle: "Editorial portfolio overview",
        keywords: "home landing start index",
        icon: "route",
        action: () => navigateTo("/"),
      },
      {
        id: "nav-projects",
        group: "Navigation",
        title: "Projects Archive",
        subtitle: "Engineering case studies & systems",
        keywords: "projects work portfolio case studies",
        icon: "project",
        action: () => navigateTo("/projects"),
      },
      {
        id: "nav-blog",
        group: "Navigation",
        title: "Technical Blog",
        subtitle: "Articles, architecture & database notes",
        keywords: "blog articles writing notes",
        icon: "post",
        action: () => navigateTo("/blog"),
      },
      {
        id: "nav-stack",
        group: "Navigation",
        title: "Technology Stack",
        subtitle: "Languages, frameworks, DB & IoT matrix",
        keywords: "stack skills technologies tools",
        icon: "route",
        action: () => navigateTo("/stack"),
      },
      {
        id: "nav-experience",
        group: "Navigation",
        title: "Experience & Education",
        subtitle: "Internship, leadership & B.Sc. CSE timeline",
        keywords: "experience education career timeline resume",
        icon: "route",
        action: () => navigateTo("/experience"),
      },
      {
        id: "nav-about",
        group: "Navigation",
        title: "About Tanvir Hossain",
        subtitle: "Background & engineering philosophy",
        keywords: "about bio profile background",
        icon: "route",
        action: () => navigateTo("/about"),
      },
    ];

    const quickActions: CommandItem[] = [
      {
        id: "act-terminal",
        group: "Quick Actions",
        title: "Open Interactive Terminal",
        subtitle: "Launch /playground developer shell",
        keywords: "terminal shell cli playground",
        icon: "terminal",
        action: () => navigateTo("/playground"),
      },
      {
        id: "act-contact",
        group: "Quick Actions",
        title: "Send a Message",
        subtitle: "Go to /contact inquiry form",
        keywords: "contact email hire message inquiry",
        icon: "contact",
        action: () => navigateTo("/contact"),
      },
      ...(data.resumeUrl
        ? [
            {
              id: "act-resume",
              group: "Quick Actions" as const,
              title: "Download Resume PDF",
              subtitle: "Open latest CV in a new tab",
              keywords: "resume cv pdf download",
              icon: "resume" as const,
              action: () => {
                closePalette();
                window.open(data.resumeUrl as string, "_blank", "noopener,noreferrer");
              },
            },
          ]
        : []),
    ];

    const projectItems: CommandItem[] = data.projects.map((project) => ({
      id: `prj-${project.slug}`,
      group: "Projects",
      title: project.title,
      subtitle: project.short_description,
      keywords: `${project.title} ${project.slug} ${project.short_description}`,
      icon: "project",
      action: () => navigateTo(`/projects/${project.slug}`),
    }));

    const postItems: CommandItem[] = data.posts.map((post) => ({
      id: `post-${post.slug}`,
      group: "Articles",
      title: post.title,
      subtitle: `${post.reading_time_minutes} min read — ${post.excerpt}`,
      keywords: `${post.title} ${post.slug} ${post.excerpt}`,
      icon: "post",
      action: () => navigateTo(`/blog/${post.slug}`),
    }));

    return [...quickActions, ...navItems, ...projectItems, ...postItems];
  }, [data, navigateTo, closePalette]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems;
    return allItems.filter((item) =>
      `${item.title} ${item.subtitle ?? ""} ${item.keywords}`.toLowerCase().includes(q)
    );
  }, [allItems, query]);

  const clampedIndex = Math.min(activeIndex, Math.max(0, filteredItems.length - 1));

  function handleInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (filteredItems.length === 0) return;
      setActiveIndex((prev) => (prev + 1) % filteredItems.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (filteredItems.length === 0) return;
      setActiveIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const target = filteredItems[clampedIndex];
      if (target) target.action();
    }
  }

  function renderIcon(kind: CommandItem["icon"]) {
    switch (kind) {
      case "project":
        return <FolderKanban className="h-4 w-4 shrink-0" aria-hidden="true" />;
      case "post":
        return <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />;
      case "terminal":
        return <Terminal className="h-4 w-4 shrink-0" aria-hidden="true" />;
      case "contact":
        return <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />;
      case "resume":
        return <Download className="h-4 w-4 shrink-0" aria-hidden="true" />;
      default:
        return <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />;
    }
  }

  const groupsOrder: Array<CommandItem["group"]> = [
    "Quick Actions",
    "Navigation",
    "Projects",
    "Articles",
  ];

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-[12vh] backdrop-blur-xs"
          onClick={closePalette}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Global command palette"
            initial={{ opacity: 0, scale: 0.97, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -10 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl overflow-hidden border border-border-subtle bg-bg-secondary shadow-2xl"
          >
            {/* Search Header */}
            <div className="flex items-center gap-3 border-b border-border-subtle px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-accent-lime" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-expanded="true"
                aria-controls="command-palette-listbox"
                aria-activedescendant={filteredItems[clampedIndex]?.id}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleInputKeyDown}
                placeholder="Jump to page, project, article, or action..."
                className="w-full bg-transparent text-sm text-text-primary placeholder:text-text-secondary/60 focus:outline-none"
              />
              <button
                type="button"
                onClick={closePalette}
                aria-label="Close command palette"
                className="border border-border-subtle p-1 text-text-secondary hover:border-accent-lime hover:text-accent-lime"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Results Listbox */}
            <div
              id="command-palette-listbox"
              role="listbox"
              aria-label="Command suggestions"
              className="max-h-[55vh] overflow-y-auto p-2"
            >
              {loading && !loaded ? (
                <p className="px-3 py-6 text-center font-mono text-xs text-text-secondary">
                  Indexing published projects and articles...
                </p>
              ) : null}

              {filteredItems.length === 0 ? (
                <p className="px-3 py-10 text-center font-mono text-xs text-text-secondary">
                  No matching commands, projects, or articles for &ldquo;{query}&rdquo;.
                </p>
              ) : (
                groupsOrder.map((groupName) => {
                  const groupItems = filteredItems.filter((item) => item.group === groupName);
                  if (groupItems.length === 0) return null;

                  return (
                    <div key={groupName} className="mb-3 last:mb-0">
                      <p className="px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-text-secondary">
                        {groupName}
                      </p>
                      <div className="space-y-0.5">
                        {groupItems.map((item) => {
                          const flatIdx = filteredItems.findIndex((f) => f.id === item.id);
                          const isActive = flatIdx === clampedIndex;
                          return (
                            <button
                              key={item.id}
                              id={item.id}
                              role="option"
                              aria-selected={isActive}
                              type="button"
                              onMouseEnter={() => setActiveIndex(flatIdx)}
                              onClick={item.action}
                              className={cn(
                                "flex w-full items-center justify-between gap-3 border px-3 py-2.5 text-left transition-colors",
                                isActive
                                  ? "border-accent-lime bg-accent-lime/10 text-text-primary"
                                  : "border-transparent text-text-secondary hover:bg-surface-elevated"
                              )}
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                <span
                                  className={cn(
                                    isActive ? "text-accent-lime" : "text-text-secondary"
                                  )}
                                >
                                  {renderIcon(item.icon)}
                                </span>
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-medium text-text-primary">
                                    {item.title}
                                  </p>
                                  {item.subtitle ? (
                                    <p className="truncate text-xs text-text-secondary">
                                      {item.subtitle}
                                    </p>
                                  ) : null}
                                </div>
                              </div>
                              {isActive ? (
                                <span className="shrink-0 font-mono text-[10px] text-accent-lime">
                                  ENTER ↵
                                </span>
                              ) : null}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer Shortcuts */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle bg-bg-primary px-4 py-2.5 font-mono text-[10px] text-text-secondary">
              <div className="flex items-center gap-3">
                <span>↑↓ Navigate</span>
                <span>↵ Open</span>
                <span>ESC Close</span>
              </div>
              <span className="text-accent-lime">TANVIR.DEV // PALETTE</span>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}