import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { isLocale, ui, tr, formatPrice, type Locale } from "@/lib/i18n";
import { categoryImage, categoryAlt } from "@/lib/category-images";
import CtaBand from "@/components/CtaBand";

// Simple catalogue search — server-rendered results for a plain GET form, so it
// works with JS disabled and stays indexable/fast. Matches product names in all
// three locales, category names, slugs, descriptions and spec field names.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const l = locale as Locale;
  return {
    title: ui.search.title[l],
    description: ui.search.subtitle[l],
    alternates: { canonical: `/${l}/search/` },
  };
}

export default async function SearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const l = locale as Locale;

  const sp = await searchParams;
  const raw = Array.isArray(sp.q) ? sp.q[0] : sp.q;
  const q = (raw ?? "").trim().slice(0, 80);

  const [categories, products] = await Promise.all([
    db.productCategory.findMany({
      where: { deletedAt: null },
      include: { translations: { where: { locale: l } } },
      orderBy: { sortOrder: "asc" },
    }),
    db.product.findMany({
      where: q
        ? {
            deletedAt: null,
            OR: [
              { slug: { contains: q } },
              {
                translations: {
                  some: {
                    OR: [
                      { name: { contains: q } },
                      { shortIntro: { contains: q } },
                      { description: { contains: q } },
                      { usage: { contains: q } },
                    ],
                  },
                },
              },
              { category: { slug: { contains: q } } },
              { category: { translations: { some: { name: { contains: q } } } } },
              {
                specifications: {
                  some: {
                    OR: [
                      { paramNameFa: { contains: q } },
                      { paramNameEn: { contains: q } },
                      { paramNameRu: { contains: q } },
                    ],
                  },
                },
              },
            ],
          }
        : { deletedAt: null },
      include: {
        translations: {},
        category: { include: { translations: { where: { locale: l } } } },
      },
      orderBy: { slug: "asc" },
    }),
  ]);

  return (
    <>
      {/* search header — light surface, generous search field */}
      <section className="border-b border-line bg-page" aria-labelledby="search-title">
        <div className="mx-auto max-w-6xl px-4 pb-12 pt-28 sm:pt-32">
          <p className="inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.28em] text-accent-text">
            <span className="h-px w-8 bg-accent-solid" aria-hidden="true" />
            {ui.nav.products[l]}
          </p>
          <h1 id="search-title" className="mt-4 text-3xl font-extrabold text-heading sm:text-4xl">
            {ui.search.title[l]}
          </h1>
          <p className="mt-3 max-w-2xl leading-8 text-body">{ui.search.subtitle[l]}</p>

          <form
            action={`/${l}/search/`}
            method="get"
            role="search"
            className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <svg
                viewBox="0 0 24 24"
                className="pointer-events-none absolute start-5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.7" />
                <path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              </svg>
              <label htmlFor="search-q" className="sr-only">
                {ui.search.title[l]}
              </label>
              <input
                id="search-q"
                type="search"
                name="q"
                defaultValue={q}
                placeholder={ui.search.placeholder[l]}
                className="w-full rounded-full border border-line bg-surface py-4 pe-5 ps-13 text-base text-heading shadow-1 transition placeholder:text-muted focus:border-cta focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-full bg-cta px-9 py-4 text-sm font-bold text-white shadow-1 transition hover:bg-cta-hover"
            >
              {ui.search.submit[l]}
            </button>
            {q && (
              <Link
                href={`/${l}/search/`}
                className="text-center text-sm font-semibold text-muted transition hover:text-cta sm:px-2"
              >
                {ui.search.clear[l]}
              </Link>
            )}
          </form>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-muted">{ui.search.browseCategories[l]}:</span>
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/${l}/search/?q=${encodeURIComponent(c.translations[0]?.name ?? c.slug)}`}
                className="rounded-full border border-line bg-surface px-4 py-1.5 text-xs font-semibold text-body transition hover:border-cta hover:text-cta"
              >
                {c.translations[0]?.name ?? c.slug}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* results */}
      <section className="bg-surface py-14 sm:py-16" aria-live="polite">
        <div className="mx-auto max-w-6xl px-4">
          {q ? (
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="text-xl font-extrabold text-heading sm:text-2xl">
                {ui.search.resultsFor[l]} <span className="text-accent-text">«{q}»</span>
              </h2>
              <p className="text-sm font-semibold text-muted">
                {l === "fa"
                  ? `${new Intl.NumberFormat("fa-IR").format(products.length)} ${ui.search.resultCount[l]}`
                  : `${products.length} ${ui.search.resultCount[l]}`}
              </p>
            </div>
          ) : (
            <div>
              <h2 className="text-xl font-extrabold text-heading sm:text-2xl">{ui.search.allTitle[l]}</h2>
              <p className="mt-2 text-sm leading-7 text-muted">{ui.search.allHint[l]}</p>
            </div>
          )}

          {products.length === 0 ? (
            <div className="mt-10 rounded-3xl border border-dashed border-line bg-page p-10 text-center sm:p-14">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-line bg-surface text-accent-text">
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden="true">
                  <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.7" />
                  <path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                </svg>
              </span>
              <h3 className="mt-5 text-xl font-bold text-heading">{ui.search.noneTitle[l]}</h3>
              <p className="mx-auto mt-2 max-w-md leading-8 text-body">{ui.search.noneBody[l]}</p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {categories.slice(0, 4).map((c) => (
                  <Link
                    key={c.slug}
                    href={`/${l}/search/?q=${encodeURIComponent(c.translations[0]?.name ?? c.slug)}`}
                    className="rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold text-body transition hover:border-cta hover:text-cta"
                  >
                    {c.translations[0]?.name ?? c.slug}
                  </Link>
                ))}
              </div>
              <Link
                href={`/${l}/contact/`}
                className="mt-7 inline-block rounded-full bg-cta px-7 py-3 text-sm font-bold text-white transition hover:bg-cta-hover"
              >
                {ui.cta.contact[l]}
              </Link>
            </div>
          ) : (
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((p) => {
                const t = p.translations.find((x) => x.locale === l);
                const latinName = p.translations.find((x) => x.locale === "en")?.name ?? p.slug;
                const categoryName = p.category.translations[0]?.name ?? p.category.slug;
                const photo = p.imagePath ?? categoryImage(p.category.slug);
                const href = `/${l}/products/${p.category.slug}/${p.slug}/`;
                return (
                  <li key={p.slug}>
                    <Link
                      href={href}
                      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-1 transition duration-300 hover:-translate-y-1 hover:border-accent-solid/60 hover:shadow-3"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden">
                        <img
                          src={photo}
                          alt={categoryAlt(p.category.slug, l)}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <span className="absolute start-3 top-3 rounded-full bg-black/55 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                          {categoryName}
                        </span>
                        {p.isDemo && (
                          <span className="absolute end-3 top-3 rounded-full bg-badge-bg px-2.5 py-1 text-[10px] font-bold text-badge-text">
                            DEMO
                          </span>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="text-lg font-bold text-heading transition group-hover:text-cta">
                          {t?.name ?? p.slug}
                        </h3>
                        <p className="mt-0.5 text-xs text-muted" lang="en" dir="ltr">
                          {latinName}
                        </p>
                        {t?.shortIntro && (
                          <p className="mt-2 line-clamp-2 text-sm leading-6 text-body">{t.shortIntro}</p>
                        )}
                        <div className="mt-auto border-t border-line pt-4">
                          <div className="flex items-end justify-between gap-3">
                            <div>
                              <span className="block text-[11px] font-semibold text-muted">
                                {ui.products.priceLabel[l]}
                                {p.priceToman !== null ? ` (${(p.priceBasis === "kg" ? ui.products.pricePerKg[l] : ui.products.pricePerTonne[l])})` : ""}
                              </span>
                              <span className="text-base font-extrabold text-cta">
                                {p.priceToman !== null
                                  ? `${formatPrice(p.priceToman, l)} ${ui.products.priceUnit[l]}`
                                  : ui.products.priceOnRequest[l]}
                              </span>
                            </div>
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-cta">
                              {ui.products.moreInfo[l]}
                              <span className="transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" aria-hidden="true">
                                {tr(l, "←", "→", "→")}
                              </span>
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      <CtaBand locale={l} />
    </>
  );
}
