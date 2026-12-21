import Image from "next/image";
import React from "react";
import { highlightCode } from "@/lib/shiki";
import type { Json } from "@/types/database";
import type { TiptapDocument, TiptapMark, TiptapNode } from "@/types/domain";

export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function extractPlainText(node: TiptapNode): string {
  if (node.text) return node.text;
  if (!node.content) return "";
  return node.content.map(extractPlainText).join("");
}

function isSafeHref(href: string): boolean {
  const trimmed = href.trim().toLowerCase();
  return (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("mailto:") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("#")
  );
}

export function parseTiptapDocument(raw: Json | null | undefined): TiptapDocument | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const candidate = raw as unknown as Partial<TiptapDocument>;
  if (candidate.type !== "doc" || !Array.isArray(candidate.content)) return null;
  return { type: "doc", content: candidate.content };
}

export function extractHeadingsFromTiptap(raw: Json | null | undefined): TocHeading[] {
  const doc = parseTiptapDocument(raw);
  if (!doc) return [];

  const headings: TocHeading[] = [];
  const seen = new Map<string, number>();

  for (const node of doc.content) {
    if (node.type !== "heading") continue;
    const level = Number(node.attrs?.level ?? 2);
    if (level !== 2 && level !== 3) continue;

    const text = extractPlainText(node).trim();
    if (!text) continue;

    const baseId = slugifyHeading(text) || "section";
    const count = seen.get(baseId) ?? 0;
    seen.set(baseId, count + 1);
    const id = count === 0 ? baseId : `${baseId}-${count}`;

    headings.push({ id, text, level });
  }

  return headings;
}

function applyMarks(text: string, marks: TiptapMark[] | undefined, key: string): React.ReactNode {
  if (!marks || marks.length === 0) return text;

  return marks.reduce<React.ReactNode>((acc, mark, idx) => {
    const markKey = `${key}-m-${idx}`;
    switch (mark.type) {
      case "bold":
        return (
          <strong key={markKey} className="font-semibold text-text-primary">
            {acc}
          </strong>
        );
      case "italic":
        return <em key={markKey}>{acc}</em>;
      case "strike":
        return <del key={markKey}>{acc}</del>;
      case "code":
        return (
          <code
            key={markKey}
            className="border border-border-subtle bg-surface-elevated px-1.5 py-0.5 font-mono text-[0.875em] text-accent-lime"
          >
            {acc}
          </code>
        );
      case "link": {
        const href = typeof mark.attrs?.href === "string" ? mark.attrs.href : "";
        if (!isSafeHref(href)) return acc;
        const external = href.startsWith("http");
        return (
          <a
            key={markKey}
            href={href}
            target={external ? "_blank" : undefined}
            rel={external ? "noreferrer" : undefined}
            className="text-accent-lime underline decoration-accent-lime/50 underline-offset-4 hover:decoration-accent-lime"
          >
            {acc}
          </a>
        );
      }
      default:
        return acc;
    }
  }, text);
}

