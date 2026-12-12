import { z } from "zod";
import { db } from "@/lib/db";
import { apiError, apiOk, jsonBody, requestId, zodErrors } from "@/lib/api";
import { can, currentUser } from "@/lib/api-auth";

const schema = z.object({ contentType: z.enum(["site", "page", "banner"]), contentKey: z.string().regex(/^[A-Za-z0-9._:-]{2,120}$/), locale: z.enum(["fa", "en", "ru"]), value: z.string().max(100_000) });

export async function GET(request: Request) {
  const id = requestId(request); const actor = await currentUser();
  if (!actor) return apiError(401, "نیاز به ورود دارید", "UNAUTHORIZED", {}, id);
  if (!can(actor, "content.read")) return apiError(403, "دسترسی مجاز نیست", "FORBIDDEN", {}, id);
  const rows = await db.contentRevision.findMany({ where: can(actor, "content.approve") ? {} : { submittedById: actor.id }, orderBy: { updatedAt: "desc" }, take: 200 });
  return apiOk({ items: rows.map((row) => ({ ...row, payload: JSON.parse(row.payload) })) }, 200, id);
}

export async function POST(request: Request) {
  const id = requestId(request); const actor = await currentUser();
  if (!actor) return apiError(401, "نیاز به ورود دارید", "UNAUTHORIZED", {}, id);
  if (!can(actor, "content.request")) return apiError(403, "ثبت درخواست محتوا مجاز نیست", "FORBIDDEN", {}, id);
  const parsed = schema.safeParse(await jsonBody(request));
  if (!parsed.success) return apiError(422, "ورودی نامعتبر است", "VALIDATION_ERROR", zodErrors(parsed.error), id);
  const payload = JSON.stringify({ contentType: parsed.data.contentType, contentKey: parsed.data.contentKey, locale: parsed.data.locale, value: parsed.data.value });
  const result = await db.$transaction(async (tx) => {
    const revision = await tx.contentRevision.create({ data: { contentType: parsed.data.contentType, contentKey: parsed.data.contentKey, locale: parsed.data.locale, payload, submittedById: actor.id, status: "PENDING" } });
    const approval = await tx.approvalRequest.create({ data: { entityType: "ContentRevision", entityId: revision.id, requestedById: actor.id, status: "PENDING", payload } });
    const admins = await tx.user.findMany({ where: { isActive: true, deletedAt: null, role: { name: "SystemAdmin" } }, select: { id: true } });
    if (admins.length) await tx.notification.createMany({ data: admins.map((admin) => ({ userId: admin.id, type: "approval.requested", title: "درخواست محتوا", message: "یک درخواست تغییر محتوا برای بررسی ثبت شده است." })) });
    return { revisionId: revision.id, approvalId: approval.id };
  });
  return apiOk(result, 201, id);
}
