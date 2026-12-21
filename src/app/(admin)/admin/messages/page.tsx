import { MessagesInboxClient } from "@/components/admin/messages-inbox-client";
import { getAdminContactMessages } from "@/features/contact/queries";

export const metadata = {
  title: "Contact Inbox",
};

export default async function AdminMessagesPage() {
  const messages = await getAdminContactMessages();

  return (
    <div className="space-y-6">
      <div className="border-b border-border-subtle pb-5">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
          {"// CONTACT_INBOX"}
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-text-primary">
          Contact Messages
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Review inquiries submitted via /contact, mark read or archived, and reply directly.
        </p>
      </div>

      <MessagesInboxClient initialMessages={messages} />
    </div>
  );
}