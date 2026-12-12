"use client";

import { useMemo, useState } from "react";

// Article rows editor — per-locale title/excerpt/body + status.
// 2026-11-29 redesign: search + locale-grouped fields — logic unchanged.

type Row = {
  id: number;
  slug: string;
  titleFa: string;
  titleEn: string;
  titleRu: string;
  excerptFa: string;
  excerptEn: string;
  excerptRu: string;
  bodyFa: string;
  bodyEn: string;
  bodyRu: string;
  status: string;
};

const STATUSES = ["Draft", "Review", "Approved"] as const;
const STATUS_LABEL: Record<string, string> = {
  Draft: "پیش‌نویس",
  Review: "بازبینی",
  Approved: "تأییدشده",
};

function ArticleRow({ row }: { row: Row }) {
  const [titleFa, setTitleFa] = useState(row.titleFa);
  const [titleEn, setTitleEn] = useState(row.titleEn);
  const [titleRu, setTitleRu] = useState(row.titleRu);
  const [excerptFa, setExcerptFa] = useState(row.excerptFa);
  const [excerptEn, setExcerptEn] = useState(row.excerptEn);
  const [excerptRu, setExcerptRu] = useState(row.excerptRu);
  const [bodyFa, setBodyFa] = useState(row.bodyFa);
  const [bodyEn, setBodyEn] = useState(row.bodyEn);
  const [bodyRu, setBodyRu] = useState(row.bodyRu);
  const [status, setStatus] = useState(row.status);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      if (!(await fetch("/api/admin/articles/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: row.id, locale: "fa", title: titleFa, excerpt: excerptFa, bodyText: bodyFa, status }),
      })).ok) throw new Error("Save failed");
      if (!(await fetch("/api/admin/articles/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: row.id, locale: "en", title: titleEn, excerpt: excerptEn, bodyText: bodyEn, status }),
      })).ok) throw new Error("Save failed");
      if (!(await fetch("/api/admin/articles/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: row.id, locale: "ru", title: titleRu, excerpt: excerptRu, bodyText: bodyRu, status }),
      })).ok) throw new Error("Save failed");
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
          <span className="block truncate font-bold text-[#1d2420]">{titleFa || row.slug}</span>
          <span className="mt-0.5 block truncate text-[11px] text-[#8a958d]" dir="ltr">{row.slug}</span>
        </span>
        <span className="flex shrink-0 items-center gap-2">
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${status === "Approved" ? "bg-[#e2f0e8] text-[#1c5a3b]" : "bg-[#fdf3dc] text-[#8a6a12]"}`}>
            {STATUS_LABEL[status] ?? status}
          </span>
          <svg viewBox="0 0 20 20" fill="none" className={`h-4 w-4 text-[#8a958d] transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true">
            <path d="M5 8l5 5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </button>
      {open && (
        <div className="border-t border-[#eef1ee] p-5">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {(
              [
                ["فارسی", titleFa, setTitleFa, excerptFa, setExcerptFa, bodyFa, setBodyFa, false],
                ["English", titleEn, setTitleEn, excerptEn, setExcerptEn, bodyEn, setBodyEn, true],
                ["Русский", titleRu, setTitleRu, excerptRu, setExcerptRu, bodyRu, setBodyRu, true],
              ] as const
            ).map(([label, title, setTitle, excerpt, setExcerpt, body, setBody, ltr]) => (
              <div key={label} className="rounded-xl border border-[#eef1ee] p-3.5">
                <p className="mb-2 text-xs font-extrabold text-[#143824]">{label}</p>
                <label className={labelCls}>عنوان</label>
                <input dir={ltr ? "ltr" : undefined} className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} />
                <label className={`${labelCls} mt-3 block`}>خلاصه</label>
                <textarea rows={2} className={inputCls} value={excerpt} onChange={(e) => setExcerpt(e.target.value)} />
                <label className={`${labelCls} mt-3 block`}>متن (پاراگراف‌ها با خط خالی)</label>
                <textarea dir={ltr ? "ltr" : undefined} rows={7} className={inputCls} value={body} onChange={(e) => setBody(e.target.value)} />
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div>
              <label className={labelCls}>وضعیت</label>
              <select className="mt-1 rounded-lg border border-[#d7dcd7] bg-white p-2 text-sm focus:border-[#143824] focus:outline-none" value={status} onChange={(e) => setStatus(e.target.value)}>
                {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
              </select>
            </div>
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className="mt-5 rounded-xl bg-[#143824] px-5 py-2 text-sm font-bold text-white transition hover:bg-[#1d5236] disabled:opacity-60"
            >
              {saving ? "…" : "ذخیره هر سه زبان"}
            </button>
            {msg && <span className="mt-5 text-sm font-semibold text-[#1c5a3b]">{msg}</span>}
          </div>
        </div>
      )}
    </li>
  );
}

export default function ArticleAdmin({ rows }: { rows: Row[] }) {
  const [q, setQ] = useState("");
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return rows;
    return rows.filter((r) => [r.titleFa, r.titleEn, r.titleRu, r.slug].some((v) => v.toLowerCase().includes(needle)));
  }, [rows, q]);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="جستجوی عنوان…"
          aria-label="جستجوی مقالات"
          className="w-full max-w-xs rounded-xl border border-[#d7dcd7] bg-white p-2.5 text-sm transition focus:border-[#143824] focus:outline-none"
        />
        <span className="text-xs font-semibold text-[#8a958d]">
          {filtered.length.toLocaleString("fa-IR")} از {rows.length.toLocaleString("fa-IR")} مقاله
        </span>
      </div>
      <ul className="mt-4 space-y-3">
        {filtered.map((row) => <ArticleRow key={row.id} row={row} />)}
        {filtered.length === 0 && (
          <li className="rounded-2xl border border-dashed border-[#cfd6cf] bg-white p-8 text-center text-sm text-[#5b665e]">
            نتیجه‌ای یافت نشد.
          </li>
        )}
      </ul>
    </div>
  );
}
