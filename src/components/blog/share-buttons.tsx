"use client";

import { Check, Link2 } from "lucide-react";
import { useState } from "react";

interface ShareButtonsProps {
  title: string;
  url: string;
}

export function ShareButtons({ title, url }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  return (
    <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
      <span className="mr-1 text-[11px] uppercase tracking-wider text-text-secondary">Share:</span>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 border border-border-subtle bg-bg-secondary px-3 py-1.5 text-text-primary transition-colors hover:border-accent-lime hover:text-accent-lime"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-accent-lime" aria-hidden="true" />
            <span>Copied</span>
          </>
        ) : (
          <>
            <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Copy Link</span>
          </>
        )}
      </button>

      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noreferrer"
        className="border border-border-subtle bg-bg-secondary px-3 py-1.5 text-text-secondary transition-colors hover:border-accent-lime hover:text-accent-lime"
      >
        LinkedIn
      </a>

      <a
        href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
        target="_blank"
        rel="noreferrer"
        className="border border-border-subtle bg-bg-secondary px-3 py-1.5 text-text-secondary transition-colors hover:border-accent-lime hover:text-accent-lime"
      >
        X / Twitter
      </a>
    </div>
  );
}