import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { contactSchema, rateLimit } from "@/lib/contact";

// Contact message endpoint — showcase build (D-016). No pricing fields; plain
// message only. Anti-spam: honeypot + self-hosted rate limit (§11.3 pattern).

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown";

  const limited = rateLimit(ip);
  if (!limited.ok) {
    return NextResponse.json(
      { ok: false, error: "rate_limited", retryAfterSec: limited.retryAfterSec },
      { status: 429, headers: { "Retry-After": String(limited.retryAfterSec) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "validation", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const data = parsed.data;

  const message = await db.contactMessage.create({
    data: {
      name: data.name,
      lastName: data.lastName || null,
      email: data.email,
      phone: data.phone || null,
      address: data.address || null,
      message: data.message,
      consent: data.consent,
      locale: data.locale,
      status: "New",
      ip,
    },
  });

  await db.auditLog.create({
    data: {
      action: "contact.message",
      entityType: "ContactMessage",
      entityId: message.id,
      detail: JSON.stringify({ locale: data.locale, length: data.message.length }),
      ip,
    },
  });

  return NextResponse.json({ ok: true });
}
