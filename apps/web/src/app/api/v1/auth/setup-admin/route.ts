import { z } from "zod";
import { db } from "@/lib/db";
import { apiError, apiOk, jsonBody, requestId, zodErrors } from "@/lib/api";
import { hashPassword, setupTokenMatches } from "@/lib/api-auth";
import { ROLES } from "@/lib/rbac";

const schema = z.object({
  setupToken: z.string().min(16).max(256),
  firstName: z.string().trim().min(2).max(80),
  lastName: z.string().trim().min(2).max(80),
  phone: z.string().trim().regex(/^0\d{9,11}$/, "شماره تلفن ایران معتبر نیست"),
  nationalId: z.string().trim().regex(/^\d{10}$/, "کد ملی باید ۱۰ رقم باشد"),
  birthDate: z.string().trim().date(),
  username: z.string().trim().regex(/^[A-Za-z][A-Za-z0-9_.-]{2,63}$/),
  password: z.string().min(10).max(128),
  passwordConfirmation: z.string().min(10).max(128),
  email: z.string().email().max(200).optional(),
}).refine((value) => value.password === value.passwordConfirmation, { path: ["passwordConfirmation"], message: "تکرار رمز عبور یکسان نیست" });

export async function POST(request: Request) {
  const id = requestId(request);
  const body = await jsonBody(request);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError(422, "ورودی نامعتبر است", "VALIDATION_ERROR", zodErrors(parsed.error), id);
  if (!process.env.ADMIN_SETUP_TOKEN) return apiError(503, "ثبت مدیر اولیه پیکربندی نشده است", "SETUP_DISABLED", {}, id);
  if (!setupTokenMatches(parsed.data.setupToken)) return apiError(401, "توکن راه‌اندازی معتبر نیست", "INVALID_SETUP_TOKEN", {}, id);

  try {
    const user = await db.$transaction(async (tx) => {
      const existing = await tx.user.count({ where: { deletedAt: null, role: { name: ROLES.SYSTEM_ADMIN } } });
      if (existing > 0) throw new Error("SETUP_ALREADY_COMPLETED");
      const role = await tx.role.upsert({ where: { name: ROLES.SYSTEM_ADMIN }, update: {}, create: { name: ROLES.SYSTEM_ADMIN, permissions: "{}" } });
      const email = parsed.data.email ?? `${parsed.data.username}@local.invalid`;
      const created = await tx.user.create({
        data: {
          username: parsed.data.username,
          email,
          passwordHash: await hashPassword(parsed.data.password),
          name: `${parsed.data.firstName} ${parsed.data.lastName}`,
          firstName: parsed.data.firstName,
          lastName: parsed.data.lastName,
          phone: parsed.data.phone,
          nationalId: parsed.data.nationalId,
          birthDate: new Date(`${parsed.data.birthDate}T00:00:00.000Z`),
          roleId: role.id,
        },
        select: { id: true, username: true, email: true, role: { select: { name: true } } },
      });
      await tx.systemSetting.upsert({ where: { key: "admin.setup.completed" }, update: { value: new Date().toISOString() }, create: { key: "admin.setup.completed", value: new Date().toISOString() } });
      await tx.auditLog.create({ data: { userId: created.id, action: "auth.setup_admin", entityType: "User", entityId: created.id, detail: JSON.stringify({ username: created.username }) } });
      return created;
    });
    return apiOk({ user }, 201, id);
  } catch (error) {
    if (error instanceof Error && error.message === "SETUP_ALREADY_COMPLETED") return apiError(409, "مدیر اولیه قبلاً ساخته شده است", "SETUP_ALREADY_COMPLETED", {}, id);
    if ((error as { code?: string })?.code === "P2002") return apiError(409, "نام کاربری یا ایمیل تکراری است", "DUPLICATE_USER", {}, id);
    return apiError(500, "ساخت مدیر اولیه انجام نشد", "SETUP_FAILED", {}, id);
  }
}
