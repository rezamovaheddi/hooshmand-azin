import { db } from "@/lib/db";

export type ProductRequestInput = {
  productId?: number;
  categoryId?: number;
  slug?: string;
  locale?: string;
  name: string;
  shortIntro?: string;
  description?: string;
  imagePath?: string;
  priceToman?: number | null;
  priceBasis?: string | null;
};

function safeSlug(value: string): string {
  const slug = value.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").slice(0, 70);
  return slug || `product-${Date.now()}`;
}

async function uniqueSlug(tx: any, source: string): Promise<string> {
  const base = safeSlug(source);
  let value = base; let suffix = 2;
  while (await tx.product.findUnique({ where: { slug: value }, select: { id: true } })) value = `${base}-${suffix++}`;
  return value;
}

export async function createProductRequest(actorId: number, input: ProductRequestInput) {
  const locale = input.locale === "en" || input.locale === "ru" ? input.locale : "fa";
  return db.$transaction(async (tx) => {
    let productId = input.productId;
    if (productId) {
      const existing = await tx.product.findFirst({ where: { id: productId, deletedAt: null }, select: { id: true } });
      if (!existing) throw new Error("PRODUCT_NOT_FOUND");
    } else {
      if (!input.categoryId) throw new Error("CATEGORY_REQUIRED");
      const category = await tx.productCategory.findFirst({ where: { id: input.categoryId, deletedAt: null }, select: { id: true } });
      if (!category) throw new Error("CATEGORY_NOT_FOUND");
      const product = await tx.product.create({ data: { slug: await uniqueSlug(tx, input.slug || input.name), categoryId: category.id, status: "Draft", isDemo: false, priceToman: null, translations: { create: { locale, name: input.name, shortIntro: input.shortIntro || null, description: input.description || null, status: "Draft" } } }, select: { id: true } });
      productId = product.id;
    }
    const payload = JSON.stringify({ productId, categoryId: input.categoryId, locale, name: input.name, shortIntro: input.shortIntro || null, description: input.description || null, imagePath: input.imagePath || null, priceToman: input.priceToman ?? null, priceBasis: input.priceBasis ?? null });
    const revision = await tx.productRevision.create({ data: { productId, submittedById: actorId, payload, status: "PENDING" } });
    const approval = await tx.approvalRequest.create({ data: { entityType: "ProductRevision", entityId: revision.id, requestedById: actorId, status: "PENDING", payload } });
    const admins = await tx.user.findMany({ where: { isActive: true, deletedAt: null, role: { name: "SystemAdmin" } }, select: { id: true } });
    if (admins.length) await tx.notification.createMany({ data: admins.map((admin) => ({ userId: admin.id, type: "approval.requested", title: "درخواست محصول جدید", message: "یک درخواست محصول برای بررسی ثبت شده است." })) });
    return { approvalId: approval.id, revisionId: revision.id, productId };
  });
}
