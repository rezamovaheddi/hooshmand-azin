import { apiError, apiOk, requestId } from "@/lib/api";
import { db } from "@/lib/db";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = requestId(request); const productId = Number((await params).id);
  if (!Number.isSafeInteger(productId) || productId < 1) return apiError(400, "شناسه معتبر نیست", "INVALID_ID", {}, id);
  const product = await db.product.findFirst({ where: { id: productId, deletedAt: null, status: "Published" }, include: { category: true, translations: { where: { status: "Published" } }, specifications: { where: { status: "Verified" } } } });
  if (!product) return apiError(404, "محصول منتشرشده پیدا نشد", "NOT_FOUND", {}, id);
  return apiOk({ product }, 200, id);
}
