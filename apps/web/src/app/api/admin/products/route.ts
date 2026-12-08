import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ADMIN_COOKIE, verifyToken } from "@/lib/auth";
import { db } from "@/lib/db";

async function requireAdmin(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  return token ? verifyToken(token) : false;
}

// POST { id, locale, name?, shortIntro?, status? } — edit a product's texts/status
export async function POST(request: Request) {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  if (!token || !(await verifyToken(token))) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  let body: { id?: number; locale?: string; name?: string; shortIntro?: string; status?: string; priceToman?: number | null };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  if (!body.id || !body.locale || (body.locale !== "fa" && body.locale !== "en" && body.locale !== "ru")) {
    return NextResponse.json({ ok: false, error: "bad_input" }, { status: 400 });
  }
  const validStatus = ["Draft", "Review", "Approved", "Published"];
  if (body.status && !validStatus.includes(body.status)) {
    return NextResponse.json({ ok: false, error: "bad_status" }, { status: 400 });
  }

  const data: Record<string, string> = {};
  if (body.name !== undefined) data.name = body.name.trim().slice(0, 200);
  if (body.shortIntro !== undefined) data.shortIntro = body.shortIntro.trim().slice(0, 600);
  if (body.status) data.status = body.status;

  let priceToman: number | null | undefined;
  if ("priceToman" in body) {
    if (body.priceToman === null) {
      priceToman = null;
    } else if (typeof body.priceToman === "number" && Number.isFinite(body.priceToman) && body.priceToman >= 0) {
      priceToman = Math.round(body.priceToman);
    } else {
      return NextResponse.json({ ok: false, error: "bad_price" }, { status: 400 });
    }
  }

  await db.productTranslation.upsert({
    where: { productId_locale: { productId: body.id, locale: body.locale } },
    update: data,
    create: { productId: body.id, locale: body.locale, name: data.name ?? "بدون نام", status: data.status ?? "Draft" },
  });

  if (body.status || priceToman !== undefined) {
    await db.product.update({
      where: { id: body.id },
      data: { ...(body.status ? { status: body.status } : {}), ...(priceToman !== undefined ? { priceToman } : {}) },
    });
  }

  await db.auditLog.create({
    data: { action: "admin.product.update", entityType: "Product", entityId: body.id, detail: JSON.stringify({ locale: body.locale, fields: Object.keys(data) }) },
  });

  return NextResponse.json({ ok: true });
}
