"use client";

import { useState, type FormEvent } from "react";

// Admin login — password + optional MFA PIN, posts to /api/admin/login and redirects.
export default function LoginForm({ hasMfa = false }: { hasMfa?: boolean }) {
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("رمز عبور نادرست است.");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setStatus("sending");
    try {
      const payload: Record<string, string> = { password: String(fd.get("password") ?? "") };
      if (hasMfa) payload.mfaPin = String(fd.get("mfaPin") ?? "");
      const res = await fetch("/api/admin/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (res.ok && json.ok) {
        window.location.href = "/admin";
        return;
      }
      if (res.status === 401 && json.error === "wrong_mfa") {
        setErrorMsg("کد امنیتی نادرست است.");
      } else if (res.status === 401) {
        setErrorMsg("رمز عبور نادرست است.");
      } else if (res.status === 503 && json.error === "auth_not_configured") {
        setErrorMsg("ورود مدیر روی سرور پیکربندی نشده است. با مدیر سامانه تماس بگیرید.");
      } else {
        setErrorMsg("خطای سیستمی — دوباره تلاش کنید.");
      }
    } catch {
      setErrorMsg("خطای اتصال — دوباره تلاش کنید.");
    }
    setStatus("error");
  }

  const inputCls =
    "mt-1.5 w-full rounded-sm border border-[#d7dcd7] bg-white p-3 text-base text-[#1d2420] transition focus:border-[#143824] focus:outline-none";

  return (
    <form onSubmit={onSubmit} className="space-y-4" aria-describedby={status === "error" ? "login-error" : undefined}>
      <div>
        <label htmlFor="password" className="block text-sm font-semibold text-gray-800">رمز عبور</label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          aria-invalid={status === "error"}
          aria-describedby={status === "error" ? "login-error" : undefined}
          className={inputCls}
        />
      </div>
      {hasMfa && (
        <div>
          <label htmlFor="mfaPin" className="block text-sm font-semibold text-gray-800">کد امنیتی دوم (۶ رقم)</label>
          <input
            id="mfaPin"
            name="mfaPin"
            type="text"
            inputMode="numeric"
            pattern="[0-9]{6}"
            maxLength={6}
            autoComplete="one-time-code"
            aria-describedby="mfa-hint"
            className={inputCls}
            dir="ltr"
          />
          <p id="mfa-hint" className="mt-1 text-xs text-gray-500">کد امنیتی را از اپ احراز هویت دریافت کنید.</p>
        </div>
      )}
      {status === "error" && (
        <p id="login-error" role="alert" className="rounded-sm bg-red-50 p-3 text-sm font-semibold text-red-700">
          {errorMsg}
        </p>
      )}
      <button
        type="submit"
        disabled={status === "sending"}
        className="w-full rounded-sm bg-[#143824] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#1d5236] disabled:opacity-60"
      >
        {status === "sending" ? "در حال بررسی…" : "ورود به پنل"}
      </button>
    </form>
  );
}
