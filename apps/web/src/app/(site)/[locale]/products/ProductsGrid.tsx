"use client";

import Link from "next/link";
import { useState } from "react";
import { tr, type Locale } from "@/lib/i18n";

// Product tiles — edge-to-edge, ~1mm gaps; hover/tap raises the soft BLACK HALO
// with the texts stacked VERTICALLY on it (name → latin → spec list, one per
// line) — never a bottom bar. Photo stays visible through the halo.

type Item = {
  slug: string;
  name: string;
  latinName: string;
  categorySlug: string;
  photo: string;
  photoAlt: string;
  specs: string[];
};

export default function ProductsShowcase({ locale, products }: { locale: Locale; products: Item[] }) {
  const l = locale;
  const [activeSlug, setActiveSlug] = useState<string | null>(null);

  return (
    <div className="flex flex-wrap gap-[4px]">
      {products.map((p) => {
        const isExpanded = activeSlug === p.slug;
        return (
          <Link
            key={p.slug}
            href={`/${l}/products/${p.categorySlug}/${p.slug}/`}
            aria-label={p.name}
            onClick={(e) => {
              // first tap (touch) raises the halo + vertical texts; second tap opens the product
              if (!isExpanded) {
                e.preventDefault();
                setActiveSlug(p.slug);
              } else {
                setActiveSlug(null);
              }
            }}
            className="group relative block overflow-hidden grow basis-full sm:basis-[calc(50%-2px)] md:basis-[calc(33.333%-2.7px)] lg:basis-[calc(20%-3.2px)] h-[380px] sm:h-[420px]"
          >
            <img
              src={p.photo}
              alt={p.photoAlt}
              loading="lazy"
              className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 ${
                isExpanded ? "scale-110" : "scale-100 group-hover:scale-105"
              }`}
            />
            <span
              className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/20 to-black/10"
              aria-hidden="true"
            />

            {/* soft black halo on hover/tap — photo remains visible through it */}
            <span
              className={`absolute inset-0 transition-opacity duration-500 ${
                isExpanded ? "opacity-100" : "opacity-0 group-hover:opacity-100"
              }`}
              style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.4) 55%, transparent 82%)" }}
              aria-hidden="true"
            />

            {/* vertical text stack on the halo: name → latin → specs (one per line) */}
            <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 p-3 text-center">
              <span
                className={`font-bold text-white transition-all duration-500 ${
                  isExpanded ? "text-3xl sm:text-4xl" : "text-lg group-hover:text-2xl"
                }`}
              >
                {p.name}
              </span>
              <span
                className={`text-white/85 transition-all duration-500 ${
                  isExpanded ? "text-sm" : "text-xs opacity-85 group-hover:opacity-100"
                }`}
                dir="ltr"
              >
                {p.latinName}
              </span>

              {/* spec list — vertical column, fades/slides in with motion */}
              {p.specs.length > 0 && (
                <span
                  className={`flex flex-col items-center gap-0.5 overflow-hidden transition-all duration-500 ease-out ${
                    isExpanded
                      ? "mt-3 max-h-52 opacity-100 translate-y-0"
                      : "max-h-0 opacity-0 translate-y-3 group-hover:mt-3 group-hover:max-h-52 group-hover:opacity-100 group-hover:translate-y-0"
                  }`}
                >
                  <span className="text-[10px] font-bold uppercase tracking-wide text-gold-300">
                    {tr(l, "مشخصات", "Specifications", "Характеристики")}
                  </span>
                  {p.specs.map((s) => (
                    <span key={s} className="text-[11px] leading-5 text-white/90">
                      {s}
                    </span>
                  ))}
                </span>
              )}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
