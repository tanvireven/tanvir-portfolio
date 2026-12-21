"use client";

import ImageExtension from "@tiptap/extension-image";
import { TableKit } from "@tiptap/extension-table";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Code,
  Code2,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Strikethrough,
  Table as TableIcon,
  Trash2,
  Undo2,
  Unlink,
} from "lucide-react";
import { useState } from "react";
import type { Json } from "@/types/database";
import type { MediaAsset } from "@/types/domain";
import { cn } from "@/lib/utils";

interface TiptapEditorProps {
  initialContent: Json | null | undefined;
  onChange: (doc: Json) => void;
  mediaAssets?: MediaAsset[];
}

const CODE_LANGUAGES = [
  "typescript",
  "javascript",
  "tsx",
  "php",
  "sql",
  "python",
  "bash",
  "json",
  "html",
  "css",
  "yaml",
  "text",
];

function ToolbarButton({
  active,
  disabled,
  label,
  onClick,
  children,
}: {
  active?: boolean;
  disabled?: boolean;
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex h-8 w-8 items-center justify-center border text-xs transition-colors disabled:opacity-40",
        active
          ? "border-accent-lime bg-accent-lime text-bg-primary"
          : "border-transparent text-text-secondary hover:border-border-subtle hover:bg-bg-primary hover:text-text-primary"
      )}
    >
      {children}
    </button>
  );
}

