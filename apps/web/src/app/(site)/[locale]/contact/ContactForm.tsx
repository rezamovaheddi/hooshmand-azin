"use client";

import { useState, type FormEvent } from "react";
import { ui, tr, type Locale } from "@/lib/i18n";

// Simple contact message form (showcase D-016): name/email/phone/message only —
// no commercial or pricing fields. Server-side validation is mandatory.

export default function ContactForm({ locale }: { locale: Locale }) {
  const l = locale;
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const payload = {
      website: String(fd.get("website") ?? ""), // honeypot
      name: fd.get("name"),
      lastName: fd.get("lastName") || "",
      email: fd.get("email"),
      phone: fd.get("phone") || "",
      address: fd.get("address") || "",
      message: fd.get("message"),
      consent: fd.get("consent") === "on",
      locale: l,
    };
    setStatus("sending");
    try {
      const res = await fetch("/api/contact/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (res.ok && json.ok) {
        setStatus("ok");
        form.reset();
      } else if (res.status === 429) {
        setErrorMsg(tr(l, "تعداد پیام‌ها بیش از حد مجاز است؛ بعداً تلاش کنید.", "Too many messages; please try later.", "Слишком много сообщений; попробуйте позже."));
        setStatus("error");
      } else {
        setErrorMsg(ui.contact.error[l]);
        setStatus("error");
      }
    } catch {
      setErrorMsg(ui.contact.error[l]);
      setStatus("error");
    }
  }

  const labels = {
    name: { fa: "نام", en: "Name", ru: "Имя" },
    lastName: { fa: "نام خانوادگی (اختیاری)", en: "Last name (optional)", ru: "Фамилия (необязательно)" },
    email: { fa: "ایمیل", en: "Email", ru: "Эл. почта" },
    phone: { fa: "تلفن (اختیاری)", en: "Phone (optional)", ru: "Телефон (необязательно)" },
    address: { fa: "آدرس (اختیاری)", en: "Address (optional)", ru: "Адрес (необязательно)" },
    message: { fa: "پیام", en: "Message", ru: "Сообщение" },
    website: { fa: "وب‌سایت", en: "Website", ru: "Веб-сайт" },
  };

  if (status === "ok") {
    return (
      <div role="status" className="rounded-xl border p-6" style={{ background: "var(--c-badge-bg)" }}>
        <p className="font-bold text-heading">{ui.contact.success[l]}</p>
      </div>
    );
  }

  const inputCls = "mt-1 w-full rounded-lg border border-line bg-surface p-3 text-base transition focus:border-cta";

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">{labels.website[l]}</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="block text-sm font-semibold text-heading">{labels.name[l]} *</label>
          <input id="name" name="name" type="text" required minLength={2} maxLength={120} autoComplete="given-name" className={inputCls} />
        </div>
        <div>
          <label htmlFor="lastName" className="block text-sm font-semibold text-heading">{labels.lastName[l]}</label>
          <input id="lastName" name="lastName" type="text" maxLength={120} autoComplete="family-name" className={inputCls} />
        </div>
      </div>
      <div>
        <label htmlFor="email" className="block text-sm font-semibold text-heading">{labels.email[l]} *</label>
        <input id="email" name="email" type="email" required maxLength={200} autoComplete="email" className={inputCls} dir="ltr" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="phone" className="block text-sm font-semibold text-heading">{labels.phone[l]}</label>
          <input id="phone" name="phone" type="tel" pattern="\+?[0-9\s\-()]{7,20}" autoComplete="tel" className={inputCls} dir="ltr" />
        </div>
        <div>
          <label htmlFor="address" className="block text-sm font-semibold text-heading">{labels.address[l]}</label>
          <input id="address" name="address" type="text" maxLength={500} autoComplete="street-address" className={inputCls} />
        </div>
      </div>
      <div>
        <label htmlFor="message" className="block text-sm font-semibold text-heading">{labels.message[l]} *</label>
        <textarea id="message" name="message" required minLength={10} maxLength={2000} rows={5} className={inputCls} />
      </div>

      <div className="flex items-start gap-2">
        <input id="consent" name="consent" type="checkbox" required className="mt-1.5" />
        <label htmlFor="consent" className="text-sm text-body">
          {ui.contact.consent[l]}{" "}
          <a href={`/${l}/privacy/`} className="text-link underline">{tr(l, "(سیاست حریم خصوصی)", "(Privacy Policy)", "(Политика конфиденциальности)")}</a>
        </label>
      </div>

      <div aria-live="polite">
        {status === "error" && (
          <p role="alert" className="rounded-lg p-3 text-sm font-semibold" style={{ background: "var(--c-badge-bg)", color: "var(--c-badge-text)" }}>
            {errorMsg}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={status === "sending"}
        className="rounded-full bg-cta px-8 py-3 font-bold text-white transition hover:bg-cta-hover disabled:opacity-60"
      >
        {status === "sending" ? ui.contact.sending[l] : ui.contact.submit[l]}
      </button>
    </form>
  );
}
