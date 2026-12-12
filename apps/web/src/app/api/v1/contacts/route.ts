import { apiError, apiOk, requestId } from "@/lib/api";
import { can, currentUser } from "@/lib/api-auth";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  const id = requestId(request); const actor = await currentUser();
  if (!actor) return apiError(401, "نیاز به ورود دارید", "UNAUTHORIZED", {}, id);
  if (!can(actor, "contacts.read")) return apiError(403, "دسترسی مجاز نیست", "FORBIDDEN", {}, id);
  const url = new URL(request.url); const status = url.searchParams.get("status") || undefined;
  const rows = await db.contactMessage.findMany({ where: { deletedAt: null, ...(status ? { status } : {}) }, orderBy: { createdAt: "desc" }, take: 200 });
  return apiOk({ items: rows }, 200, id);
}
