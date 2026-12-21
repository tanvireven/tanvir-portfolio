"use client";

import { Send, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface FormFeedback {
  type: "idle" | "success" | "error";
  message: string;
}

const TOPIC_PRESETS = [
  { label: "Software Role", subject: "Software Engineering Opportunity" },
  { label: "Web / DB Project", subject: "Web Application & Database Project Inquiry" },
  { label: "Automation & IoT", subject: "Automation / IoT Collaboration" },
  { label: "General", subject: "Technical Inquiry" },
] as const;

const MAX_MESSAGE_LENGTH = 5000;

const fieldClassName =
  "w-full border border-white/12 bg-[#0d0f13]/90 px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-secondary/65 transition-colors focus:border-accent-lime focus:bg-[#0d0f13] focus:outline-none";

export function ContactForm() {
  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // Honeypot
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<FormFeedback>({ type: "idle", message: "" });

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setFeedback({ type: "idle", message: "" });

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderName,
          senderEmail,
          subject,
          message,
          website,
        }),
      });

      const payload = (await response.json()) as { ok?: boolean; message?: string; error?: string };

      if (!response.ok || !payload.ok) {
        setFeedback({
          type: "error",
          message: payload.error ?? "Unable to send your message right now. Please try again.",
        });
        return;
      }

      setFeedback({
        type: "success",
        message:
          payload.message ?? "Message received. Thank you for reaching out — I will respond soon.",
      });
      setSenderName("");
      setSenderEmail("");
      setSubject("");
      setMessage("");
      setWebsite("");
    } catch {
      setFeedback({
        type: "error",
        message: "Network error while sending your message. Please check your connection.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {/* Honeypot field hidden from assistive tech and human visitors */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {/* Quick Topic Selectors */}
      <div className="space-y-2.5 border-b border-white/10 pb-5">
        <p className="font-mono text-[11px] uppercase tracking-wider text-text-secondary">
          Quick Topics
        </p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Quick inquiry topics">
          {TOPIC_PRESETS.map((preset) => {
            const active = subject === preset.subject;
            return (
              <button
                key={preset.label}
                type="button"
                aria-pressed={active}
                onClick={() => setSubject(preset.subject)}
                className={cn(
                  "border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors",
                  active
                    ? "border-accent-lime bg-accent-lime/12 text-accent-lime"
                    : "border-white/12 bg-white/[0.03] text-text-secondary hover:border-white/30 hover:text-text-primary"
                )}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="senderName"
            className="block font-mono text-xs uppercase tracking-wider text-text-secondary"
          >
            Your Name *
          </label>
          <input
            id="senderName"
            name="senderName"
            type="text"
            autoComplete="name"
            required
            minLength={2}
            maxLength={120}
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
            placeholder="Your full name"
            className={fieldClassName}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="senderEmail"
            className="block font-mono text-xs uppercase tracking-wider text-text-secondary"
          >
            Email Address *
          </label>
          <input
            id="senderEmail"
            name="senderEmail"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            value={senderEmail}
            onChange={(e) => setSenderEmail(e.target.value)}
            placeholder="you@company.com"
            className={fieldClassName}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="subject"
          className="block font-mono text-xs uppercase tracking-wider text-text-secondary"
        >
          Subject *
        </label>
        <input
          id="subject"
          name="subject"
          type="text"
          required
          minLength={2}
          maxLength={180}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Software Engineering Role / Project Inquiry"
          className={fieldClassName}
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="message"
            className="block font-mono text-xs uppercase tracking-wider text-text-secondary"
          >
            Message *
          </label>
          <span className="font-mono text-[11px] text-text-secondary">
            {message.length} / {MAX_MESSAGE_LENGTH}
          </span>
        </div>
        <textarea
          id="message"
          name="message"
          required
          minLength={10}
          maxLength={MAX_MESSAGE_LENGTH}
          rows={6}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share context about your team, role, project scope, or technical challenge..."
          className={cn(fieldClassName, "resize-y")}
        />
      </div>

      {feedback.type !== "idle" ? (
        <p
          role={feedback.type === "error" ? "alert" : "status"}
          className={
            feedback.type === "success"
              ? "border border-accent-lime/40 bg-accent-lime/10 px-4 py-3 text-xs leading-relaxed text-accent-lime"
              : "border border-danger/40 bg-danger/10 px-4 py-3 text-xs leading-relaxed text-danger"
          }
        >
          {feedback.message}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
        <Button type="submit" size="lg" disabled={submitting}>
          <Send className="h-4 w-4" aria-hidden="true" />
          <span>{submitting ? "Sending..." : "Send Message"}</span>
        </Button>

        <p className="inline-flex items-center gap-2 font-mono text-[11px] text-text-secondary">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-sky-400" aria-hidden="true" />
          <span>Rate-limited · No raw IPs stored</span>
        </p>
      </div>
    </form>
  );
}