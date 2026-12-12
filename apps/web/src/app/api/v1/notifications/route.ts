import { z } from "zod";
import { db } from "@/lib/db";
import { apiError, apiOk, jsonBody, requestId, zodErrors } from "@/lib/api";
import { currentUser } from "@/lib/api-auth";

const schema = z.object({ id: z.number().int().positive().optional(), all: z.boolean().optional() });
export async function GET(request: Request) {
  const id = requestId(request); const actor = await currentUser();
  if (!actor) return apiError(401, "نیاز به ورود دارید", "UNAUTHORIZED", {}, id);
  const items = await db.notification.findMany({ where: { userId: actor.id }, orderBy: { createdAt: "desc" }, take: 100 });
  return apiOk({ items }, 200, id);
}
export async function PATCH(request: Request) {
  const id = requestId(request); const actor = await currentUser();
  if (!actor) return apiError(401, "نیاز به ورود دارید", "UNAUTHORIZED", {}, id);
  const parsed = schema.safeParse(await jsonBody(request));
  if (!parsed.success) return apiError(422, "ورودی نامعتبر است", "VALIDATION_ERROR", zodErrors(parsed.error), id);
  if (parsed.data.all) await db.notification.updateMany({ where: { userId: actor.id, readAt: null }, data: { readAt: new Date() } });
  else if (parsed.data.id) await db.notification.updateMany({ where: { id: parsed.data.id, userId: actor.id }, data: { readAt: new Date() } });
  return apiOk({ updated: true }, 200, id);
}
