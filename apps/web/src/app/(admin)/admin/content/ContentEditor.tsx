"use client";

import { useState } from "react";
import type { SiteContent, SiteImages } from "@/lib/content";

// Content editor — edits ONLY texts and image paths; markup/design classes are
// never touched, so the design and its responsive behaviour stay intact.
// 2026-11-29 redesign: sectioned cards, locale pills, bigger image slots —
// logic (state, upload, save) unchanged.

type ContentState = Record<"fa" | "en" | "ru", SiteContent>;
type Category = { slug: string; name: string };

const inputCls =
  "mt-1.5 w-full rounded-lg border border-[#d7dcd7] bg-white p-2.5 text-sm text-[#1d2420] transition focus:border-[#143824] focus:outline-none";
const labelCls = "block text-xs font-bold text-[#41504a]";

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-[#e3e8e3] bg-white p-5 shadow-sm">
      <h2 className="text-sm font-extrabold text-[#1d2420]">{title}</h2>
      {hint && <p className="mt-1 text-xs leading-5 text-[#5b665e]">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default function ContentEditor({
  initial,
  categories,
}: {
  initial: { fa: SiteContent; en: SiteContent; ru: SiteContent; images: SiteImages };
  categories: Category[];
}) {
  const [tab, setTab] = useState<"fa" | "en" | "ru">("fa");
  const [content, setContent] = useState<ContentState>({
    fa: JSON.parse(JSON.stringify(initial.fa)),
    en: JSON.parse(JSON.stringify(initial.en)),
    ru: JSON.parse(JSON.stringify(initial.ru)),
  });
  const [images, setImages] = useState<SiteImages>(JSON.parse(JSON.stringify(initial.images)));
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [uploading, setUploading] = useState<string | null>(null);

  const c = content[tab];
  const setC = (patch: Partial<SiteContent>) => {
    setContent((prev) => ({ ...prev, [tab]: { ...prev[tab], ...patch } }));
  };
  const setLine = (i: number, v: string) => {
    const lines = [...c.introLines];
    lines[i] = v;
    setC({ introLines: lines });
  };
  const setContact = (patch: Partial<SiteContent["contact"]>) => {
    setC({ contact: { ...c.contact, ...patch } });
  };

  async function uploadSlot(slot: string, file: File) {
    setUploading(slot);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload/", { method: "POST", body: fd });
      const json = await res.json();
      if (res.ok && json.ok) {
        if (slot.startsWith("cat:")) {
          const slug = slot.slice(4);
          setImages((prev) => ({ ...prev, categories: { ...prev.categories, [slug]: json.path } }));
        } else {
          setImages((prev) => ({ ...prev, [slot]: json.path }));
        }
        setMsg({ ok: true, text: "تصویر بارگذاری شد — برای اعمال، ذخیره کنید." });
      } else {
        setMsg({ ok: false, text: "بارگذاری تصویر ناموفق بود." });
      }
    } finally {
      setUploading(null);
    }
  }

  async function save() {
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/content/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale: tab, content: content[tab], images }),
      });
      const json = await res.json();
      setMsg(res.ok && json.ok
        ? { ok: true, text: "ذخیره شد — تغییرات بلافاصله روی سایت اعمال می‌شود." }
        : { ok: false, text: "ذخیره ناموفق بود." });
    } catch {
      setMsg({ ok: false, text: "ذخیره ناموفق بود." });
    } finally {
      setSaving(false);
    }
  }

  function ImageSlot({ slot, label, current }: { slot: string; label: string; current: string }) {
    return (
      <div className="overflow-hidden rounded-xl border border-[#e3e8e3] bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={current} alt={label} className="h-32 w-full border-b border-[#e3e8e3] object-cover" />
        <div className="p-3">
          <p className="text-xs font-bold text-[#1d2420]">{label}</p>
          <p className="mt-0.5 truncate text-[10px] text-[#8a958d]" dir="ltr">{current}</p>
          <label
            className="mt-2.5 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#d7dcd7] px-3 py-1.5 text-xs font-semibold text-[#41504a] transition hover:border-[#143824] hover:text-[#143824]"
          >
            {uploading === slot ? "در حال بارگذاری…" : "تغییر تصویر"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) uploadSlot(slot, f);
              }}
            />
          </label>
        </div>
      </div>
    );
  }

  const LOCALE_LABEL = { fa: "فارسی", en: "English", ru: "Русский" } as const;

  return (
    <div className="pb-28">
      {/* locale tabs */}
      <div className="flex gap-2">
        {(["fa", "en", "ru"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            aria-pressed={tab === t}
            className={`rounded-full px-4 py-2 text-sm font-bold transition ${
              tab === t
                ? "bg-[#143824] text-white shadow-sm"
                : "border border-[#d7dcd7] bg-white text-[#41504a] hover:border-[#143824]"
            }`}
          >
            {LOCALE_LABEL[t]}
          </button>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5">
        <Section title="هیرو صفحه اصلی" hint="متن بزرگ روی عکس نخست — کوتاه و رسمی.">
          <div>
            <label className={labelCls} htmlFor="heroTitle">عنوان هیرو (H1)</label>
            <input id="heroTitle" className={inputCls} value={c.heroTitle}
              onChange={(e) => setC({ heroTitle: e.target.value })} />
          </div>
          <div className="mt-4">
            <label className={labelCls} htmlFor="heroSubtitle">زیرعنوان هیرو</label>
            <textarea id="heroSubtitle" rows={2} className={inputCls} value={c.heroSubtitle}
              onChange={(e) => setC({ heroSubtitle: e.target.value })} />
          </div>
        </Section>

        <Section title="معرفی شرکت — سه خط" hint="سه جملهٔ کوتاه و دقیق؛ بدون اغراق.">
          {c.introLines.map((line, i) => (
            <div key={i} className="mt-1 first:mt-0">
              <label className={labelCls} htmlFor={`intro-${tab}-${i}`}>خط {i + 1}</label>
              <textarea id={`intro-${tab}-${i}`} rows={2} className={inputCls}
                value={line} onChange={(e) => setLine(i, e.target.value)} />
            </div>
          ))}
        </Section>

        <Section title="اطلاعات تماس">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls} htmlFor="phone">تلفن</label>
              <input id="phone" dir="ltr" className={inputCls} value={c.contact.phone}
                onChange={(e) => setContact({ phone: e.target.value })} />
            </div>
            <div>
              <label className={labelCls} htmlFor="mobile">موبایل</label>
              <input id="mobile" dir="ltr" className={inputCls} value={c.contact.mobile}
                onChange={(e) => setContact({ mobile: e.target.value })} />
            </div>
            <div>
              <label className={labelCls} htmlFor="email">ایمیل</label>
              <input id="email" dir="ltr" className={inputCls} value={c.contact.email}
                onChange={(e) => setContact({ email: e.target.value })} />
            </div>
            <div>
              <label className={labelCls} htmlFor="hours">ساعات کاری</label>
              <input id="hours" className={inputCls} value={c.contact.hours}
                onChange={(e) => setContact({ hours: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls} htmlFor="address">نشانی</label>
              <textarea id="address" rows={2} className={inputCls} value={c.contact.address}
                onChange={(e) => setContact({ address: e.target.value })} />
            </div>
          </div>
        </Section>

        <Section title="تصاویر" hint="تصاویر در قالب‌های ریسپانسیو خودکار جای می‌گیرند؛ نسبت پیشنهادی افقی است. تصویر OG در اشتراک‌گذاری شبکه‌های اجتماعی و پیام‌رسان‌ها نشان داده می‌شود.">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <ImageSlot slot="hero" label="هیرو صفحه اصلی (+ پیوستار)" current={images.hero} />
            <ImageSlot slot="productsBanner" label="بنر صفحه محصولات" current={images.productsBanner} />
            <ImageSlot slot="aboutHero" label="هیرو درباره ما" current={images.aboutHero} />
            <ImageSlot slot="aboutPhoto" label="عکس صفحه درباره ما" current={images.aboutPhoto} />
            <ImageSlot slot="contactBanner" label="بنر صفحه تماس" current={images.contactBanner} />
            <ImageSlot slot="ogImage" label="تصویر OG (اشتراک‌گذاری)" current={images.ogImage} />
            {categories.map((cat, i) => (
              <ImageSlot key={cat.slug} slot={`cat:${cat.slug}`} label={`دسته ${i + 1} (${cat.name})`} current={images.categories[cat.slug] ?? ""} />
            ))}
          </div>
        </Section>
      </div>

      {/* save bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#e3e8e3] bg-white/92 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center gap-3 p-4 lg:px-10">
          {msg && (
            <p className={`flex-1 text-sm font-semibold ${msg.ok ? "text-[#1c5a3b]" : "text-red-700"}`} role="status">
              {msg.text}
            </p>
          )}
          {!msg && <p className="flex-1 text-xs text-[#8a958d]">زبان فعال: {LOCALE_LABEL[tab]}</p>}
          <button
            type="button"
            onClick={save}
            disabled={saving || uploading !== null}
            className="rounded-xl bg-[#143824] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#1d5236] disabled:opacity-60"
          >
            {saving ? "در حال ذخیره…" : "ذخیره تغییرات"}
          </button>
        </div>
      </div>
    </div>
  );
}
