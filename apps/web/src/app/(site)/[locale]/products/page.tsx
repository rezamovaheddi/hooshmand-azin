import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { isLocale, ui, toFaDigits, tr, type Locale } from "@/lib/i18n";
import { categoryImage, categoryAlt } from "@/lib/category-images";
import CatalogueSearch from "./CatalogueSearch";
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
  searchParams: Promise<{ category?: string | string[]; q?: string | string[] }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const l = locale as Locale;
  const query = await searchParams;
  const category = typeof query.category === "string" ? query.category : undefined;

  const term = typeof query.q === "string" ? query.q.trim().slice(0, 120) : "";
  const products = await db.product.findMany({
    where: {
      deletedAt: null,
      ...(category ? { category: { slug: category, deletedAt: null } } : {}),
      ...(term ? { OR: [
        { translations: { some: { name: { startsWith: term } } } },
        { slug: { startsWith: term } },
      ] } : {}),
    },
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
          <p aria-live="polite" className="mt-3 text-sm text-white/70">
            {l === "fa"
              ? `${toFaDigits(products.length)} کالا`
              : `${products.length} ${tr(l, "کالا", "products", "позиций")}`}
          </p>
          <CatalogueSearch locale={l} category={category} initialQuery={term} />
        </div>
      </section>

      {/* flush photo tiles — edge-to-edge full screen width, 1mm gap under the banner */}
      <section aria-label={tr(l, "کاتالوگ", "Catalogue", "Каталог")} className="mt-[4px]">
        {term && products.length === 0 && (
          <p className="py-10 text-center text-muted">{tr(l, "محصولی با این نام پیدا نشد.", "No matching products.", "Товары не найдены.")}</p>
        )}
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
