"use client";

import { Send } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface FormFeedback {
  type: "idle" | "success" | "error";
  message: string;
}

const fieldClassName =
  "w-full border border-border-subtle bg-bg-primary px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-secondary/60 focus:border-accent-lime focus:outline-none";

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
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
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
            required
            minLength={2}
            maxLength={120}
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
            placeholder="Jane Doe"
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
        <label
          htmlFor="message"
          className="block font-mono text-xs uppercase tracking-wider text-text-secondary"
        >
          Message *
        </label>
        <textarea
          id="message"
          name="message"
          required
          minLength={10}
          maxLength={5000}
          rows={6}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share context about your team, role, or technical problem..."
          className={fieldClassName}
        />
      </div>

      {feedback.type !== "idle" ? (
        <p
          role={feedback.type === "error" ? "alert" : "status"}
          className={
            feedback.type === "success"
              ? "border border-accent-lime/40 bg-accent-lime/10 px-4 py-3 text-xs text-accent-lime"
              : "border border-danger/40 bg-danger/10 px-4 py-3 text-xs text-danger"
          }
        >
          {feedback.message}
        </p>
      ) : null}

      <Button type="submit" size="lg" disabled={submitting}>
        <Send className="h-4 w-4" aria-hidden="true" />
        <span>{submitting ? "Sending..." : "Send Message"}</span>
      </Button>
    </form>
  );
}