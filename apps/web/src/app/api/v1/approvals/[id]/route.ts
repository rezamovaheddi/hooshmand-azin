import { z } from "zod";
import { db } from "@/lib/db";
import { apiError, apiOk, jsonBody, requestId, zodErrors } from "@/lib/api";
import { can, currentUser } from "@/lib/api-auth";

const rejectSchema = z.object({ reason: z.string().trim().min(3).max(1_000) });
function parse(value: string) { try { return JSON.parse(value) as Record<string, any>; } catch { return {}; } }

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = requestId(request); const actor = await currentUser();
  if (!actor) return apiError(401, "نیاز به ورود دارید", "UNAUTHORIZED", {}, id);
  if (!can(actor, "products.approve") && !can(actor, "content.approve")) return apiError(403, "دسترسی مجاز نیست", "FORBIDDEN", {}, id);
  const approvalId = Number((await params).id);
  if (!Number.isSafeInteger(approvalId) || approvalId < 1) return apiError(400, "شناسه معتبر نیست", "INVALID_ID", {}, id);
  const row = await db.approvalRequest.findUnique({ where: { id: approvalId }, include: { requester: { select: { id: true, username: true, name: true } }, reviewer: { select: { id: true, username: true, name: true } } } });
  if (!row) return apiError(404, "درخواست پیدا نشد", "NOT_FOUND", {}, id);
  if (row.entityType === "ProductRevision" && !can(actor, "products.approve")) return apiError(403, "دسترسی مجاز نیست", "FORBIDDEN", {}, id);
  if (row.entityType === "ContentRevision" && !can(actor, "content.approve")) return apiError(403, "دسترسی مجاز نیست", "FORBIDDEN", {}, id);
  return apiOk({ ...row, payload: parse(row.payload) }, 200, id);
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = requestId(request); const actor = await currentUser();
  if (!actor) return apiError(401, "نیاز به ورود دارید", "UNAUTHORIZED", {}, id);
  const approvalId = Number((await params).id); const action = new URL(request.url).searchParams.get("action") === "reject" ? "reject" : "approve";
  if (!Number.isSafeInteger(approvalId) || approvalId < 1) return apiError(400, "شناسه معتبر نیست", "INVALID_ID", {}, id);
  const approval = await db.approvalRequest.findUnique({ where: { id: approvalId } });
  if (!approval) return apiError(404, "درخواست پیدا نشد", "NOT_FOUND", {}, id);
  const required = approval.entityType === "ProductRevision" ? "products.approve" : "content.approve";
  if (!can(actor, required)) return apiError(403, "دسترسی مجاز نیست", "FORBIDDEN", {}, id);
  if (approval.status !== "PENDING") return apiError(409, "این درخواست قبلاً بررسی شده است", "ALREADY_REVIEWED", {}, id);
  let reason = "";
  if (action === "reject") {
    const parsed = rejectSchema.safeParse(await jsonBody(request));
    if (!parsed.success) return apiError(422, "دلیل رد لازم است", "VALIDATION_ERROR", zodErrors(parsed.error), id);
    reason = parsed.data.reason;
  }
  const payload = parse(approval.payload);
  try {
    await db.$transaction(async (tx) => {
      if (approval.entityType === "ProductRevision") {
        const revision = await tx.productRevision.findUnique({ where: { id: approval.entityId } });
        if (!revision) throw new Error("REVISION_NOT_FOUND");
        if (action === "approve") {
          const categoryId = Number(payload.categoryId);
          await tx.product.update({ where: { id: revision.productId }, data: { ...(Number.isSafeInteger(categoryId) && categoryId > 0 ? { categoryId } : {}), imagePath: payload.imagePath || undefined, priceToman: payload.priceToman ?? undefined, priceBasis: payload.priceBasis ?? undefined, status: "Published", verifiedAt: new Date() } });
          await tx.productTranslation.upsert({ where: { productId_locale: { productId: revision.productId, locale: payload.locale || "fa" } }, update: { name: payload.name, shortIntro: payload.shortIntro || null, description: payload.description || null, status: "Published" }, create: { productId: revision.productId, locale: payload.locale || "fa", name: payload.name, shortIntro: payload.shortIntro || null, description: payload.description || null, status: "Published" } });
          await tx.productPriceHistory.create({ data: { productId: revision.productId, priceToman: payload.priceToman ?? null, priceBasis: payload.priceBasis ?? null, source: "approval", changedById: actor.id } });
        }
        await tx.productRevision.update({ where: { id: revision.id }, data: { status: action === "approve" ? "APPROVED" : "REJECTED", rejectionReason: action === "reject" ? reason : null } });
      } else if (approval.entityType === "ContentRevision") {
        const revision = await tx.contentRevision.findUnique({ where: { id: approval.entityId } });
        if (!revision) throw new Error("REVISION_NOT_FOUND");
        if (action === "approve") {
          const value = String(payload.value ?? "");
          await tx.setting.upsert({ where: { key: payload.contentKey }, update: { value }, create: { key: payload.contentKey, value } });
          await tx.siteContent.upsert({ where: { contentKey_locale: { contentKey: payload.contentKey, locale: payload.locale || revision.locale } }, update: { value, status: "PUBLISHED" }, create: { contentKey: payload.contentKey, locale: payload.locale || revision.locale, value, status: "PUBLISHED" } });
        }
        await tx.contentRevision.update({ where: { id: revision.id }, data: { status: action === "approve" ? "APPROVED" : "REJECTED", reviewedById: actor.id, rejectionReason: action === "reject" ? reason : null } });
      } else throw new Error("UNKNOWN_APPROVAL");
      await tx.approvalRequest.update({ where: { id: approval.id }, data: { status: action === "approve" ? "APPROVED" : "REJECTED", reviewedById: actor.id, reviewedAt: new Date(), rejectionReason: action === "reject" ? reason : null } });
      await tx.approvalHistory.create({ data: { approvalId: approval.id, actorId: actor.id, action: action.toUpperCase(), reason: reason || null } });
      await tx.notification.create({ data: { userId: approval.requestedById, type: `approval.${action}`, title: action === "approve" ? "درخواست تأیید شد" : "درخواست رد شد", message: action === "approve" ? "درخواست شما تأیید و منتشر شد." : `درخواست شما رد شد: ${reason}` } });
      await tx.auditLog.create({ data: { userId: actor.id, action: `approval.${action}`, entityType: approval.entityType, entityId: approval.entityId, detail: JSON.stringify({ approvalId: approval.id, reason: reason || undefined }) } });
    });
    return apiOk({ status: action === "approve" ? "APPROVED" : "REJECTED" }, 200, id);
  } catch (error) {
    if (error instanceof Error && error.message === "REVISION_NOT_FOUND") return apiError(404, "نسخهٔ درخواست پیدا نشد", "NOT_FOUND", {}, id);
    return apiError(500, "بررسی درخواست ناموفق بود", "APPROVAL_FAILED", {}, id);
  }
}
