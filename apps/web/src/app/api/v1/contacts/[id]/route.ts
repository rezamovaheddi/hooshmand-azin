import { apiError, apiOk, requestId } from "@/lib/api";
import { can, currentUser } from "@/lib/api-auth";
import { db } from "@/lib/db";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = requestId(request); const actor = await currentUser();
  if (!actor) return apiError(401, "نیاز به ورود دارید", "UNAUTHORIZED", {}, id);
  if (!can(actor, "contacts.read")) return apiError(403, "دسترسی مجاز نیست", "FORBIDDEN", {}, id);
  const contactId = Number((await params).id);
  if (!Number.isSafeInteger(contactId) || contactId < 1) return apiError(400, "شناسه معتبر نیست", "INVALID_ID", {}, id);
  const contact = await db.contactMessage.findFirst({ where: { id: contactId, deletedAt: null } });
  if (!contact) return apiError(404, "تماس پیدا نشد", "NOT_FOUND", {}, id);
  return apiOk({ contact }, 200, id);
}