async function renderNode(
  node: TiptapNode,
  key: string,
  headingCounts: Map<string, number>
): Promise<React.ReactNode> {
  if (node.type === "text") {
    return applyMarks(node.text ?? "", node.marks, key);
  }

  const children = node.content
    ? await Promise.all(
        node.content.map((child, idx) => renderNode(child, `${key}-${idx}`, headingCounts))
      )
    : null;

  switch (node.type) {
    case "paragraph":
      return (
        <p key={key} className="leading-[1.75] text-text-secondary">
          {children}
        </p>
      );

    case "heading": {
      const level = Number(node.attrs?.level ?? 2);
      const text = extractPlainText(node).trim();
      const baseId = slugifyHeading(text) || "section";
      const count = headingCounts.get(baseId) ?? 0;
      headingCounts.set(baseId, count + 1);
      const id = count === 0 ? baseId : `${baseId}-${count}`;

      if (level === 2) {
        return (
          <h2
            key={key}
            id={id}
            className="mt-10 scroll-mt-24 border-b border-border-subtle pb-2 font-display text-2xl font-semibold text-text-primary"
          >
            {children}
          </h2>
        );
      }
      if (level === 3) {
        return (
          <h3
            key={key}
            id={id}
            className="mt-8 scroll-mt-24 font-display text-xl font-semibold text-text-primary"
          >
            {children}
          </h3>
        );
      }
      return (
        <h4 key={key} id={id} className="mt-6 font-display text-lg font-semibold text-text-primary">
          {children}
        </h4>
      );
    }

    case "bulletList":
      return (
        <ul key={key} className="list-disc space-y-2 pl-6 text-text-secondary">
          {children}
        </ul>
      );

    case "orderedList":
      return (
        <ol key={key} className="list-decimal space-y-2 pl-6 text-text-secondary">
          {children}
        </ol>
      );

    case "listItem":
      return (
        <li key={key} className="leading-relaxed">
          {children}
        </li>
      );

    case "blockquote":
      return (
        <blockquote
          key={key}
          className="border-l-2 border-accent-lime bg-bg-secondary px-5 py-4 text-text-primary italic"
        >
          {children}
        </blockquote>
      );

    case "horizontalRule":
      return <hr key={key} className="my-8 border-border-subtle" />;

    case "hardBreak":
      return <br key={key} />;

    case "codeBlock": {
      const language =
        typeof node.attrs?.language === "string" ? node.attrs.language : "text";
      const code = extractPlainText(node);
      const html = await highlightCode(code, language);

      return (
        <figure
          key={key}
          className="my-6 overflow-hidden border border-border-subtle bg-[#0d1117]"
        >
          <figcaption className="flex items-center justify-between border-b border-border-subtle bg-bg-secondary px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-text-secondary">
            <span>{language || "code"}</span>
          </figcaption>
          <div
            className="overflow-x-auto p-4 font-mono text-xs leading-relaxed [&>pre]:!bg-transparent [&>pre]:!p-0"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </figure>
      );
    }

    case "image": {
      const src = typeof node.attrs?.src === "string" ? node.attrs.src : "";
      const alt = typeof node.attrs?.alt === "string" ? node.attrs.alt : "Article illustration";
      if (!src || !isSafeHref(src)) return null;

      return (
        <figure key={key} className="my-8 border border-border-subtle bg-bg-secondary">
          <div className="relative aspect-[16/9] w-full overflow-hidden">
            <Image
              src={src}
              alt={alt}
              fill
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover"
            />
          </div>
          {alt ? (
            <figcaption className="border-t border-border-subtle px-4 py-2 font-mono text-xs text-text-secondary">
              {alt}
            </figcaption>
          ) : null}
        </figure>
      );
    }

    case "table":
      return (
        <div key={key} className="my-6 overflow-x-auto border border-border-subtle">
          <table className="w-full border-collapse text-left text-sm">
            <tbody>{children}</tbody>
          </table>
        </div>
      );

    case "tableRow":
      return (
        <tr key={key} className="border-b border-border-subtle last:border-b-0">
          {children}
        </tr>
      );

    case "tableHeader":
      return (
        <th
          key={key}
          className="border-r border-border-subtle bg-bg-secondary px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-text-primary last:border-r-0"
        >
          {children}
        </th>
      );

    case "tableCell":
      return (
        <td
          key={key}
          className="border-r border-border-subtle px-4 py-2.5 text-text-secondary last:border-r-0"
        >
          {children}
        </td>
      );

    default:
      return <div key={key}>{children}</div>;
  }
}

export async function TiptapRenderer({ document }: { document: Json | null | undefined }) {
  const parsed = parseTiptapDocument(document);
  if (!parsed || parsed.content.length === 0) {
    return null;
  }

  const headingCounts = new Map<string, number>();
  const rendered = await Promise.all(
    parsed.content.map((node, idx) => renderNode(node, `node-${idx}`, headingCounts))
  );

  return <div className="space-y-5 text-base">{rendered}</div>;
}