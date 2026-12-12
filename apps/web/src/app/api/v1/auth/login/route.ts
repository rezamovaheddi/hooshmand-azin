import { z } from "zod";
import { db } from "@/lib/db";
import { apiError, apiOk, jsonBody, requestId, zodErrors } from "@/lib/api";
import { clientIp, createSession, rateLimit, setSessionCookie, verifyPassword } from "@/lib/api-auth";

const schema = z.object({ identifier: z.string().trim().min(3).max(200), password: z.string().min(1).max(128) });
function safeUser(user: { id: number; username: string; email: string; name: string; role: { name: string }; mustChangePassword: boolean }) {
  return { id: user.id, username: user.username, email: user.email, name: user.name, role: user.role.name, mustChangePassword: user.mustChangePassword };
}

export async function POST(request: Request) {
  const id = requestId(request);
  const parsed = schema.safeParse(await jsonBody(request));
  if (!parsed.success) return apiError(422, "ورودی نامعتبر است", "VALIDATION_ERROR", zodErrors(parsed.error), id);
  const key = `${clientIp(request)}:${parsed.data.identifier.toLowerCase()}`;
  const limited = rateLimit(key, 5, 15 * 60 * 1000);
  if (!limited.ok) {
    const response = apiError(429, "تلاش‌های ورود بیش از حد مجاز است", "RATE_LIMITED", {}, id);
    response.headers.set("Retry-After", String(limited.retryAfterSec));
    return response;
  }
  const user = await db.user.findFirst({ where: { deletedAt: null, OR: [{ username: parsed.data.identifier }, { email: parsed.data.identifier.toLowerCase() }] }, include: { role: true } });
  if (!user || !user.isActive || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    await db.auditLog.create({ data: { action: "auth.login_failed", detail: JSON.stringify({ identifier: parsed.data.identifier.slice(0, 80) }), ip: clientIp(request) } }).catch(() => undefined);
    return apiError(401, "نام کاربری یا رمز عبور نادرست است", "INVALID_CREDENTIALS", {}, id);
  }
  const raw = await createSession(user.id, request);
  await setSessionCookie(raw);
  await db.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await db.auditLog.create({ data: { userId: user.id, action: "auth.login", entityType: "User", entityId: user.id, ip: clientIp(request) } });
  return apiOk({ user: safeUser(user) }, 200, id);
}
