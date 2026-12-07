"use client";

import Link from "next/link";
import { useRef, useState, useEffect, useCallback } from "react";
import { tr, type Locale } from "@/lib/i18n";

export type ProductSlideItem = {
  slug: string;
  categorySlug?: string | null;
  name: string;
  subtitle?: string | null;
  categoryName?: string | null;
  photo: string;
  alt: string;
};

export default function ProductSwiper({
  locale,
  items,
}: {
  locale: Locale;
  items: ProductSlideItem[];
}) {
  const l = locale;
  const isRtl = l === "fa";
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const dragState = useRef({ isDown: false, startX: 0, scrollLeft: 0, moved: false });

  const updateScrollButtons = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 2) {
      setCanPrev(false);
      setCanNext(false);
      return;
    }
    const pos = Math.abs(el.scrollLeft);
    setCanPrev(pos > 4);
    setCanNext(pos < maxScroll - 4);
  }, []);

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener("resize", updateScrollButtons);
    return () => window.removeEventListener("resize", updateScrollButtons);
  }, [updateScrollButtons, items.length]);

  const scrollByStep = (direction: "prev" | "next") => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(el.clientWidth * 0.75, 280);
    const sign = direction === "next" ? (isRtl ? -1 : 1) : (isRtl ? 1 : -1);
    el.scrollBy({ left: sign * step, behavior: "smooth" });
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = trackRef.current;
    if (!el) return;
    dragState.current = {
      isDown: true,
      startX: e.clientX,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.isDown) return;
    const el = trackRef.current;
    if (!el) return;
    const dx = e.clientX - dragState.current.startX;
    if (Math.abs(dx) > 6) dragState.current.moved = true;
    el.scrollLeft = dragState.current.scrollLeft - dx;
  };

  const onPointerUpOrLeave = () => {
    dragState.current.isDown = false;
  };

  return (
    <div className="relative mx-auto w-full max-w-[1440px] px-4 sm:px-6 md:px-10">
      {/* Shazam-style circular prev/next controls */}
      {canPrev && (
        <button
          type="button"
          onClick={() => scrollByStep("prev")}
          aria-label={tr(l, "محصولات قبلی", "Previous products", "Предыдущие товары")}
          className="absolute start-2 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white shadow-lg backdrop-blur-md transition hover:scale-105 hover:border-white/50 hover:bg-black/75 sm:flex md:start-4"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5 rtl:rotate-180" fill="none" aria-hidden="true">
            <path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}
      {canNext && (
        <button
          type="button"
          onClick={() => scrollByStep("next")}
          aria-label={tr(l, "محصولات بعدی", "Next products", "Следующие товары")}
          className="absolute end-2 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white shadow-lg backdrop-blur-md transition hover:scale-105 hover:border-white/50 hover:bg-black/75 sm:flex md:end-4"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5 rtl:rotate-180" fill="none" aria-hidden="true">
            <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}

      {/* Horizontal snap-scroll swipe track */}
      <div
        ref={trackRef}
        onScroll={updateScrollButtons}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUpOrLeave}
        onPointerLeave={onPointerUpOrLeave}
        className="flex cursor-grab snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth py-2 active:cursor-grabbing md:gap-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item) => {
          const href = item.categorySlug
            ? `/${l}/products/${item.categorySlug}/${item.slug}/`
            : `/${l}/products/`;

          return (
            <Link
              key={item.slug}
              href={href}
              draggable={false}
              onClick={(e) => {
                if (dragState.current.moved) {
                  e.preventDefault();
                  dragState.current.moved = false;
                }
              }}
              className="group relative flex h-[360px] w-[82%] shrink-0 snap-start flex-col justify-end overflow-hidden rounded-3xl border border-white/20 bg-white/10 p-6 backdrop-blur-md transition duration-500 hover:-translate-y-1.5 hover:border-white/40 hover:bg-white/15 sm:h-[400px] sm:w-[calc(50%-10px)] md:h-[480px] md:w-[calc(25%-18px)] lg:h-[520px]"
            >
              <img
                src={item.photo}
                alt={item.alt}
                loading="lazy"
                draggable={false}
                className="absolute inset-0 h-full w-full object-cover opacity-60 transition-transform duration-700 group-hover:scale-105"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/15"
                aria-hidden="true"
              />
              <div className="relative z-10 text-start">
                {item.categoryName && (
                  <span className="inline-block rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold text-white/90 backdrop-blur-sm">
                    {item.categoryName}
                  </span>
                )}
                <h3 className="mt-3 text-xl font-bold text-white lg:text-2xl">
                  {item.name}
                </h3>
                {item.subtitle && (
                  <p className="mt-1.5 line-clamp-2 text-xs text-white/75 lg:text-sm">
                    {item.subtitle}
                  </p>
                )}
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-accent-solid transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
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
