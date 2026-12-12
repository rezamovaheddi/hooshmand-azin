"use client";

import Link from "next/link";
import { useState } from "react";
import { ui, toFaDigits, tr, type Locale } from "@/lib/i18n";

// Expanding category showcase (owner feedback 2026-11-22): one big full-width
// box, each category a photo square with its name over the image; hovering or
// tapping a square expands it and shrinks the rest — smooth 500ms transitions.
// Desktop: single row of squares (flex-grow animation). Mobile: 2-col grid.

type Item = { slug: string; name: string; photo: string; alt: string; count: number };

export default function CategoryShowcase({ locale, items }: { locale: Locale; items: Item[] }) {
  const l = locale;
  const [hovered, setHovered] = useState<number | null>(null);
  const [active, setActive] = useState<number | null>(null);

  const expanded = hovered ?? active;

  return (
    <div
      className="flex h-[380px] overflow-hidden sm:h-[440px] md:h-[460px] max-md:grid max-md:grid-cols-2 max-md:gap-2 max-md:overflow-visible max-md:h-auto"
      role="list"
      aria-label={ui.home.categoriesTitle[l]}
    >
      {items.map((item, i) => {
        const isExpanded = expanded === i;
        const shrink = expanded !== null && !isExpanded;
        return (
          <Link
            key={item.slug}
            href={`/${l}/products/`}
            role="listitem"
            aria-label={`${item.name} — ${l === "fa" ? toFaDigits(item.count) + " کالا" : item.count + " " + tr(l, "کالا", "products", "позиций")}`}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered(i)}
            onBlur={() => setHovered(null)}
            onClick={(e) => {
              // first tap (touch) expands the square; a second tap navigates
              if (active !== i) {
                e.preventDefault();
                setActive(i);
              } else {
                setActive(null);
              }
            }}
            className={`group relative block overflow-hidden transition-all duration-500 ease-out max-md:aspect-square max-md:rounded-2xl grow ${
              isExpanded ? "md:grow-[3]" : shrink ? "md:grow-[0.72]" : ""
            }`}
          >
            <img
              src={item.photo}
              alt={item.alt}
              loading="lazy"
              className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 ${isExpanded ? "scale-105" : "scale-100"}`}
            />
            <div
              className="absolute inset-0 transition-colors duration-500"
              style={{
                background: isExpanded
                  ? "linear-gradient(to top, rgba(15,36,24,0.78) 0%, rgba(15,36,24,0.25) 60%)"
                  : "linear-gradient(to top, rgba(15,36,24,0.62) 0%, rgba(15,36,24,0.18) 65%)",
              }}
              aria-hidden="true"
            />
            <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 p-3 text-center">
              <span
                className={`font-bold leading-tight text-white transition-all duration-500 ${isExpanded ? "text-base sm:text-lg md:text-2xl lg:text-3xl" : "text-sm sm:text-base md:text-lg"}`}
              >
                {item.name}
              </span>
              <span className="text-xs text-white/80">
                {l === "fa" ? `${toFaDigits(item.count)} کالا` : `${item.count} ${tr(l, "کالا", "products", "позиций")}`}
              </span>
              <span
                className={`overflow-hidden font-semibold text-accent-solid transition-all duration-500 ${
                  isExpanded ? "mt-2 max-h-8 text-sm opacity-100" : "max-h-0 opacity-0"
                }`}
              >
                {tr(l, "مشاهده محصولات ←", "View products →", "К продукции →")}
              </span>
            </span>
            {shrink && <span className="absolute inset-0 bg-black/25 transition-opacity duration-500" aria-hidden="true" />}
          </Link>
        );
      })}
    </div>
  );
}
