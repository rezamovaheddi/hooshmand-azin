import { apiError, apiOk, requestId } from "@/lib/api";
import { can, currentUser } from "@/lib/api-auth";
import { db } from "@/lib/db";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = requestId(request); const actor = await currentUser();
  if (!actor) return apiError(401, "نیاز به ورود دارید", "UNAUTHORIZED", {}, id);
  if (!can(actor, "content.read")) return apiError(403, "دسترسی مجاز نیست", "FORBIDDEN", {}, id);
  const revisionId = Number((await params).id);
  if (!Number.isSafeInteger(revisionId) || revisionId < 1) return apiError(400, "شناسه معتبر نیست", "INVALID_ID", {}, id);
  const revision = await db.contentRevision.findUnique({ where: { id: revisionId } });
  if (!revision || (!can(actor, "content.approve") && revision.submittedById !== actor.id)) return apiError(404, "محتوا پیدا نشد", "NOT_FOUND", {}, id);
  return apiOk({ ...revision, payload: JSON.parse(revision.payload) }, 200, id);
}
