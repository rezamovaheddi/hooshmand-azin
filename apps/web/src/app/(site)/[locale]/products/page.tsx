import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { isLocale, ui, toFaDigits, tr, type Locale } from "@/lib/i18n";
import { categoryImage, categoryAlt } from "@/lib/category-images";
import Reveal from "@/components/Reveal";
import CtaBand from "@/components/CtaBand";
import ProductsShowcase from "./ProductsGrid";

// Showcase products page — full-bleed flush photo tiles (D-016 design language),
// no filters/notice per owner feedback; hover/tap enlarges the product name.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const l = locale as Locale;
  const description = l === "fa"
    ? "شناسنامه تصویری کالاهای بازرگانی نهاده‌های دامی، غلات و دانه‌های روغنی — مشخصات هر کالا هنگام تماس اعلام می‌شود."
    : l === "en"
      ? "Visual catalogue of feed ingredients, grains & oilseeds — specifications are disclosed upon contact."
      : "Витрина кормовых ингредиентов, зерновых и масличных культур — характеристики предоставляются по запросу.";
  return {
    title: ui.nav.products[l],
    description,
    alternates: { canonical: `/${l}/products/` },
    openGraph: { title: ui.nav.products[l], description, type: "website" },
  };
}

export default async function ProductsHub({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string | string[] }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const l = locale as Locale;
  const query = await searchParams;
  const category = typeof query.category === "string" ? query.category : undefined;

  const products = await db.product.findMany({
    where: { deletedAt: null, ...(category ? { category: { slug: category, deletedAt: null } } : {}) },
    include: {
      translations: {},
      category: true,
      specifications: { orderBy: { sortOrder: "asc" }, select: { paramNameFa: true, paramNameEn: true, paramNameRu: true } },
    },
    orderBy: { slug: "asc" },
  });

  return (
    <>
      {/* full-bleed photo banner — same tint/scrim system as the home hero */}
      <section className="relative overflow-hidden" aria-labelledby="products-title">
        <img
          src="/images/hero-feed-truck.webp"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
          fetchPriority="high"
        />
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(100deg, var(--c-hero-tint-from) 0%, var(--c-hero-tint-from) 45%, var(--c-hero-tint-to) 100%)" }}
          aria-hidden="true"
        />
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/45 to-transparent" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-28 text-white">
          <nav aria-label="breadcrumb" className="mb-3 text-sm text-white/75">
            <Link href={`/${l}/`} className="transition hover:text-white">{tr(l, "خانه", "Home", "Главная")}</Link>
            <span className="mx-2">/</span>
            <span aria-current="page">{ui.nav.products[l]}</span>
          </nav>
          <h1 id="products-title" className="text-3xl font-extrabold sm:text-4xl">
            {ui.products.title[l]}
          </h1>
          <p className="mt-3 max-w-2xl text-white/85">{ui.products.intro[l]}</p>
          <p className="mt-3 text-sm text-white/70">
            {l === "fa"
              ? `${toFaDigits(products.length)} کالا`
              : `${products.length} ${tr(l, "کالا", "products", "позиций")}`}
          </p>
          <form
            action={`/${l}/search/`}
            method="get"
            role="search"
            className="mt-7 flex w-full max-w-xl flex-col gap-2 sm:flex-row"
          >
            <label htmlFor="products-search" className="sr-only">{ui.search.title[l]}</label>
            <input
              id="products-search"
              type="search"
              name="q"
              placeholder={ui.search.placeholder[l]}
              className="min-w-0 flex-1 rounded-full border border-white/30 bg-white/10 px-5 py-3 text-sm text-white placeholder:text-white/60 backdrop-blur-sm transition focus:border-accent-solid focus:bg-white/15 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-full bg-accent-solid px-7 py-3 text-sm font-bold text-heading transition hover:brightness-110"
            >
              {ui.search.submit[l]}
            </button>
          </form>
        </div>
      </section>

      {/* flush photo tiles — edge-to-edge full screen width, 1mm gap under the banner */}
      <section aria-label={tr(l, "کاتالوگ", "Catalogue", "Каталог")} className="mt-[4px]">
        <ProductsShowcase
          locale={l}
          products={products.map((p) => ({
            slug: p.slug,
            name: p.translations.find((t) => t.locale === l)?.name ?? p.slug,
            latinName: p.translations.find((t) => t.locale === "en")?.name ?? p.slug,
            categorySlug: p.category.slug,
            photo: p.imagePath ?? categoryImage(p.category.slug),
            photoAlt: categoryAlt(p.category.slug, l),
            specs: p.specifications.map((s) =>
              l === "fa" ? s.paramNameFa : l === "ru" ? (s.paramNameRu ?? s.paramNameEn) : s.paramNameEn,
            ),
          }))}
        />
      </section>

      <CtaBand locale={l} />
    </>
  );
}
