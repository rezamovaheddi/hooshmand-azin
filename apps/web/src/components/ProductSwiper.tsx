"use client";

import Link from "next/link";
import { useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { tr, toFaDigits, type Locale } from "@/lib/i18n";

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

// Shazam-style 3D coverflow driven by a single "active" index plus a live drag
// offset. The pointer handlers below turn mouse/touch drags into a continuous
// translation of the whole stack; on release the nearest card snaps into the
// centre with the same 3D transition the arrows use. Index-based (not a scroll
// container), so RTL scrollLeft quirks and snap interference never come up.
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
  const STEP = 320; // px between card centers

  const [active, setActive] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const gesture = useRef({
    pointerId: -1,
    startX: 0,
    startY: 0,
    live: false,
    horizontal: false,
  });
  const dragXRef = useRef(0);
  const suppressClick = useRef(false);

  const count = items.length;
  // Ring maths: keep every card's offset inside [-count/2, +count/2] so the
  // showcase loops forever and both arrows always have a destination.
  const wrap = (v: number) => {
    if (count <= 1) return v;
    let w = v % count;
    if (w > count / 2) w -= count;
    if (w < -count / 2) w += count;
    return w;
  };
  const go = (d: number) => {
    if (count < 2) return;
    setActive((a) => (((a + d) % count) + count) % count);
  };

  const canPrev = count > 1;
  const canNext = count > 1;

  function onPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    gesture.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      live: true,
      horizontal: false,
    };
    try {
      stageRef.current?.setPointerCapture?.(e.pointerId);
    } catch {
      /* capture is best-effort (synthetic pointers can't be captured) */
    }
  }

  function onPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g.live || e.pointerId !== g.pointerId) return;

    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;

    if (!g.horizontal) {
      // Wait for a clear direction before stealing the gesture; a vertical
      // movement means the visitor is scrolling the page, so let it go.
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        g.live = false;
        return;
      }
      g.horizontal = true;
      setDragging(true);
    }

    e.preventDefault();
    dragXRef.current = dx;
    setDragX(dx);
  }

  function finishGesture(cancelled = false) {
    const g = gesture.current;
    if (!g.live && !g.horizontal) return;
    g.live = false;

    if (g.horizontal) {
      const dx = dragXRef.current;
      const steps = Math.round((-dx * dir) / STEP);

      if (!cancelled) {
        if (steps !== 0) setActive((a) => (((a + steps) % count) + count) % count);
        // A horizontal gesture must never also open the card underneath.
        suppressClick.current = true;
        window.setTimeout(() => {
          suppressClick.current = false;
        }, 80);
      }

      dragXRef.current = 0;
      setDragX(0);
      setDragging(false);
    }
    g.horizontal = false;
  }

  function onPointerUp(e: ReactPointerEvent<HTMLDivElement>) {
    if (e.pointerId !== gesture.current.pointerId) return;
    finishGesture(false);
  }

  function onPointerCancel(e: ReactPointerEvent<HTMLDivElement>) {
    if (e.pointerId !== gesture.current.pointerId) return;
    finishGesture(true);
  }

  function onKeyDown(e: ReactKeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      go((e.key === "ArrowRight" ? 1 : -1) * dir);
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(Math.max(0, items.length - 1));
    }
  }

  return (
    <div className="relative mx-auto w-full max-w-[1440px] px-4 sm:px-6 md:px-10">
      {/* prev / next */}
      <button
        type="button"
        onClick={() => go(-1)}
        disabled={!canPrev}
        aria-label={tr(l, "محصولات قبلی", "Previous products", "Предыдущие товары")}
        className="absolute start-2 top-1/2 z-30 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white shadow-lg backdrop-blur-md transition hover:scale-105 hover:border-white/50 hover:bg-black/75 disabled:pointer-events-none disabled:opacity-25 md:start-4"
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6 rtl:rotate-180" fill="none" aria-hidden="true">
          <path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <button
        type="button"
        onClick={() => go(1)}
        disabled={!canNext}
        aria-label={tr(l, "محصولات بعدی", "Next products", "Следующие товары")}
        className="absolute end-2 top-1/2 z-30 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white shadow-lg backdrop-blur-md transition hover:scale-105 hover:border-white/50 hover:bg-black/75 disabled:pointer-events-none disabled:opacity-25 md:end-4"
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6 rtl:rotate-180" fill="none" aria-hidden="true">
          <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {/* 3D coverflow stage — drag horizontally to swipe */}
      <div
        ref={stageRef}
        role="region"
        aria-roledescription="carousel"
        aria-label={tr(l, "نمایش محصولات", "Product showcase", "Витрина продукции")}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onKeyDown={onKeyDown}
        onClickCapture={(e) => {
          if (suppressClick.current) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
        style={{ touchAction: "pan-y" }}
        className={`relative mx-auto h-[400px] touch-pan-y select-none outline-none [perspective:1400px] sm:h-[460px] lg:h-[500px] ${
          dragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        {items.map((item, i) => {
          const offset = wrap(i - active);
          const pos = wrap(offset + (dir * dragX) / STEP);
          const distance = Math.abs(pos);
          // Neighbours stay crisp; the card at the ring boundary fades fully
          // out so the wrap from +count/2 to -count/2 never pops into view.
          const visible = distance < 2;
          const x = dir * pos * STEP;
          const ry = Math.max(-2.2, Math.min(2.2, pos)) * 20 * dir;
          const z = -Math.min(distance, 2) * 80;
          const scale = 1 - Math.min(distance, 2) * 0.07;
          const href = item.categorySlug
            ? `/${l}/products/${item.categorySlug}/${item.slug}/`
            : `/${l}/products/`;

          return (
            <Link
              key={item.slug}
              href={href}
              draggable={false}
              aria-current={offset === 0 ? "true" : undefined}
              onClick={(e) => {
                if (suppressClick.current) {
                  e.preventDefault();
                  return;
                }
                // Tapping a side card centres it first; the active card opens.
                if (offset !== 0) {
                  e.preventDefault();
                  setActive(i);
                }
              }}
              className="group absolute left-1/2 top-1/2 block h-[360px] w-[280px] overflow-hidden rounded-3xl border border-white/15 bg-white/[0.06] shadow-2xl backdrop-blur-md sm:h-[420px] sm:w-[320px] lg:h-[460px] lg:w-[360px]"
              style={{
                transform: `translate(-50%, -50%) translateX(${x}px) translateZ(${z}px) rotateY(${ry}deg) scale(${scale})`,
                zIndex: Math.round(50 - distance * 10),
                opacity: visible ? Math.max(0, 1 - Math.max(0, distance - 1)) : 0,
                pointerEvents: offset === 0 || distance < 2.4 ? "auto" : "none",
                transition: dragging
                  ? "none"
                  : "transform .55s cubic-bezier(.22,.61,.36,1), opacity .35s ease",
              }}
            >
              <img
                src={item.photo}
                alt={item.alt}
                loading="lazy"
                draggable={false}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-60 transition-transform duration-700 group-hover:scale-105"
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

      {/* position readout + progress rail */}
      <div className="relative z-10 mx-auto mt-6 flex w-full max-w-md items-center justify-center gap-3 px-4">
        <span className="text-[11px] font-semibold tabular-nums text-white/60">
          {l === "fa" ? toFaDigits(active + 1) : active + 1} / {l === "fa" ? toFaDigits(items.length) : items.length}
        </span>
        <div className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full rounded-full bg-accent-solid"
            style={{
              width: `${((active + 1) / Math.max(1, items.length)) * 100}%`,
              transition: "width .45s cubic-bezier(.22,.61,.36,1)",
            }}
          />
        </div>
      </div>
    </div>
  );
}
