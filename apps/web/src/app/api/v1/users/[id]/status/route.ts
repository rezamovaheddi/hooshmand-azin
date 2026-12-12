import { z } from "zod";
import { db } from "@/lib/db";
import { apiError, apiOk, jsonBody, requestId, zodErrors } from "@/lib/api";
import { can, currentUser, revokeUserSessions } from "@/lib/api-auth";

const schema = z.object({ active: z.boolean() });
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = requestId(request); const actor = await currentUser();
  if (!actor) return apiError(401, "نیاز به ورود دارید", "UNAUTHORIZED", {}, id);
  if (!can(actor, "users.manage")) return apiError(403, "دسترسی مجاز نیست", "FORBIDDEN", {}, id);
  const userId = Number((await params).id); const parsed = schema.safeParse(await jsonBody(request));
  if (!Number.isSafeInteger(userId) || userId < 1) return apiError(400, "شناسه معتبر نیست", "INVALID_ID", {}, id);
  if (!parsed.success) return apiError(422, "ورودی نامعتبر است", "VALIDATION_ERROR", zodErrors(parsed.error), id);
  if (userId === actor.id && !parsed.data.active) return apiError(409, "نمی‌توانید حساب خودتان را غیرفعال کنید", "SELF_DEACTIVATION", {}, id);
  const user = await db.user.findFirst({ where: { id: userId, deletedAt: null }, include: { role: true } });
  if (!user) return apiError(404, "کاربر پیدا نشد", "NOT_FOUND", {}, id);
  await db.user.update({ where: { id: userId }, data: { isActive: parsed.data.active } });
  if (!parsed.data.active) await revokeUserSessions(userId);
  await db.auditLog.create({ data: { userId: actor.id, action: parsed.data.active ? "user.activate" : "user.deactivate", entityType: "User", entityId: userId } });
  return apiOk({ active: parsed.data.active }, 200, id);
}
