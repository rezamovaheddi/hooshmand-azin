"use client";

import Link from "next/link";
import { useState } from "react";
import { ui, toFaDigits, tr, type Locale } from "@/lib/i18n";

// Expanding category showcase (owner feedback 2026-11-22): one big full-width
// box, each category a photo square with its name over the image; hovering or
// tapping a square expands it and shrinks the rest — smooth 500ms transitions.
// Desktop: single row of squares (flex-grow animation). Mobile: 2-col grid.

type Item = { slug: string; name: string; photo: string; alt: string; count: number; products?: { slug: string; name: string; photo: string }[] };

export default function CategoryShowcase({ locale, items }: { locale: Locale; items: Item[] }) {
  const l = locale;
  const [hovered, setHovered] = useState<number | null>(null);
  const [active, setActive] = useState<number | null>(null);

  const expanded = hovered ?? active;

  return (
    <div onMouseLeave={() => setHovered(null)}>
    <div
      className="grid grid-cols-2 gap-3 md:flex md:h-[clamp(340px,34vw,460px)] md:gap-2"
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
            onFocus={() => setHovered(i)}
            onClick={(e) => {
              // first tap (touch) expands the square; a second tap navigates
              if (active !== i) {
                e.preventDefault();
                setActive(i);
              } else {
                setActive(null);
              }
            }}
            className={`group relative block overflow-hidden transition-all duration-500 ease-out min-w-0 rounded-[1.15rem] shadow-lg ring-1 focus-visible:outline-2 focus-visible:outline-[#e3c978] max-md:aspect-[4/5] sm:max-md:aspect-square grow ${
              isExpanded ? "ring-[#e3c978] md:grow-[3]" : shrink ? "ring-white/20 md:grow-[0.72]" : "ring-white/20"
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
                  ? "linear-gradient(to top, rgba(15,36,24,0.96) 0%, rgba(15,36,24,0.55) 50%, transparent 95%)"
                  : "linear-gradient(to top, rgba(15,36,24,0.92) 0%, rgba(15,36,24,0.48) 40%, transparent 85%)",
              }}
              aria-hidden="true"
            />
            <span className="absolute inset-0 flex flex-col items-start justify-between gap-2 overflow-y-auto p-3 text-white sm:p-4 md:p-2 xl:p-4">
              <span className="rounded-full border border-white/25 bg-black/45 px-2.5 py-1 text-xs font-semibold backdrop-blur-md">
                {l === "fa" ? `${toFaDigits(item.count)} کالا` : `${item.count} ${tr(l, "کالا", "products", "позиций")}`}
              </span>
              <span className="w-full text-start [overflow-wrap:anywhere] drop-shadow-md">
                <span aria-hidden="true" className={`mb-2 block h-0.5 rounded-full bg-[#e3c978] transition-all duration-500 ${isExpanded ? "w-12" : "w-6"}`} />
                <span className={`block text-balance text-sm font-bold leading-snug sm:text-base xl:text-lg ${isExpanded ? "md:text-2xl xl:text-3xl" : ""}`}>
                  {item.name}
                </span>
                {isExpanded && (
                  <span className="mt-2 block text-xs font-semibold text-[#ffe49c] sm:text-sm">
                    {tr(l, "مشاهده محصولات ←", "View products →", "К продукции →")}
                  </span>
                )}
              </span>
            </span>
            {shrink && <span className="absolute inset-0 bg-black/25 transition-opacity duration-500" aria-hidden="true" />}
          </Link>
        );
      })}
    </div>
    {expanded !== null && items[expanded]?.products && (
      <section className="mt-4 rounded-2xl border border-white/20 bg-black/35 p-5 text-white backdrop-blur-md" aria-label={items[expanded].name}>
        <h3 className="mb-4 font-bold">{items[expanded].name}</h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {items[expanded].products!.map(product => (
            <Link key={product.slug} href={`/${l}/products/${items[expanded].slug}/${product.slug}/`} className="flex items-center gap-3 rounded-xl border border-white/15 p-2 transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white">
              <img src={product.photo} alt="" loading="lazy" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
              <span className="text-sm font-semibold">{product.name}</span>
            </Link>
          ))}
        </div>
        {items[expanded].products!.length === 0 && <p className="text-sm">{tr(l, "هنوز محصولی در این دسته ثبت نشده است.", "No products in this category yet.", "В этой категории пока нет товаров.")}</p>}
      </section>
    )}
    </div>
  );
}
