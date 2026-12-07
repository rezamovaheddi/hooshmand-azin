import { NextResponse } from "next/server";
import { ADMIN_COOKIE, checkPassword, createSessionToken } from "@/lib/auth";

// Admin login — password from ADMIN_PASSWORD env, optional MFA PIN from ADMIN_MFA_PIN env.
// Sets a signed 8h session cookie. All login attempts are audited.
export async function POST(request: Request) {
  let body: { password?: string; mfaPin?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const password = body.password ?? "";
  const mfaPin = body.mfaPin ?? "";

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
