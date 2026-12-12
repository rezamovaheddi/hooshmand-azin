import { apiError, apiOk, requestId } from "@/lib/api";
import { can, currentUser } from "@/lib/api-auth";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  const id = requestId(request); const actor = await currentUser();
  if (!actor) return apiError(401, "نیاز به ورود دارید", "UNAUTHORIZED", {}, id);
  if (!can(actor, "content.request") && !can(actor, "content.approve")) return apiError(403, "دسترسی مجاز نیست", "FORBIDDEN", {}, id);
  const rows = await db.approvalRequest.findMany({ where: { entityType: "ContentRevision", ...(can(actor, "content.approve") ? {} : { requestedById: actor.id }) }, orderBy: { createdAt: "desc" }, take: 100 });
  return apiOk({ items: rows.map((row) => ({ ...row, payload: JSON.parse(row.payload) })) }, 200, id);
}
