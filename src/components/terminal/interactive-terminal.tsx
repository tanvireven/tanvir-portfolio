"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { TerminalPortfolioData } from "@/types/domain";
import { cn } from "@/lib/utils";

interface TerminalEntry {
  id: number;
  command: string;
  lines: string[];
  tone?: "default" | "accent" | "error";
}

interface InteractiveTerminalProps {
  data: TerminalPortfolioData;
  compact?: boolean;
}

const QUICK_COMMANDS = ["help", "about", "projects", "skills", "experience", "contact"];

export function InteractiveTerminal({ data, compact = false }: InteractiveTerminalProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [entries, setEntries] = useState<TerminalEntry[]>([
    {
      id: 0,
      command: "welcome",
      tone: "accent",
      lines: [
        `Connected to ${data.profile.fullName} // Portfolio Shell v1.0`,
        "Type 'help' to inspect available commands, or click a quick command below.",
      ],
    },
  ]);

  function executeCommand(raw: string) {
    const trimmed = raw.trim();
    if (!trimmed) return;

    const cmd = trimmed.toLowerCase();
    setHistory((prev) => [trimmed, ...prev.slice(0, 29)]);
    setHistoryIdx(-1);
    setInput("");

    if (cmd === "clear") {
      setEntries([]);
      return;
    }

    let lines: string[] = [];
    let tone: TerminalEntry["tone"] = "default";

    switch (cmd) {
      case "help":
        tone = "accent";
        lines = [
          "Available commands:",
          "  about       — Professional background & availability",
          "  projects    — List published engineering projects",
          "  skills      — View technical stack groups",
          "  experience  — Internship, leadership & milestones",
          "  education   — Academic credentials",
          "  blog        — Recent technical publications",
          "  contact     — Public email & social links",
          "  resume      — Resume download status",
          "  clear       — Clear terminal output",
        ];
        break;

      case "about":
        lines = [
          `Name:         ${data.profile.fullName}`,
          `Headline:     ${data.profile.headline}`,
          `Location:     ${data.profile.location ?? "Bangladesh"}`,
          `Status:       ${data.profile.availabilityStatus}`,
          "",
          data.profile.shortBio,
        ];
        break;

      case "projects":
        if (data.projects.length === 0) {
          lines = ["No published projects found yet."];
        } else {
          lines = data.projects.flatMap((p, idx) => [
            `${String(idx + 1).padStart(2, "0")}. ${p.title} (/projects/${p.slug})`,
            `    Stack: ${p.technologies.join(", ") || "General"}`,
          ]);
        }
        break;

      case "skills":
        if (data.skillGroups.length === 0) {
          lines = ["No skills configured yet."];
        } else {
          lines = data.skillGroups.map(
            (g) => `${g.name}: ${g.skills.map((s) => `${s.name} [${s.proficiency}]`).join(", ")}`
          );
        }
        break;

      case "experience":
        if (data.experiences.length === 0) {
          lines = ["No experience records published yet."];
        } else {
          lines = data.experiences.map(
            (e) => `[${e.type.toUpperCase()}] ${e.roleTitle} @ ${e.organization} (${e.period})`
          );
        }
        break;

      case "education":
        if (data.education.length === 0) {
          lines = ["No education records published yet."];
        } else {
          lines = data.education.map(
            (ed) => `${ed.degree} — ${ed.institution} (${ed.period})`
          );
        }
        break;

      case "blog":
        if (data.posts.length === 0) {
          lines = ["No technical articles published yet. Check /blog for upcoming notes."];
        } else {
          lines = data.posts.map(
            (post, idx) =>
              `${String(idx + 1).padStart(2, "0")}. ${post.title} (${post.readingTimeMinutes} min) -> /blog/${post.slug}`
          );
        }
        break;

      case "contact":
        lines = [
          `Email:    ${data.profile.publicEmail ?? "Available via /contact"}`,
          ...(data.profile.socialLinks.github
            ? [`GitHub:   ${data.profile.socialLinks.github}`]
            : []),
          ...(data.profile.socialLinks.linkedin
            ? [`LinkedIn: ${data.profile.socialLinks.linkedin}`]
            : []),
          "Form:     /contact (opening contact route via 'go contact')",
        ];
        break;

      case "resume":
        if (data.profile.resumeUrl) {
          lines = [
            `Resume PDF available: ${data.profile.resumeUrl}`,
            "Opening in a new tab...",
          ];
          window.open(data.profile.resumeUrl, "_blank", "noopener,noreferrer");
        } else {
          lines = [
            "Resume PDF has not been uploaded to the CMS yet.",
            "Visit /about or /contact to request the latest CV directly.",
          ];
        }
        break;

      case "go contact":
        lines = ["Navigating to /contact..."];
        router.push("/contact");
        break;

      case "go projects":
        lines = ["Navigating to /projects..."];
        router.push("/projects");
        break;

      default:
        tone = "error";
        lines = [
          `Command not found: '${trimmed}'.`,
          "Type 'help' to see all supported commands.",
        ];
        break;
    }

    setEntries((prev) => [...prev, { id: Date.now() + prev.length, command: trimmed, lines, tone }]);

    requestAnimationFrame(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }
    });
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (history.length === 0) return;
      const nextIndex = Math.min(historyIdx + 1, history.length - 1);
      setHistoryIdx(nextIndex);
      setInput(history[nextIndex] ?? "");
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      if (historyIdx <= 0) {
        setHistoryIdx(-1);
        setInput("");
      } else {
        const nextIndex = historyIdx - 1;
        setHistoryIdx(nextIndex);
        setInput(history[nextIndex] ?? "");
      }
    }
  }

  return (
    <div
      className="border border-border-subtle bg-[#0c0d10] font-mono text-xs"
      onClick={() => inputRef.current?.focus()}
    >
      {/* Terminal Window Bar */}
      <div className="flex items-center justify-between border-b border-border-subtle bg-bg-secondary px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-border-subtle" aria-hidden="true" />
          <span className="h-2.5 w-2.5 rounded-full bg-border-subtle" aria-hidden="true" />
          <span className="h-2.5 w-2.5 rounded-full bg-accent-lime" aria-hidden="true" />
          <span className="ml-2 text-[11px] text-text-secondary">tanvir@portfolio:~$</span>
        </div>

        {compact ? (
          <Link href="/playground" className="text-[11px] text-accent-lime hover:underline">
            Open Full Playground →
          </Link>
        ) : (
          <span className="text-[11px] text-text-secondary">INTERACTIVE SHELL</span>
        )}
      </div>

      {/* Output Log */}
      <div
        ref={scrollRef}
        role="log"
        aria-live="polite"
        aria-label="Interactive developer terminal output"
        className={cn(
          "space-y-4 overflow-y-auto p-4 sm:p-5",
          compact ? "h-64" : "h-[420px]"
        )}
      >
        {entries.map((entry) => (
          <div key={entry.id} className="space-y-1">
            {entry.command !== "welcome" ? (
              <p className="text-text-primary">
                <span className="text-accent-lime">$</span> {entry.command}
              </p>
            ) : null}
            <div
              className={cn(
                "space-y-0.5 pl-3 leading-relaxed whitespace-pre-wrap",
                entry.tone === "error"
                  ? "text-danger"
                  : entry.tone === "accent"
                    ? "text-text-primary"
                    : "text-text-secondary"
              )}
            >
              {entry.lines.map((line, idx) => (
                <p key={`${entry.id}-${idx}`}>{line || "\u00A0"}</p>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Quick Command Strip */}
      <div className="flex flex-wrap gap-1.5 border-t border-border-subtle bg-bg-secondary/60 px-4 py-2">
        {QUICK_COMMANDS.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              executeCommand(cmd);
            }}
            className="border border-border-subtle bg-bg-primary px-2 py-0.5 text-[11px] text-text-secondary transition-colors hover:border-accent-lime hover:text-accent-lime"
          >
            {cmd}
          </button>
        ))}
      </div>

      {/* Command Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          executeCommand(input);
        }}
        className="flex items-center gap-2 border-t border-border-subtle px-4 py-3"
      >
        <label htmlFor={compact ? "home-terminal-input" : "playground-terminal-input"} className="text-accent-lime">
          $
        </label>
        <input
          ref={inputRef}
          id={compact ? "home-terminal-input" : "playground-terminal-input"}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          spellCheck={false}
          placeholder="Type 'help', 'projects', 'skills'..."
          className="w-full bg-transparent text-text-primary placeholder:text-text-secondary/50 focus:outline-none"
        />
      </form>
    </div>
  );
}