import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ADMIN_COOKIE, verifyToken } from "@/lib/auth";
import { db } from "@/lib/db";

// POST { id, locale, title?, excerpt?, body?, status? } — edit an article's texts
export async function POST(request: Request) {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  if (!token || !(await verifyToken(token))) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  let body: { id?: number; locale?: string; title?: string; excerpt?: string; bodyText?: string; status?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ ok: false, error: "bad_input" }, { status: 400 });
  }

  if (!Number.isInteger(body.id) || !body.id || body.id < 1 || (body.locale !== "fa" && body.locale !== "en" && body.locale !== "ru")) {
    return NextResponse.json({ ok: false, error: "bad_input" }, { status: 400 });
  }
  if ((body.title !== undefined && typeof body.title !== "string") ||
      (body.excerpt !== undefined && typeof body.excerpt !== "string") ||
      (body.bodyText !== undefined && typeof body.bodyText !== "string") ||
      (body.status !== undefined && !["Draft", "Review", "Approved", "Published"].includes(body.status))) {
    return NextResponse.json({ ok: false, error: "bad_input" }, { status: 400 });
  }

  const data: Record<string, string> = {};
  if (body.title !== undefined) data.title = body.title.trim().slice(0, 200);
  if (body.excerpt !== undefined) data.excerpt = body.excerpt.trim().slice(0, 400);
  if (body.bodyText !== undefined) data.body = body.bodyText.slice(0, 20_000);
  if (body.status) data.status = body.status;
  if (Object.keys(data).length === 0) {
    return NextResponse.json({ ok: false, error: "nothing_to_update" }, { status: 400 });
  }

  await db.articleTranslation.upsert({
    where: { articleId_locale: { articleId: body.id, locale: body.locale } },
    update: data,
    create: { ...data, articleId: body.id, locale: body.locale, title: data.title ?? "بدون عنوان", status: data.status ?? "Draft" },
  });

  await db.auditLog.create({
    data: { action: "admin.article.update", entityType: "Article", entityId: body.id, detail: JSON.stringify({ locale: body.locale, fields: Object.keys(data) }) },
  });

  return NextResponse.json({ ok: true });
}
