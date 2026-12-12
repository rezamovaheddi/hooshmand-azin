import { z } from "zod";
import { db } from "@/lib/db";
import { apiError, apiOk, jsonBody, requestId, zodErrors } from "@/lib/api";
import { can, currentUser } from "@/lib/api-auth";
import { createProductRequest } from "@/lib/product-workflow";

const requestSchema = z.object({ productId: z.number().int().positive().optional(), categoryId: z.number().int().positive().optional(), slug: z.string().max(100).optional(), locale: z.enum(["fa", "en", "ru"]).optional(), name: z.string().trim().min(2).max(200), shortIntro: z.string().max(600).optional(), description: z.string().max(20_000).optional(), imagePath: z.string().regex(/^\/[A-Za-z0-9._/-]+$/).max(500).optional(), priceToman: z.number().int().min(0).nullable().optional(), priceBasis: z.enum(["kg", "ton"]).nullable().optional() });

export async function GET(request: Request) {
  const id = requestId(request); const actor = await currentUser();
  if (!actor) return apiError(401, "نیاز به ورود دارید", "UNAUTHORIZED", {}, id);
  if (!can(actor, "products.read")) return apiError(403, "دسترسی مجاز نیست", "FORBIDDEN", {}, id);
  const url = new URL(request.url); const search = url.searchParams.get("q")?.trim();
  const products = await db.product.findMany({ where: { deletedAt: null, ...(search ? { OR: [{ slug: { contains: search } }, { translations: { some: { name: { contains: search } } } }] } : {}) }, include: { category: { include: { translations: { where: { locale: "fa" } } } }, translations: true }, orderBy: { updatedAt: "desc" }, take: 100 });
  return apiOk({ items: products.map((p) => ({ id: p.id, slug: p.slug, status: p.status, category: p.category.slug, imagePath: p.imagePath, priceToman: p.priceToman, priceBasis: p.priceBasis, translations: p.translations.map((t) => ({ locale: t.locale, name: t.name, shortIntro: t.shortIntro, status: t.status })) })) }, 200, id);
}

export async function POST(request: Request) {
  const id = requestId(request); const actor = await currentUser();
  if (!actor) return apiError(401, "نیاز به ورود دارید", "UNAUTHORIZED", {}, id);
  if (!can(actor, "products.request")) return apiError(403, "ثبت درخواست محصول مجاز نیست", "FORBIDDEN", {}, id);
  const parsed = requestSchema.safeParse(await jsonBody(request));
  if (!parsed.success) return apiError(422, "ورودی نامعتبر است", "VALIDATION_ERROR", zodErrors(parsed.error), id);
  if (!parsed.data.productId && !parsed.data.categoryId) return apiError(422, "دسته‌بندی برای محصول جدید لازم است", "CATEGORY_REQUIRED", {}, id);
  try { return apiOk(await createProductRequest(actor.id, parsed.data), 201, id); }
  catch (error) {
    const code = error instanceof Error ? error.message : "";
    if (code === "PRODUCT_NOT_FOUND" || code === "CATEGORY_NOT_FOUND") return apiError(404, "محصول یا دسته‌بندی پیدا نشد", "NOT_FOUND", {}, id);
    return apiError(500, "ثبت درخواست محصول ناموفق بود", "PRODUCT_REQUEST_FAILED", {}, id);
  }
}
