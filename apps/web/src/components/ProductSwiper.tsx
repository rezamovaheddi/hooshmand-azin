"use client";

import Link from "next/link";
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
  const visibleItems = items.slice(0, 4);

  return (
    <div className="relative mx-auto w-full max-w-[1440px] px-4 sm:px-6 md:px-10">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-4 md:gap-6">
        {visibleItems.map((item) => {
          const href = item.categorySlug
            ? `/${l}/products/${item.categorySlug}/${item.slug}/`
            : `/${l}/products/`;

          return (
            <Link
              key={item.slug}
              href={href}
              className="group relative flex h-[360px] flex-col justify-end overflow-hidden rounded-3xl border border-white/20 bg-white/10 p-6 backdrop-blur-md transition duration-500 hover:-translate-y-1.5 hover:border-white/40 hover:bg-white/15 sm:h-[400px] md:h-[480px] lg:h-[520px]"
            >
              <img
                src={item.photo}
                alt={item.alt}
                loading="lazy"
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
