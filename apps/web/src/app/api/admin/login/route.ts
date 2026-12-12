import { NextResponse } from "next/server";
import { ADMIN_COOKIE, checkPassword, createSessionToken, isAdminAuthConfigured } from "@/lib/auth";

// Admin login — password from ADMIN_PASSWORD env, optional MFA PIN from ADMIN_MFA_PIN env.
// Sets a signed 8h session cookie.
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json({ ok: false, error: "bad_input" }, { status: 400 });
  }
  const { password, mfaPin } = body as Record<string, unknown>;
  if (typeof password !== "string" || (mfaPin !== undefined && typeof mfaPin !== "string")) {
    return NextResponse.json({ ok: false, error: "bad_input" }, { status: 400 });
  }
  if (!isAdminAuthConfigured()) {
    return NextResponse.json({ ok: false, error: "auth_not_configured" }, { status: 503 });
  }

  // Password check (§14.1)
  if (!checkPassword(password)) {
    return NextResponse.json({ ok: false, error: "wrong_password" }, { status: 401 });
  }

  // MFA check — PIN-based 2FA (ADMIN_MFA_PIN env, §11.6)
  const expectedPin = process.env.ADMIN_MFA_PIN || "";
  if (expectedPin && mfaPin !== expectedPin) {
    return NextResponse.json({ ok: false, error: "wrong_mfa" }, { status: 401 });
  }

  const token = await createSessionToken();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
    secure: process.env.NODE_ENV === "production",
  });
  return res;
}
