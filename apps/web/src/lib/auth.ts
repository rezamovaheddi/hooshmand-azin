// Admin session — signed JWT cookie (HS256, jose) — 8h validity.
// Production credentials must be configured in the deployment environment.
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "agrifeed_admin";
const ALG = "HS256";

function secretKey() {
  const secret = process.env.AUTH_SECRET || (process.env.NODE_ENV === "production" ? "" : "dev-only-secret-change-me");
  if (!secret) throw new Error("AUTH_SECRET is required in production");
  return new TextEncoder().encode(secret);
}

export function isAdminAuthConfigured(): boolean {
  return process.env.NODE_ENV !== "production" || Boolean(process.env.AUTH_SECRET && process.env.ADMIN_PASSWORD);
}

export async function createSessionToken(): Promise<string> {
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: ALG })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(secretKey());
}

export async function verifyToken(token: string): Promise<boolean> {
  try {
    const { payload } = await jwtVerify(token, secretKey());
    return payload.role === "admin";
  } catch {
    return false;
  }
}

export function checkPassword(password: string): boolean {
  const expected = process.env.ADMIN_PASSWORD || (process.env.NODE_ENV === "production" ? "" : "admin1234");
  return Boolean(expected) && password === expected;
}

// Server-side guard for admin pages and API handlers (reads the session cookie)
export async function requireAdmin(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  return token ? verifyToken(token) : false;
}
