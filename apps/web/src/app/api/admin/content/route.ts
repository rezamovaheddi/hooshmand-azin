import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ADMIN_COOKIE, verifyToken } from "@/lib/auth";
import { db } from "@/lib/db";
import { saveSiteContent, saveSiteImages, DEFAULT_IMAGES } from "@/lib/content";

async function requireAdmin(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  return token ? verifyToken(token) : false;
}

// POST { locale?, content?: {...}, images?: {...} } — save content overrides / image assignments
export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  let body: {
    locale?: string;
    content?: Record<string, unknown>;
    images?: {
      hero?: string;
      productsBanner?: string;
      categories?: Record<string, string>;
      aboutHero?: string;
      aboutPhoto?: string;
      contactBanner?: string;
      ogImage?: string;
    };
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body) ||
      (body.content !== undefined && (typeof body.content !== "object" || body.content === null || Array.isArray(body.content))) ||
      (body.images !== undefined && (typeof body.images !== "object" || body.images === null || Array.isArray(body.images)))) {
    return NextResponse.json({ ok: false, error: "bad_input" }, { status: 400 });
  }

  if (body.locale && body.content) {
    if (body.locale !== "fa" && body.locale !== "en" && body.locale !== "ru") {
      return NextResponse.json({ ok: false, error: "bad_locale" }, { status: 400 });
    }
    await saveSiteContent(body.locale, body.content);
  }

  if (body.images) {
    await saveSiteImages({
      hero: body.images.hero ?? DEFAULT_IMAGES.hero,
      productsBanner: body.images.productsBanner ?? DEFAULT_IMAGES.productsBanner,
      categories: body.images.categories ?? {},
      aboutHero: body.images.aboutHero ?? DEFAULT_IMAGES.aboutHero,
      aboutPhoto: body.images.aboutPhoto ?? DEFAULT_IMAGES.aboutPhoto,
      contactBanner: body.images.contactBanner ?? DEFAULT_IMAGES.contactBanner,
      ogImage: body.images.ogImage ?? DEFAULT_IMAGES.ogImage,
    });
  }

  await db.auditLog.create({
    data: { action: "admin.content.save", entityType: "Setting", detail: JSON.stringify({ hasContent: !!body.content, hasImages: !!body.images }) },
  });

  return NextResponse.json({ ok: true });
}

// GET — current overrides for the editor
export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  const rows = await db.setting.findMany({ where: { key: { startsWith: "site." } } });
  const out: Record<string, unknown> = {};
  for (const r of rows) out[r.key] = JSON.parse(r.value);
  return NextResponse.json({ ok: true, settings: out });
}
