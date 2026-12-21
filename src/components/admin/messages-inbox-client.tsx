"use client";

import { Archive, Mail, MailOpen, Reply, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  deleteContactMessageAction,
  updateContactMessageStatusAction,
} from "@/features/contact/actions";
import type { ContactMessageRow } from "@/features/contact/queries";
import type { ContactMessageStatus } from "@/types/database";
import { cn } from "@/lib/utils";

type FilterTab = "all" | ContactMessageStatus;

export function MessagesInboxClient({
  initialMessages,
}: {
  initialMessages: ContactMessageRow[];
}) {
  const [messages, setMessages] = useState<ContactMessageRow[]>(initialMessages);
  const [filter, setFilter] = useState<FilterTab>("all");
  const [selectedId, setSelectedId] = useState<string | null>(initialMessages[0]?.id ?? null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (filter === "all") return messages;
    return messages.filter((m) => m.status === filter);
  }, [messages, filter]);

  const selected = filtered.find((m) => m.id === selectedId) ?? filtered[0] ?? null;

  async function handleStatus(id: string, status: ContactMessageStatus) {
    setBusyId(id);
    const res = await updateContactMessageStatusAction(id, status);
    setBusyId(null);
    if (!res.ok) {
      toast.error(res.error ?? "Status update failed.");
      return;
    }
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
    toast.success(res.message ?? "Updated.");
  }

  async function handleSelect(msg: ContactMessageRow) {
    setSelectedId(msg.id);
    if (msg.status === "unread") {
      const res = await updateContactMessageStatusAction(msg.id, "read");
      if (res.ok) {
        setMessages((prev) =>
          prev.map((m) => (m.id === msg.id ? { ...m, status: "read" } : m))
        );
      }
    }
  }

  async function handleDelete(msg: ContactMessageRow) {
    if (!window.confirm(`Permanently delete message from ${msg.sender_name}?`)) return;
    setBusyId(msg.id);
    const res = await deleteContactMessageAction(msg.id);
    setBusyId(null);
    if (!res.ok) {
      toast.error(res.error ?? "Delete failed.");
      return;
    }
    const nextList = messages.filter((m) => m.id !== msg.id);
    setMessages(nextList);
    if (selectedId === msg.id) {
      setSelectedId(nextList[0]?.id ?? null);
    }
    toast.success("Message deleted.");
  }

  const counts = {
    all: messages.length,
    unread: messages.filter((m) => m.status === "unread").length,
    read: messages.filter((m) => m.status === "read").length,
    archived: messages.filter((m) => m.status === "archived").length,
  };

  return (
    <div className="space-y-6">
      {/* Status Tabs */}
      <div className="flex flex-wrap gap-2">
        {(["all", "unread", "read", "archived"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={cn(
              "border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors",
              filter === tab
                ? "border-accent-lime bg-accent-lime font-semibold text-bg-primary"
                : "border-border-subtle bg-bg-secondary text-text-secondary hover:text-text-primary"
            )}
          >
            {tab} ({counts[tab]})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="border border-border-subtle bg-bg-secondary p-12 text-center font-mono text-xs text-text-secondary">
          No messages in &ldquo;{filter}&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Message List */}
          <div className="divide-y divide-border-subtle border border-border-subtle bg-bg-secondary lg:col-span-5">
            {filtered.map((msg) => {
              const active = selected?.id === msg.id;
              return (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => handleSelect(msg)}
                  className={cn(
                    "w-full p-4 text-left transition-colors",
                    active ? "bg-surface-elevated" : "hover:bg-surface-elevated/50"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "truncate text-sm",
                        msg.status === "unread"
                          ? "font-semibold text-text-primary"
                          : "font-medium text-text-secondary"
                      )}
                    >
                      {msg.sender_name}
                    </span>
                    <span
                      className={cn(
                        "shrink-0 font-mono text-[10px] uppercase",
                        msg.status === "unread" ? "text-accent-lime" : "text-text-secondary"
                      )}
                    >
                      {msg.status}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-text-primary">{msg.subject}</p>
                  <p className="mt-1 font-mono text-[10px] text-text-secondary">
                    {new Date(msg.created_at).toLocaleString("en-US", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Detail Pane */}
          {selected ? (
            <article className="flex flex-col justify-between border border-border-subtle bg-bg-secondary p-6 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-subtle pb-4">
                  <div>
                    <p className="font-mono text-[11px] uppercase text-accent-lime">
                      Status: {selected.status}
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-semibold text-text-primary">
                      {selected.subject}
                    </h2>
                    <p className="mt-1 font-mono text-xs text-text-secondary">
                      From <span className="text-text-primary">{selected.sender_name}</span> &lt;
                      <a
                        href={`mailto:${selected.sender_email}`}
                        className="text-accent-lime hover:underline"
                      >
                        {selected.sender_email}
                      </a>
                      &gt;
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-text-secondary">
                      Received {new Date(selected.created_at).toLocaleString("en-US")}
                    </p>
                  </div>
                </div>

                <div className="mt-6 text-sm leading-relaxed whitespace-pre-wrap text-text-primary">
                  {selected.message}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4">
                <div className="flex flex-wrap gap-2">
                  <a
                    href={`mailto:${selected.sender_email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}
                    className="inline-flex h-8 items-center gap-1.5 bg-accent-lime px-3 font-mono text-xs font-semibold uppercase tracking-wider text-bg-primary hover:bg-accent-lime/90"
                  >
                    <Reply className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reply via Email</span>
                  </a>

                  {selected.status !== "unread" ? (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={busyId === selected.id}
                      onClick={() => handleStatus(selected.id, "unread")}
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Mark Unread</span>
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={busyId === selected.id}
                      onClick={() => handleStatus(selected.id, "read")}
                    >
                      <MailOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Mark Read</span>
                    </Button>
                  )}

                  {selected.status !== "archived" ? (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={busyId === selected.id}
                      onClick={() => handleStatus(selected.id, "archived")}
                    >
                      <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Archive</span>
                    </Button>
                  ) : null}
                </div>

                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  disabled={busyId === selected.id}
                  onClick={() => handleDelete(selected)}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Delete</span>
                </Button>
              </div>
            </article>
          ) : null}
        </div>
      )}
    </div>
  );
}