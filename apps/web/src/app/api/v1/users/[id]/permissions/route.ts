import { z } from "zod";
import { db } from "@/lib/db";
import { apiError, apiOk, jsonBody, requestId, zodErrors } from "@/lib/api";
import { can, currentUser } from "@/lib/api-auth";

const schema = z.object({ permissions: z.array(z.object({ key: z.string().min(2).max(100), allowed: z.boolean() })).max(100) });
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = requestId(request); const actor = await currentUser();
  if (!actor) return apiError(401, "نیاز به ورود دارید", "UNAUTHORIZED", {}, id);
  if (!can(actor, "users.manage")) return apiError(403, "دسترسی مجاز نیست", "FORBIDDEN", {}, id);
  const userId = Number((await params).id); const parsed = schema.safeParse(await jsonBody(request));
  if (!Number.isSafeInteger(userId) || userId < 1) return apiError(400, "شناسه معتبر نیست", "INVALID_ID", {}, id);
  if (!parsed.success) return apiError(422, "ورودی نامعتبر است", "VALIDATION_ERROR", zodErrors(parsed.error), id);
  const target = await db.user.findFirst({ where: { id: userId, deletedAt: null }, include: { role: true } });
  if (!target) return apiError(404, "کاربر پیدا نشد", "NOT_FOUND", {}, id);
  const known = await db.permission.findMany({ where: { key: { in: parsed.data.permissions.map((x) => x.key) } }, select: { id: true, key: true } });
  if (known.length !== parsed.data.permissions.length) return apiError(422, "مجوز ناشناخته است", "INVALID_PERMISSION", {}, id);
  await db.$transaction(async (tx) => {
    for (const item of parsed.data.permissions) {
      const permission = known.find((x) => x.key === item.key)!;
      await tx.userPermission.upsert({ where: { userId_permissionId: { userId, permissionId: permission.id } }, update: { allowed: item.allowed }, create: { userId, permissionId: permission.id, allowed: item.allowed } });
    }
    await tx.auditLog.create({ data: { userId: actor.id, action: "user.permissions.update", entityType: "User", entityId: userId, detail: JSON.stringify({ keys: parsed.data.permissions.map((x) => x.key) }) } });
  });
  return apiOk({ updated: true }, 200, id);
}
