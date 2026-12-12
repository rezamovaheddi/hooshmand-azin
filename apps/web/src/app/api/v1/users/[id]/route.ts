import { z } from "zod";
import { db } from "@/lib/db";
import { apiError, apiOk, jsonBody, requestId, zodErrors } from "@/lib/api";
import { can, currentUser, hashPassword, revokeUserSessions } from "@/lib/api-auth";
import { ROLES } from "@/lib/rbac";

const patchSchema = z.object({ firstName: z.string().trim().min(2).max(80).optional(), lastName: z.string().trim().min(2).max(80).optional(), phone: z.string().trim().regex(/^0\d{9,11}$/).nullable().optional(), nationalId: z.string().trim().regex(/^\d{10}$/).nullable().optional(), birthDate: z.string().date().nullable().optional(), email: z.string().email().max(200).optional(), password: z.string().min(10).max(128).optional(), role: z.enum([ROLES.SYSTEM_ADMIN, ROLES.SELLER, ROLES.CONTENT_MANAGER]).optional() });
const safe = (u: any) => ({ id: u.id, username: u.username, email: u.email, firstName: u.firstName, lastName: u.lastName, phone: u.phone, nationalId: u.nationalId ? `${u.nationalId.slice(0, 3)}******${u.nationalId.slice(-1)}` : null, birthDate: u.birthDate, name: u.name, role: u.role?.name, isActive: u.isActive, mustChangePassword: u.mustChangePassword, createdAt: u.createdAt, updatedAt: u.updatedAt, lastLoginAt: u.lastLoginAt });

async function guard(request: Request) {
  const actor = await currentUser();
  const id = requestId(request);
  if (!actor) return { actor: null, id, response: apiError(401, "نیاز به ورود دارید", "UNAUTHORIZED", {}, id) };
  if (!can(actor, "users.manage")) return { actor, id, response: apiError(403, "دسترسی مجاز نیست", "FORBIDDEN", {}, id) };
  return { actor, id, response: null };
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await guard(request); if (g.response) return g.response;
  const userId = Number((await params).id);
  if (!Number.isSafeInteger(userId) || userId < 1) return apiError(400, "شناسه معتبر نیست", "INVALID_ID", {}, g.id);
  const user = await db.user.findFirst({ where: { id: userId, deletedAt: null }, include: { role: true, permissions: { include: { permission: true } } } });
  if (!user) return apiError(404, "کاربر پیدا نشد", "NOT_FOUND", {}, g.id);
  return apiOk({ user: { ...safe(user), permissions: user.permissions.map((x) => ({ key: x.permission.key, allowed: x.allowed })) } }, 200, g.id);
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await guard(request); if (g.response) return g.response;
  const userId = Number((await params).id);
  const parsed = patchSchema.safeParse(await jsonBody(request));
  if (!parsed.success) return apiError(422, "ورودی نامعتبر است", "VALIDATION_ERROR", zodErrors(parsed.error), g.id);
  const current = await db.user.findFirst({ where: { id: userId, deletedAt: null }, include: { role: true } });
  if (!current) return apiError(404, "کاربر پیدا نشد", "NOT_FOUND", {}, g.id);
  if (parsed.data.role === ROLES.SYSTEM_ADMIN && g.actor!.role.name !== ROLES.SYSTEM_ADMIN) return apiError(403, "تغییر به مدیر سیستم مجاز نیست", "FORBIDDEN", {}, g.id);
  const role = parsed.data.role ? await db.role.findUnique({ where: { name: parsed.data.role } }) : null;
  const firstName = parsed.data.firstName ?? current.firstName ?? current.name.split(" ")[0];
  const lastName = parsed.data.lastName ?? current.lastName ?? current.name.split(" ").slice(1).join(" ");
  const user = await db.user.update({ where: { id: userId }, data: { ...(parsed.data.firstName ? { firstName: parsed.data.firstName } : {}), ...(parsed.data.lastName ? { lastName: parsed.data.lastName } : {}), name: `${firstName} ${lastName}`.trim(), ...(parsed.data.phone !== undefined ? { phone: parsed.data.phone } : {}), ...(parsed.data.nationalId !== undefined ? { nationalId: parsed.data.nationalId } : {}), ...(parsed.data.birthDate !== undefined ? { birthDate: parsed.data.birthDate ? new Date(`${parsed.data.birthDate}T00:00:00.000Z`) : null } : {}), ...(parsed.data.email ? { email: parsed.data.email.toLowerCase() } : {}), ...(parsed.data.password ? { passwordHash: await hashPassword(parsed.data.password), mustChangePassword: true } : {}), ...(role ? { roleId: role.id } : {}) }, include: { role: true } });
  if (parsed.data.password) await revokeUserSessions(userId);
  await db.auditLog.create({ data: { userId: g.actor!.id, action: "user.update", entityType: "User", entityId: userId, detail: JSON.stringify({ fields: Object.keys(parsed.data).filter((x) => x !== "password") }) } });
  return apiOk({ user: safe(user) }, 200, g.id);
}
