import { Prisma } from "@prisma/client";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ADMIN_COOKIE, verifyToken } from "@/lib/auth";
import { db } from "@/lib/db";

// Build a latin kebab-case slug from a product name.
const FA_TO_EN: Record<string, string> = {
  "کنجاله سویا": "soybean-meal",
  "کنجاله ذرت": "corn-meal",
  "ذرت دامی": "feed-corn",
  "جو دوسر": "feed-barley",
  "گندم دامی": "feed-wheat",
  "کلزا": "canola",
  "کنجاله کلزا": "canola-meal",
  "آنتی‌اکسیدان‌ها": "antioxidants",
  "اسیدهای آمینه": "amino-acids",
  "یونجه": "alfalfa",
  "یونجه (خویش)": "alfalfa-hay",
  "DDGS ذرت": "corn-ddgs",
  "پالپ چغندرقند": "sugar-beet-pulp",
  "تفاله گندم": "wheat-bran",
};

function slugify(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "";
  const normalized = trimmed.replace(/[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000\u0610-\u0611]/g, " ");
  const key = normalized.replace(/\s+/g, " ").trim();
  const known = FA_TO_EN[key];
  if (known) return known;
  const latin = normalized.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");
  if (latin) return latin.slice(0, 80);
  return `product-${Date.now()}`;
}

async function uniqueSlug(tx: Prisma.TransactionClient, base: string): Promise<string> {
  let candidate = base || `product-${Date.now()}`;
  let n = 2;
  for (;;) {
    const clash = await tx.product.findFirst({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!clash) return candidate;
    candidate = `${base}-${n}`;
    n += 1;
  }
}

// POST { id, locale, name?, shortIntro?, status?, priceToman?,
//        create?, nameFa?, shortIntroFa?, categorySlug?, isDemo? }
export async function POST(request: Request) {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  if (!token || !(await verifyToken(token))) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  let body: {
    id?: number; locale?: string; name?: string; shortIntro?: string; status?: string;
    priceToman?: number | null; priceBasis?: string | null;
    create?: boolean; nameFa?: string; shortIntroFa?: string; categorySlug?: string; isDemo?: boolean;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ ok: false, error: "bad_input" }, { status: 400 });
  }
  if ((body.name !== undefined && typeof body.name !== "string") ||
      (body.shortIntro !== undefined && typeof body.shortIntro !== "string") ||
      (body.nameFa !== undefined && typeof body.nameFa !== "string") ||
      (body.shortIntroFa !== undefined && typeof body.shortIntroFa !== "string") ||
      (body.categorySlug !== undefined && typeof body.categorySlug !== "string")) {
    return NextResponse.json({ ok: false, error: "bad_input" }, { status: 400 });
  }

  if (body.priceToman != null && (!["ton","kg"].includes(body.priceBasis ?? "") || !Number.isInteger(body.priceToman) || body.priceToman > 2147483647)) return NextResponse.json({ok:false,error:"bad_price"}, {status:400});

  // ---------- CREATE branch (new product) ----------
  if (body.create === true) {
    const nameFa = (body.nameFa ?? "").trim().slice(0, 200);
    const shortIntroFa = (body.shortIntroFa ?? "").trim().slice(0, 600);
    const categorySlug = (body.categorySlug ?? "").trim();
    if (!nameFa || !categorySlug) {
      return NextResponse.json({ ok: false, error: "missing_fields" }, { status: 400 });
    }
    const validStatus = ["Draft", "Review", "Approved", "Published"];
    if (body.status && !validStatus.includes(body.status)) {
      return NextResponse.json({ ok: false, error: "bad_status" }, { status: 400 });
    }
    let priceToman: number | null = null;
    if (body.priceToman !== undefined && body.priceToman !== null) {
      if (typeof body.priceToman !== "number" || !Number.isFinite(body.priceToman) || body.priceToman < 0) {
        return NextResponse.json({ ok: false, error: "bad_price" }, { status: 400 });
      }
      priceToman = Math.round(body.priceToman);
    }
    const created = await db.$transaction(async (tx) => {
      const cat = await tx.productCategory.findFirst({
        where: { slug: categorySlug, deletedAt: null },
        select: { id: true },
      });
      if (!cat) return null;

      const slug = await uniqueSlug(tx, slugify(nameFa));
      const status = body.status ?? "Draft";
      const product = await tx.product.create({
        data: {
          slug,
          categoryId: cat.id,
          status,
          isDemo: body.isDemo === true,
          priceBasis: priceToman === null ? null : body.priceBasis,
          priceToman,
          translations: { create: { locale: "fa", name: nameFa, shortIntro: shortIntroFa || null, status } },
        },
        select: { id: true, slug: true },
      });
      await tx.auditLog.create({
        data: {
          action: "admin.product.create",
          entityType: "Product",
          entityId: product.id,
          detail: JSON.stringify({ slug, categoryId: cat.id, name: nameFa, priceToman }),
        },
      });
      return product;
    });
    if (!created) {
      return NextResponse.json({ ok: false, error: "bad_category" }, { status: 400 });
    }
    return NextResponse.json({ ok: true, ...created });
  }

  // ---------- EDIT branch (existing product) ----------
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
    create: { ...data, productId: body.id, locale: body.locale, name: data.name ?? "بدون نام", status: data.status ?? "Draft" },
  });

  if (body.status || priceToman !== undefined) {
    await db.product.update({
      where: { id: body.id },
      data: { ...(body.status ? { status: body.status } : {}), ...(priceToman !== undefined ? { priceToman, priceBasis: priceToman === null ? null : body.priceBasis } : {}) },
    });
  }

  await db.auditLog.create({
    data: { action: "admin.product.update", entityType: "Product", entityId: body.id, detail: JSON.stringify({ locale: body.locale, fields: Object.keys(data) }) },
  });

  return NextResponse.json({ ok: true });
}