export function TiptapEditor({
  initialContent,
  onChange,
  mediaAssets = [],
}: TiptapEditorProps) {
  const [imagePickerOpen, setImagePickerOpen] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: {
          openOnClick: false,
          autolink: true,
          defaultProtocol: "https",
        },
      }),
      ImageExtension.configure({
        inline: false,
        allowBase64: false,
      }),
      TableKit.configure({
        table: { resizable: false },
      }),
    ],
    content:
      initialContent && typeof initialContent === "object"
        ? (initialContent as Record<string, unknown>)
        : { type: "doc", content: [{ type: "paragraph" }] },
    immediatelyRender: false,
    onUpdate({ editor: instance }) {
      onChange(instance.getJSON() as Json);
    },
  });

  if (!editor) {
    return (
      <div className="min-h-[320px] border border-border-subtle bg-bg-primary p-4 font-mono text-xs text-text-secondary">
        Initializing rich-text editor...
      </div>
    );
  }

  const imageAssets = mediaAssets.filter(
    (a) => a.bucket === "media" && a.mime_type.startsWith("image/")
  );

  function handleSetLink() {
    if (!editor) return;
    const previousUrl = String(editor.getAttributes("link").href ?? "");
    const url = window.prompt("Enter link URL (https://... or /path):", previousUrl);
    if (url === null) return;
    if (url.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url.trim() }).run();
  }

  function handleInsertImageByUrl() {
    if (!editor) return;
    const src = window.prompt("Enter image URL (https://...):");
    if (!src || !src.trim()) return;
    const alt = window.prompt("Enter image alt text:") ?? "";
    editor.chain().focus().setImage({ src: src.trim(), alt: alt.trim() }).run();
  }

  const activeCodeLang = String(editor.getAttributes("codeBlock").language ?? "typescript");

  return (
    <div className="border border-border-subtle bg-bg-primary">
      {/* Formatting Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-border-subtle bg-bg-secondary p-2">
        <ToolbarButton
          label="Heading 2"
          active={editor.isActive("heading", { level: 2 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          <Heading2 className="h-4 w-4" />
        </ToolbarButton>

        <ToolbarButton
          label="Heading 3"
          active={editor.isActive("heading", { level: 3 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        >
          <Heading3 className="h-4 w-4" />
        </ToolbarButton>

        <span className="mx-1 h-5 w-px bg-border-subtle" aria-hidden="true" />

        <ToolbarButton
          label="Bold"
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold className="h-4 w-4" />
        </ToolbarButton>

        <ToolbarButton
          label="Italic"
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic className="h-4 w-4" />
        </ToolbarButton>

        <ToolbarButton
          label="Strikethrough"
          active={editor.isActive("strike")}
          onClick={() => editor.chain().focus().toggleStrike().run()}
        >
          <Strikethrough className="h-4 w-4" />
        </ToolbarButton>

        <ToolbarButton
          label="Inline Code"
          active={editor.isActive("code")}
          onClick={() => editor.chain().focus().toggleCode().run()}
        >
          <Code className="h-4 w-4" />
        </ToolbarButton>

        <span className="mx-1 h-5 w-px bg-border-subtle" aria-hidden="true" />

        <ToolbarButton
          label="Bullet List"
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List className="h-4 w-4" />
        </ToolbarButton>

        <ToolbarButton
          label="Ordered List"
          active={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered className="h-4 w-4" />
        </ToolbarButton>

        <ToolbarButton
          label="Blockquote"
          active={editor.isActive("blockquote")}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          <Quote className="h-4 w-4" />
        </ToolbarButton>

        <ToolbarButton
          label="Code Block"
          active={editor.isActive("codeBlock")}
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        >
          <Code2 className="h-4 w-4" />
        </ToolbarButton>

        {editor.isActive("codeBlock") ? (
          <select
            aria-label="Code block language"
            value={activeCodeLang}
            onChange={(e) =>
              editor.chain().focus().updateAttributes("codeBlock", { language: e.target.value }).run()
            }
            className="ml-1 border border-border-subtle bg-bg-primary px-2 py-1 font-mono text-[11px] text-accent-lime focus:outline-none"
          >
            {CODE_LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        ) : null}

        <span className="mx-1 h-5 w-px bg-border-subtle" aria-hidden="true" />

        <ToolbarButton label="Insert Link" active={editor.isActive("link")} onClick={handleSetLink}>
          <Link2 className="h-4 w-4" />
        </ToolbarButton>

        {editor.isActive("link") ? (
          <ToolbarButton
            label="Remove Link"
            onClick={() => editor.chain().focus().unsetLink().run()}
          >
            <Unlink className="h-4 w-4" />
          </ToolbarButton>
        ) : null}

        <ToolbarButton
          label="Insert Image"
          onClick={() => {
            if (imageAssets.length > 0) {
              setImagePickerOpen((prev) => !prev);
            } else {
              handleInsertImageByUrl();
            }
          }}
        >
          <ImageIcon className="h-4 w-4" />
        </ToolbarButton>

        <ToolbarButton
          label="Insert 3x3 Table"
          onClick={() =>
            editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
          }
        >
          <TableIcon className="h-4 w-4" />
        </ToolbarButton>

        {editor.isActive("table") ? (
          <ToolbarButton
            label="Delete Table"
            onClick={() => editor.chain().focus().deleteTable().run()}
          >
            <Trash2 className="h-4 w-4 text-danger" />
          </ToolbarButton>
        ) : null}

        <span className="mx-1 h-5 w-px bg-border-subtle" aria-hidden="true" />

        <ToolbarButton
          label="Undo"
          disabled={!editor.can().undo()}
          onClick={() => editor.chain().focus().undo().run()}
        >
          <Undo2 className="h-4 w-4" />
        </ToolbarButton>

        <ToolbarButton
          label="Redo"
          disabled={!editor.can().redo()}
          onClick={() => editor.chain().focus().redo().run()}
        >
          <Redo2 className="h-4 w-4" />
        </ToolbarButton>
      </div>

      {/* Inline Media Library Quick-Insert Strip */}
      {imagePickerOpen ? (
        <div className="border-b border-border-subtle bg-surface-elevated p-3">
          <div className="mb-2 flex items-center justify-between font-mono text-[11px]">
            <span className="text-accent-lime">Insert from Media Library</span>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleInsertImageByUrl}
                className="text-text-secondary hover:text-accent-lime"
              >
                Or paste URL
              </button>
              <button
                type="button"
                onClick={() => setImagePickerOpen(false)}
                className="text-text-secondary hover:text-text-primary"
              >
                Close
              </button>
            </div>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {imageAssets.map((img) => (
              <button
                key={img.id}
                type="button"
                onClick={() => {
                  editor
                    .chain()
                    .focus()
                    .setImage({ src: img.public_url, alt: img.alt_text || img.file_name })
                    .run();
                  setImagePickerOpen(false);
                }}
                className="shrink-0 border border-border-subtle bg-bg-primary px-2.5 py-1.5 font-mono text-[11px] text-text-primary hover:border-accent-lime"
              >
                {img.file_name}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {/* Editable Surface */}
      <EditorContent
        editor={editor}
        className="min-h-[340px] p-5 text-sm leading-relaxed text-text-primary [&_.ProseMirror]:min-h-[300px] [&_.ProseMirror]:outline-none [&_.ProseMirror_blockquote]:border-l-2 [&_.ProseMirror_blockquote]:border-accent-lime [&_.ProseMirror_blockquote]:pl-4 [&_.ProseMirror_blockquote]:italic [&_.ProseMirror_code]:bg-surface-elevated [&_.ProseMirror_code]:px-1 [&_.ProseMirror_code]:font-mono [&_.ProseMirror_code]:text-accent-lime [&_.ProseMirror_h2]:mt-6 [&_.ProseMirror_h2]:mb-2 [&_.ProseMirror_h2]:font-display [&_.ProseMirror_h2]:text-2xl [&_.ProseMirror_h2]:font-semibold [&_.ProseMirror_h3]:mt-4 [&_.ProseMirror_h3]:mb-2 [&_.ProseMirror_h3]:font-display [&_.ProseMirror_h3]:text-xl [&_.ProseMirror_h3]:font-semibold [&_.ProseMirror_img]:my-4 [&_.ProseMirror_img]:max-h-96 [&_.ProseMirror_img]:border [&_.ProseMirror_img]:border-border-subtle [&_.ProseMirror_ol]:my-3 [&_.ProseMirror_ol]:list-decimal [&_.ProseMirror_ol]:pl-6 [&_.ProseMirror_p]:my-2.5 [&_.ProseMirror_pre]:my-4 [&_.ProseMirror_pre]:overflow-x-auto [&_.ProseMirror_pre]:border [&_.ProseMirror_pre]:border-border-subtle [&_.ProseMirror_pre]:bg-[#0c0d10] [&_.ProseMirror_pre]:p-4 [&_.ProseMirror_pre]:font-mono [&_.ProseMirror_pre]:text-xs [&_.ProseMirror_table]:my-4 [&_.ProseMirror_table]:w-full [&_.ProseMirror_table]:border-collapse [&_.ProseMirror_td]:border [&_.ProseMirror_td]:border-border-subtle [&_.ProseMirror_td]:p-2 [&_.ProseMirror_th]:border [&_.ProseMirror_th]:border-border-subtle [&_.ProseMirror_th]:bg-bg-secondary [&_.ProseMirror_th]:p-2 [&_.ProseMirror_ul]:my-3 [&_.ProseMirror_ul]:list-disc [&_.ProseMirror_ul]:pl-6"
      />
    </div>
  );
}