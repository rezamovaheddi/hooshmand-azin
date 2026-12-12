"use client";

import Link from "next/link";
import { useState } from "react";
import { tr, type Locale } from "@/lib/i18n";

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

  const sparse = products.length === 1 || products.length === 2;
  const columns = sparse
    ? "grid-cols-[repeat(auto-fit,minmax(0,min(100%,19rem)))] justify-center max-sm:grid-cols-[minmax(0,19rem)]"
    : "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4";

  return (
    <div className={`mx-auto grid max-w-7xl gap-5 px-4 py-8 ${columns}`}>
      {products.map((p) => {
        const href = `/${l}/products/${p.categorySlug}/${p.slug}/`;
        const expanded = activeSlug === p.slug;
        return (
          <article key={p.slug} className="group flex flex-col overflow-hidden rounded-xl border border-line bg-page shadow-sm">
            <div className="relative aspect-square overflow-hidden">
              <img src={p.photo} alt={p.photoAlt} loading="lazy" className="h-full w-full object-cover" />
              <Link
                href={href}
                aria-label={p.name}
                onClick={(event) => {
                  if (!expanded && window.matchMedia("(hover: none)").matches && p.specs.length) {
                    event.preventDefault();
                    setActiveSlug(p.slug);
                  }
                }}
                className="absolute inset-0 focus-visible:outline-offset-[-4px]"
              />
              {p.specs.length > 0 && (
                <div className={`pointer-events-none absolute inset-0 flex flex-col justify-end gap-1 bg-linear-to-t from-black/90 to-transparent p-5 text-start text-white motion-safe:transition-opacity ${expanded ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"}`}>
                  <p className="font-bold">{tr(l, "مشخصات", "Specifications", "Характеристики")}</p>
                  <ul className="text-sm leading-6">
                    {p.specs.slice(0, 3).map((spec) => <li key={spec}>{spec}</li>)}
                  </ul>
                </div>
              )}
            </div>
            <div className="flex flex-1 flex-col items-center px-4 py-5 text-center">
              <h2 className="text-lg font-bold text-heading">{p.name}</h2>
              {p.latinName && p.latinName !== p.name && <p dir="ltr" className="mt-1 text-sm text-muted">{p.latinName}</p>}
              <div className="mt-auto pt-4">
                <Link href={href} aria-label={`${tr(l, "مشاهده محصول", "View product", "Посмотреть товар")} — ${p.name}`} className="inline-flex min-h-11 items-center rounded-full bg-cta px-6 text-sm font-bold text-white transition-colors hover:bg-cta-hover">
                  {tr(l, "مشاهده محصول", "View product", "Посмотреть товар")}
                </Link>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
