import { z } from "zod";
import { db } from "@/lib/db";
import { apiError, apiOk, jsonBody, requestId, zodErrors } from "@/lib/api";
import { currentUser, hashPassword, can } from "@/lib/api-auth";
import { ROLES } from "@/lib/rbac";

const roleSchema = z.enum([ROLES.SYSTEM_ADMIN, ROLES.SELLER, ROLES.CONTENT_MANAGER]);
const createSchema = z.object({
  firstName: z.string().trim().min(2).max(80),
  lastName: z.string().trim().min(2).max(80),
  phone: z.string().trim().regex(/^0\d{9,11}$/).optional(),
  nationalId: z.string().trim().regex(/^\d{10}$/).optional(),
  birthDate: z.string().date().optional(),
  username: z.string().trim().regex(/^[A-Za-z][A-Za-z0-9_.-]{2,63}$/),
  email: z.string().email().max(200),
  password: z.string().min(10).max(128),
  role: roleSchema,
  mustChangePassword: z.boolean().optional(),
});

function safeUser(user: any) {
  return { id: user.id, username: user.username, email: user.email, firstName: user.firstName, lastName: user.lastName, phone: user.phone, nationalId: user.nationalId ? `${user.nationalId.slice(0, 3)}******${user.nationalId.slice(-1)}` : null, birthDate: user.birthDate, name: user.name, role: user.role?.name, isActive: user.isActive, mustChangePassword: user.mustChangePassword, createdAt: user.createdAt, updatedAt: user.updatedAt, lastLoginAt: user.lastLoginAt };
}

export async function GET(request: Request) {
  const id = requestId(request);
  const actor = await currentUser();
  if (!actor || !can(actor, "users.manage")) return apiError(actor ? 403 : 401, "دسترسی مجاز نیست", actor ? "FORBIDDEN" : "UNAUTHORIZED", {}, id);
  const url = new URL(request.url);
  const page = Math.max(1, Number(url.searchParams.get("page") || 1));
  const pageSize = Math.min(100, Math.max(1, Number(url.searchParams.get("pageSize") || 25)));
  const role = url.searchParams.get("role") || undefined;
  const [total, users] = await Promise.all([
    db.user.count({ where: { deletedAt: null, ...(role ? { role: { name: role } } : {}) } }),
    db.user.findMany({ where: { deletedAt: null, ...(role ? { role: { name: role } } : {}) }, include: { role: true }, orderBy: { createdAt: "desc" }, skip: (page - 1) * pageSize, take: pageSize }),
  ]);
  return apiOk({ items: users.map(safeUser), page, pageSize, total }, 200, id);
}

export async function POST(request: Request) {
  const id = requestId(request);
  const actor = await currentUser();
  if (!actor || !can(actor, "users.manage")) return apiError(actor ? 403 : 401, "دسترسی مجاز نیست", actor ? "FORBIDDEN" : "UNAUTHORIZED", {}, id);
  const parsed = createSchema.safeParse(await jsonBody(request));
  if (!parsed.success) return apiError(422, "ورودی نامعتبر است", "VALIDATION_ERROR", zodErrors(parsed.error), id);
  if (parsed.data.role === ROLES.SYSTEM_ADMIN && actor.role.name !== ROLES.SYSTEM_ADMIN) return apiError(403, "ساخت مدیر سیستم مجاز نیست", "FORBIDDEN", {}, id);
  try {
    const role = await db.role.findUnique({ where: { name: parsed.data.role } });
    if (!role) return apiError(422, "نقش معتبر نیست", "INVALID_ROLE", {}, id);
    const user = await db.user.create({ data: {
      username: parsed.data.username, email: parsed.data.email.toLowerCase(), passwordHash: await hashPassword(parsed.data.password),
      name: `${parsed.data.firstName} ${parsed.data.lastName}`, firstName: parsed.data.firstName, lastName: parsed.data.lastName,
      phone: parsed.data.phone, nationalId: parsed.data.nationalId, birthDate: parsed.data.birthDate ? new Date(`${parsed.data.birthDate}T00:00:00.000Z`) : undefined,
      roleId: role.id, mustChangePassword: parsed.data.mustChangePassword ?? true, createdById: actor.id,
    }, include: { role: true } });
    await db.auditLog.create({ data: { userId: actor.id, action: "user.create", entityType: "User", entityId: user.id, detail: JSON.stringify({ username: user.username, role: role.name }) } });
    await db.notification.create({ data: { userId: user.id, type: "account.created", title: "حساب کاربری ساخته شد", message: "حساب شما توسط مدیر سیستم ساخته شده است." } });
    return apiOk({ user: safeUser(user) }, 201, id);
  } catch (error) {
    if ((error as { code?: string })?.code === "P2002") return apiError(409, "نام کاربری یا ایمیل تکراری است", "DUPLICATE_USER", {}, id);
    return apiError(500, "ساخت کاربر ناموفق بود", "USER_CREATE_FAILED", {}, id);
  }
}
