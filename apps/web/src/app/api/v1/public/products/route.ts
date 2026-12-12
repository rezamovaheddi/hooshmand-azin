import { apiError, apiOk, requestId } from "@/lib/api";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  const id = requestId(request); const url = new URL(request.url); const search = url.searchParams.get("q")?.trim();
  const products = await db.product.findMany({ where: { deletedAt: null, status: "Published", ...(search ? { OR: [{ slug: { contains: search } }, { translations: { some: { name: { contains: search }, status: "Published" } } }] } : {}) }, include: { category: true, translations: { where: { status: "Published" } } }, orderBy: { updatedAt: "desc" }, take: 100 });
  return apiOk({ items: products }, 200, id);
}
