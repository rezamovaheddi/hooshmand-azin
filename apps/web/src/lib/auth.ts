// Admin session — signed JWT cookie (HS256, jose) — 8h validity.
// Password comes from ADMIN_PASSWORD env (change it before production, §14.1).
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "agrifeed_admin";
const ALG = "HS256";

function secretKey() {
  const secret = process.env.AUTH_SECRET || "dev-only-secret-change-me";
  return new TextEncoder().encode(secret);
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
  const expected = process.env.ADMIN_PASSWORD || "admin1234";
  return password === expected;
}

// Server-side guard for admin pages and API handlers (reads the session cookie)
export async function requireAdmin(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  return token ? verifyToken(token) : false;
}
