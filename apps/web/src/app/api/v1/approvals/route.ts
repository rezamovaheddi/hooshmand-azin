import { apiError, apiOk, requestId } from "@/lib/api";
import { can, currentUser } from "@/lib/api-auth";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  const id = requestId(request); const actor = await currentUser();
  if (!actor) return apiError(401, "نیاز به ورود دارید", "UNAUTHORIZED", {}, id);
  if (!can(actor, "products.approve") && !can(actor, "content.approve")) return apiError(403, "دسترسی مجاز نیست", "FORBIDDEN", {}, id);
  const status = new URL(request.url).searchParams.get("status") || "PENDING";
  const rows = await db.approvalRequest.findMany({ where: { ...(status === "ALL" ? {} : { status }) }, include: { requester: { select: { id: true, username: true, name: true } }, reviewer: { select: { id: true, username: true, name: true } } }, orderBy: { createdAt: "desc" }, take: 200 });
  const filtered = rows.filter((row) => row.entityType === "ProductRevision" ? can(actor, "products.approve") : can(actor, "content.approve"));
  return apiOk({ items: filtered.map((row) => ({ id: row.id, entityType: row.entityType, entityId: row.entityId, status: row.status, payload: JSON.parse(row.payload), rejectionReason: row.rejectionReason, requestedBy: row.requester, reviewedBy: row.reviewer, createdAt: row.createdAt, reviewedAt: row.reviewedAt })) }, 200, id);
}
