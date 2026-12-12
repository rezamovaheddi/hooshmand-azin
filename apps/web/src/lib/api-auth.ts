import bcrypt from "bcryptjs";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { roleCan } from "@/lib/rbac";

export const SESSION_COOKIE = "azin_session";
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const SETUP_TOKEN_ENV = "ADMIN_SETUP_TOKEN";

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

export function rateLimit(key: string, max = 10, windowMs = 10 * 60 * 1000): { ok: boolean; retryAfterSec: number } {
  const now = Date.now();
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfterSec: 0 };
  }
  if (current.count >= max) return { ok: false, retryAfterSec: Math.ceil((current.resetAt - now) / 1000) };
  current.count += 1;
  return { ok: true, retryAfterSec: 0 };
}

export async function hashPassword(value: string): Promise<string> {
  return bcrypt.hash(value, 12);
}

export async function verifyPassword(value: string, hash: string): Promise<boolean> {
  return bcrypt.compare(value, hash);
}

export function hashSession(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function clientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
}

export function setupTokenMatches(value: string): boolean {
  const expected = process.env[SETUP_TOKEN_ENV] ?? "";
  if (!expected || !value) return false;
  const a = Buffer.from(value);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function hasSystemAdmin(): Promise<boolean> {
  const count = await db.user.count({ where: { deletedAt: null, role: { name: "SystemAdmin" } } });
  return count > 0;
}

export async function createSession(userId: number, request: Request): Promise<string> {
  const raw = randomBytes(32).toString("base64url");
  await db.userSession.create({
    data: {
      userId,
      tokenHash: hashSession(raw),
      expiresAt: new Date(Date.now() + SESSION_TTL_MS),
      ip: clientIp(request),
      userAgent: request.headers.get("user-agent")?.slice(0, 500),
    },
  });
  return raw;
}

export async function setSessionCookie(raw: string) {
  const store = await cookies();
  store.set(SESSION_COOKIE, raw, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_MS / 1000,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
}

export async function currentUser() {
  const store = await cookies();
  const raw = store.get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  const session = await db.userSession.findUnique({
    where: { tokenHash: hashSession(raw) },
    include: { user: { include: { role: { include: { rolePermissions: { include: { permission: true } } } }, permissions: { include: { permission: true } } } } },
  });
  if (!session || session.revokedAt || session.expiresAt <= new Date() || !session.user.isActive || session.user.deletedAt) return null;
  return {
    ...session.user,
    sessionId: session.id,
    permissions: new Set([
      ...session.user.role.rolePermissions.map((x) => x.permission.key),
      ...session.user.permissions.filter((x) => x.allowed).map((x) => x.permission.key),
    ]),
  };
}

export function can(user: { role: { name: string }; permissions: Set<string> }, permission: string): boolean {
  return user.role.name === "SystemAdmin" || user.permissions.has(permission) || roleCan(user.role.name, permission);
}

export async function revokeCurrentSession() {
  const store = await cookies();
  const raw = store.get(SESSION_COOKIE)?.value;
  if (raw) await db.userSession.updateMany({ where: { tokenHash: hashSession(raw), revokedAt: null }, data: { revokedAt: new Date() } });
  await clearSessionCookie();
}

export async function revokeUserSessions(userId: number) {
  await db.userSession.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: new Date() } });
}
