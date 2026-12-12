import { z } from "zod";
import { db } from "@/lib/db";
import { apiError, apiOk, jsonBody, requestId, zodErrors } from "@/lib/api";
import { clientIp, createSession, currentUser, hashPassword, revokeUserSessions, setSessionCookie, verifyPassword } from "@/lib/api-auth";

const schema = z.object({ currentPassword: z.string().min(1), newPassword: z.string().min(10).max(128), confirmation: z.string().min(10).max(128) }).refine((x) => x.newPassword === x.confirmation, { path: ["confirmation"], message: "تکرار رمز عبور یکسان نیست" });

export async function POST(request: Request) {
  const id = requestId(request);
  const user = await currentUser();
  if (!user) return apiError(401, "نیاز به ورود دارید", "UNAUTHORIZED", {}, id);
  const parsed = schema.safeParse(await jsonBody(request));
  if (!parsed.success) return apiError(422, "ورودی نامعتبر است", "VALIDATION_ERROR", zodErrors(parsed.error), id);
  if (!(await verifyPassword(parsed.data.currentPassword, user.passwordHash))) return apiError(401, "رمز فعلی نادرست است", "INVALID_PASSWORD", {}, id);
  await db.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(parsed.data.newPassword), mustChangePassword: false } });
  await revokeUserSessions(user.id);
  const raw = await createSession(user.id, request);
  await setSessionCookie(raw);
  await db.auditLog.create({ data: { userId: user.id, action: "auth.password_changed", entityType: "User", entityId: user.id, ip: clientIp(request) } });
  return apiOk({ changed: true }, 200, id);
}
