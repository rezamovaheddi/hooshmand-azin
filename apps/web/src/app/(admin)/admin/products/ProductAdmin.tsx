"use client";

import { useMemo, useState } from "react";

// Product rows editor — per-locale name/short intro + publish status.
// Saving only changes the data; the design system renders it unchanged.
// 2026-11-29 redesign: search + locale-grouped fields — logic unchanged.

type Row = {
  id: number;
  slug: string;
  nameFa: string;
  nameEn: string;
  nameRu: string;
  introFa: string;
  introEn: string;
  introRu: string;
  status: string;
  isDemo: boolean;
  priceToman: number | null;
  category: string;
};

const STATUSES = ["Draft", "Review", "Approved", "Published"] as const;
const STATUS_LABEL: Record<string, string> = {
  Draft: "پیش‌نویس",
  Review: "بازبینی",
  Approved: "تأییدشده",
  Published: "منتشرشده",
};
const STATUS_STYLE: Record<string, string> = {
  Published: "bg-[#e2f0e8] text-[#1c5a3b]",
  Approved: "bg-[#e8f0e2] text-[#3d6a2a]",
};

function ProductRow({ row }: { row: Row }) {
  const [nameFa, setNameFa] = useState(row.nameFa);
  const [nameEn, setNameEn] = useState(row.nameEn);
  const [nameRu, setNameRu] = useState(row.nameRu);
  const [introFa, setIntroFa] = useState(row.introFa);
  const [introEn, setIntroEn] = useState(row.introEn);
  const [introRu, setIntroRu] = useState(row.introRu);
  const [status, setStatus] = useState(row.status);
  const [price, setPrice] = useState(row.priceToman ? String(row.priceToman) : "");
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      const priceToman = price.trim() === ""
        ? null
        : Number.isFinite(Number(price))
          ? Math.max(0, Math.round(Number(price)))
          : null;
      await fetch("/api/admin/products/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: row.id, locale: "fa", name: nameFa, shortIntro: introFa, status, priceToman }),
      });
      await fetch("/api/admin/products/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: row.id, locale: "en", name: nameEn, shortIntro: introEn, status }),
      });
      await fetch("/api/admin/products/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: row.id, locale: "ru", name: nameRu, shortIntro: introRu, status }),
      });
      setMsg("ذخیره شد ✓");
    } catch {
      setMsg("خطا در ذخیره");
    } finally {
      setSaving(false);
    }
  }

  const inputCls =
    "mt-1 w-full rounded-lg border border-[#d7dcd7] bg-white p-2 text-sm text-[#1d2420] transition focus:border-[#143824] focus:outline-none";
  const labelCls = "text-xs font-bold text-[#41504a]";

  return (
    <li className="rounded-2xl border border-[#e3e8e3] bg-white shadow-sm">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 p-4 text-start"
        aria-expanded={open}
      >
        <span className="min-w-0">
          <span className="block truncate font-bold text-[#1d2420]">{nameFa}</span>
          <span className="mt-0.5 block truncate text-[11px] text-[#8a958d]" dir="ltr">
            {row.slug} · {row.category}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-2">
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${STATUS_STYLE[status] ?? "bg-[#fdf3dc] text-[#8a6a12]"}`}>
            {STATUS_LABEL[status] ?? status}
          </span>
          {row.isDemo && <span className="rounded-full bg-[#fdf3dc] px-2 py-1 text-xs font-bold text-[#8a6a12]">DEMO</span>}
          <svg viewBox="0 0 20 20" fill="none" className={`h-4 w-4 text-[#8a958d] transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true">
            <path d="M5 8l5 5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </button>
      {open && (
        <div className="border-t border-[#eef1ee] p-5">
          <p className="text-xs leading-5 text-[#5b665e]">
            {row.isDemo
              ? "این کالا داده نمونه (DEMO) است — تا تغییر وضعیت به Published منتشر نمی‌شود."
              : "کالای واقعی."}
          </p>
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
            {(
              [
                ["فارسی", nameFa, setNameFa, introFa, setIntroFa, false],
                ["English", nameEn, setNameEn, introEn, setIntroEn, true],
                ["Русский", nameRu, setNameRu, introRu, setIntroRu, true],
              ] as const
            ).map(([label, name, setName, intro, setIntro, ltr]) => (
              <div key={label} className="rounded-xl border border-[#eef1ee] p-3.5">
                <p className="mb-2 text-xs font-extrabold text-[#143824]">{label}</p>
                <label className={labelCls}>نام</label>
                <input dir={ltr ? "ltr" : undefined} lang={ltr ? (label === "English" ? "en" : "ru") : undefined} className={inputCls} value={name} onChange={(e) => setName(e.target.value)} />
                <label className={`${labelCls} mt-3 block`}>معرفی کوتاه</label>
                <textarea dir={ltr ? "ltr" : undefined} rows={3} className={inputCls} value={intro} onChange={(e) => setIntro(e.target.value)} />
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <div>
              <label className={labelCls}>وضعیت انتشار</label>
              <select className="mt-1 rounded-lg border border-[#d7dcd7] bg-white p-2 text-sm focus:border-[#143824] focus:outline-none" value={status} onChange={(e) => setStatus(e.target.value)}>
                {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>قیمت هر تن (تومان)</label>
              <input
                type="number"
                min={0}
                step={1000}
                inputMode="numeric"
                placeholder="خالی = استعلام قیمت"
                className="mt-1 w-52 rounded-lg border border-[#d7dcd7] bg-white p-2 text-sm transition focus:border-[#143824] focus:outline-none"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className="rounded-xl bg-[#143824] px-5 py-2 text-sm font-bold text-white transition hover:bg-[#1d5236] disabled:opacity-60"
            >
              {saving ? "…" : "ذخیره هر سه زبان"}
            </button>
            {msg && <span className="text-sm font-semibold text-[#1c5a3b]">{msg}</span>}
          </div>
        </div>
      )}
    </li>
  );
}

export default function ProductAdmin({ rows }: { rows: Row[] }) {
  const [q, setQ] = useState("");
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return rows;
    return rows.filter((r) =>
      [r.nameFa, r.nameEn, r.nameRu, r.slug, r.category].some((v) => v.toLowerCase().includes(needle)),
    );
  }, [rows, q]);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="جستجو در نام، دسته یا نشانی…"
          aria-label="جستجوی محصولات"
          className="w-full max-w-xs rounded-xl border border-[#d7dcd7] bg-white p-2.5 text-sm transition focus:border-[#143824] focus:outline-none"
        />
        <span className="text-xs font-semibold text-[#8a958d]">
          {filtered.length.toLocaleString("fa-IR")} از {rows.length.toLocaleString("fa-IR")} کالا
        </span>
      </div>
      <ul className="mt-4 space-y-3">
        {filtered.map((row) => <ProductRow key={row.id} row={row} />)}
        {filtered.length === 0 && (
          <li className="rounded-2xl border border-dashed border-[#cfd6cf] bg-white p-8 text-center text-sm text-[#5b665e]">
            نتیجه‌ای یافت نشد.
          </li>
        )}
      </ul>
    </div>
  );
}
