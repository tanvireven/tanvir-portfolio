import { createHash } from "node:crypto";
import { type NextRequest, NextResponse } from "next/server";
import { getServerEnv } from "@/config/env";
import { contactFormSchema } from "@/features/contact/schemas";
import { createClient } from "@/lib/supabase/server";

function extractClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || "unknown";
}

function hashIp(ip: string, salt: string): string {
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = contactFormSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Please check all required fields.";
    return NextResponse.json({ ok: false, error: firstIssue }, { status: 400 });
  }

  // Honeypot check: return silent success without writing spam to PostgreSQL.
  if (parsed.data.website.trim().length > 0) {
    return NextResponse.json({
      ok: true,
      message: "Message received. Thank you for reaching out.",
    });
  }

  const env = getServerEnv();
  const salt = env.CONTACT_RATE_LIMIT_SALT ?? "local-dev-contact-salt-replace-in-prod";
  const ipHash = hashIp(extractClientIp(request), salt);
  const userAgent = request.headers.get("user-agent")?.slice(0, 300) ?? null;

  const supabase = await createClient();

  const { data: rateLimited, error: rateError } = await supabase.rpc("is_contact_rate_limited", {
    p_ip_hash: ipHash,
    p_window_minutes: 15,
    p_max_count: 5,
  });

  if (rateError) {
    console.error("Contact rate-limit check failed:", rateError.message);
  } else if (rateLimited) {
    return NextResponse.json(
      {
        ok: false,
        error: "Too many messages submitted recently. Please wait 15 minutes and try again.",
      },
      { status: 429 }
    );
  }

  const { error: insertError } = await supabase.from("contact_messages").insert({
    sender_name: parsed.data.senderName,
    sender_email: parsed.data.senderEmail,
    subject: parsed.data.subject,
    message: parsed.data.message,
    status: "unread",
    ip_hash: ipHash,
    user_agent: userAgent,
  });

  if (insertError) {
    console.error("Contact message insert failed:", insertError.message);
    return NextResponse.json(
      { ok: false, error: "Could not save your message. Please try again later." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      message: "Message sent successfully. Thank you for reaching out — I will respond soon.",
    },
    { status: 201 }
  );
}