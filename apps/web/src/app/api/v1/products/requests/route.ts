import { apiError, apiOk, requestId } from "@/lib/api";
import { can, currentUser } from "@/lib/api-auth";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  const id = requestId(request); const actor = await currentUser();
  if (!actor) return apiError(401, "نیاز به ورود دارید", "UNAUTHORIZED", {}, id);
  if (!can(actor, "products.request") && !can(actor, "products.approve")) return apiError(403, "دسترسی مجاز نیست", "FORBIDDEN", {}, id);
  const requests = await db.approvalRequest.findMany({ where: { entityType: "ProductRevision", ...(can(actor, "products.approve") ? {} : { requestedById: actor.id }) }, include: { requester: { select: { id: true, username: true, name: true } } }, orderBy: { createdAt: "desc" }, take: 100 });
  return apiOk({ items: requests.map((r) => ({ id: r.id, entityId: r.entityId, status: r.status, payload: JSON.parse(r.payload), rejectionReason: r.rejectionReason, requestedBy: r.requester, createdAt: r.createdAt, reviewedAt: r.reviewedAt })) }, 200, id);
}
