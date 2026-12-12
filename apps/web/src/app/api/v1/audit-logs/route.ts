import { apiError, apiOk, requestId } from "@/lib/api";
import { can, currentUser } from "@/lib/api-auth";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  const id = requestId(request); const actor = await currentUser();
  if (!actor) return apiError(401, "نیاز به ورود دارید", "UNAUTHORIZED", {}, id);
  if (!can(actor, "audit.read")) return apiError(403, "دسترسی مجاز نیست", "FORBIDDEN", {}, id);
  const rows = await db.auditLog.findMany({ include: { user: { select: { id: true, username: true, name: true } } }, orderBy: { createdAt: "desc" }, take: 200 });
  return apiOk({ items: rows }, 200, id);
}
