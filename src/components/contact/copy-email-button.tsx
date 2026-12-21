"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

interface CopyEmailButtonProps {
  email: string;
}

export function CopyEmailButton({ email }: CopyEmailButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex shrink-0 items-center gap-1.5 border border-white/12 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-text-secondary transition-colors hover:border-accent-lime hover:text-accent-lime"
    >
      {copied ? (
        <>
          <Check className="h-3 w-3 text-accent-lime" aria-hidden="true" />
          <span className="text-accent-lime">Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3 w-3" aria-hidden="true" />
          <span>Copy</span>
        </>
      )}
    </button>
  );
}