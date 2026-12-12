import { apiError, apiOk, requestId } from "@/lib/api";
import { can, currentUser } from "@/lib/api-auth";
import { db } from "@/lib/db";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = requestId(request); const actor = await currentUser();
  if (!actor) return apiError(401, "نیاز به ورود دارید", "UNAUTHORIZED", {}, id);
  if (!can(actor, "products.read")) return apiError(403, "دسترسی مجاز نیست", "FORBIDDEN", {}, id);
  const productId = Number((await params).id);
  if (!Number.isSafeInteger(productId) || productId < 1) return apiError(400, "شناسه معتبر نیست", "INVALID_ID", {}, id);
  const product = await db.product.findFirst({ where: { id: productId, deletedAt: null }, include: { category: { include: { translations: true } }, translations: true, specifications: true } });
  if (!product) return apiError(404, "محصول پیدا نشد", "NOT_FOUND", {}, id);
  return apiOk({ product }, 200, id);
}
