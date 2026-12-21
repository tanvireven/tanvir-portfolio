import { codeToHtml } from "shiki";

const LANGUAGE_ALIASES: Record<string, string> = {
  js: "javascript",
  ts: "typescript",
  tsx: "tsx",
  jsx: "jsx",
  sh: "bash",
  shell: "bash",
  yml: "yaml",
  py: "python",
  plain: "text",
  plaintext: "text",
};

export async function highlightCode(code: string, rawLanguage?: string | null): Promise<string> {
  const normalized = (rawLanguage ?? "text").trim().toLowerCase();
  const lang = LANGUAGE_ALIASES[normalized] ?? (normalized || "text");

  try {
    return await codeToHtml(code, {
      lang,
      theme: "github-dark-default",
    });
  } catch {
    return codeToHtml(code, {
      lang: "text",
      theme: "github-dark-default",
    });
  }
}