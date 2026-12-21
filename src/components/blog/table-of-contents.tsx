"use client";

import { useEffect, useState } from "react";
import type { TocHeading } from "@/components/blog/tiptap-renderer";
import { cn } from "@/lib/utils";

export function TableOfContents({ headings }: { headings: TocHeading[] }) {
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? "");

  useEffect(() => {
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-96px 0px -65% 0px", threshold: 0.1 }
    );

    for (const heading of headings) {
      const el = document.getElementById(heading.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [headings]);

  if (headings.length === 0) return null;

  return (
    <nav
      aria-label="Table of contents"
      className="border border-border-subtle bg-bg-secondary p-5"
    >
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent-lime">
        On This Page
      </p>
      <ul className="mt-4 space-y-2 border-l border-border-subtle pl-3 text-xs">
        {headings.map((h) => {
          const isActive = activeId === h.id;
          return (
            <li key={h.id} className={cn(h.level === 3 && "pl-3")}>
              <a
                href={`#${h.id}`}
                className={cn(
                  "block leading-relaxed transition-colors",
                  isActive
                    ? "font-medium text-accent-lime"
                    : "text-text-secondary hover:text-text-primary"
                )}
              >
                {h.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}