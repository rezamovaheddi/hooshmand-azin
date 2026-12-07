"use client";

import Link from "next/link";
import { useState } from "react";
import { tr, type Locale } from "@/lib/i18n";

export type ProductSlideItem = {
  slug: string;
  categorySlug?: string | null;
  name: string;
  subtitle?: string | null;
  categoryName?: string | null;
  photo: string;
  alt: string;
  registrationNumber?: string | null;
};

// Shazam-style 3D coverflow. Index-based (not a scroll container): the
// prev/next buttons only move the active index, so they always work — no
// RTL scrollLeft quirks, no snap interference, nothing to desync.
export default function ProductSwiper({
  locale,
  items,
}: {
  locale: Locale;
  items: ProductSlideItem[];
}) {
  const l = locale;
  const isRtl = l === "fa";
  const dir = isRtl ? -1 : 1; // "next" advances toward the reading direction

  const [active, setActive] = useState(0);
  const go = (d: number) =>
    setActive((a) => Math.max(0, Math.min(items.length - 1, a + d)));

  const canPrev = active > 0;
  const canNext = active < items.length - 1;

  const STEP = 320; // px between card centers

  return (
    <div className="relative mx-auto w-full max-w-[1440px] px-4 sm:px-6 md:px-10">
      {/* prev / next */}
      {canPrev && (
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label={tr(l, "محصولات قبلی", "Previous products", "Предыдущие товары")}
          className="absolute start-2 top-1/2 z-30 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white shadow-lg backdrop-blur-md transition hover:scale-105 hover:border-white/50 hover:bg-black/75 md:start-4"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6 rtl:rotate-180" fill="none" aria-hidden="true">
            <path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}
      {canNext && (
        <button
          type="button"
          onClick={() => go(1)}
          aria-label={tr(l, "محصولات بعدی", "Next products", "Следующие товары")}
          className="absolute end-2 top-1/2 z-30 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white shadow-lg backdrop-blur-md transition hover:scale-105 hover:border-white/50 hover:bg-black/75 md:end-4"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6 rtl:rotate-180" fill="none" aria-hidden="true">
            <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}

      {/* 3D coverflow stage */}
      <div className="relative mx-auto h-[400px] [perspective:1400px] sm:h-[460px] lg:h-[500px]">
        {items.map((item, i) => {
          const offset = i - active;
          const visible = Math.abs(offset) <= 2;
          const x = dir * offset * STEP;
          const ry = dir * offset * 20;
          const z = offset === 0 ? 0 : -160;
          const scale = offset === 0 ? 1 : 0.86;
          const href = item.categorySlug
            ? `/${l}/products/${item.categorySlug}/${item.slug}/`
            : `/${l}/products/`;

          return (
            <Link
              key={item.slug}
              href={href}
              className="group absolute left-1/2 top-1/2 block h-[360px] w-[280px] overflow-hidden rounded-3xl border border-white/15 bg-white/[0.06] shadow-2xl backdrop-blur-md sm:h-[420px] sm:w-[320px] lg:h-[460px] lg:w-[360px]"
              style={{
                transform: `translate(-50%, -50%) translateX(${x}px) translateZ(${z}px) rotateY(${ry}deg) scale(${scale})`,
                zIndex: visible ? 50 - Math.abs(offset) * 10 : 0,
                opacity: visible ? 1 : 0,
                pointerEvents: visible ? "auto" : "none",
                transition: "transform .55s cubic-bezier(.22,.61,.36,1), opacity .45s ease",
              }}
            >
              <img
                src={item.photo}
                alt={item.alt}
                loading="lazy"
                draggable={false}
                className="absolute inset-0 h-full w-full object-cover opacity-60 transition-transform duration-700 group-hover:scale-105"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10"
                aria-hidden="true"
              />
              <div className="absolute inset-0 bg-white/[0.06]" aria-hidden="true" />
              <div className="relative z-10 flex h-full flex-col justify-end p-6 text-start">
                {item.categoryName && (
                  <span className="inline-block w-fit rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold text-white/90 backdrop-blur-sm">
                    {item.categoryName}
                  </span>
                )}
                <h3 className="mt-3 text-xl font-bold text-white lg:text-2xl">{item.name}</h3>
                {item.subtitle && (
                  <p className="mt-1.5 line-clamp-2 text-xs text-white/75 lg:text-sm">
                    {item.subtitle}
                  </p>
                )}
                {item.registrationNumber && (
                  <p className="mt-2 text-[11px] font-medium text-white/60">
                    {tr(l, "شماره درج", "Registration No.", "Рег. №")} {item.registrationNumber}
                  </p>
                )}
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-accent-solid">
                  {tr(l, "مشاهده مشخصات ←", "View specs →", "Подробнее →")}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
