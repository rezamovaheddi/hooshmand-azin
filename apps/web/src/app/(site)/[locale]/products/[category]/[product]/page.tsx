import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { isLocale, ui, tr, type Locale } from "@/lib/i18n";
import { getSiteImages } from "@/lib/content";
import { categoryImage, categoryAlt } from "@/lib/category-images";
import DemoNotice from "@/components/DemoNotice";
import CtaBand from "@/components/CtaBand";

// Minimal product detail (showcase D-016): photo banner, short intro,
// spec parameters as chips with "provided on request" — no heavy tables.
// Values are never invented (§9.2 hard rule, enforced in the UI).
export const dynamic = "force-dynamic";

// Per-page SEO metadata (QC W-01/W-02 fix)
export async function generateMetadata({ params }: { params: Promise<{ locale: string; category: string; product: string }> }): Promise<Metadata> {
  const { locale, category, product } = await params;
  if (!isLocale(locale)) return {};
  const catL = locale as Locale;

  try {
    const cat = await db.productCategory.findUnique({ where: { slug: category } });
    if (!cat) return {};
    const images = await getSiteImages();
    const p = await db.product.findUnique({
      where: { slug: product },
      include: { translations: { where: { locale: catL } } },
    });
    if (!p || p.categoryId !== cat.id) return {};
    const t = p.translations.find((x) => x.locale === catL);
    const name = t?.name ?? p.slug;
    const desc = t?.shortIntro ?? name;
    const canonical = `/${catL}/products/${cat.slug}/${p.slug}/`;
    const path = `/products/${cat.slug}/${p.slug}/`;
    return {
      title: name,
      description: desc,
      alternates: {
        canonical,
        languages: { fa: `/fa${path}`, en: `/en${path}`, ru: `/ru${path}` },
      },
      // child metadata replaces the layout's openGraph/twitter, so re-declare the OG image here
      openGraph: { title: name, description: desc, type: "website", locale: catL === "fa" ? "fa_IR" : catL === "ru" ? "ru_RU" : "en_US", images: [images.ogImage] },
      twitter: { card: "summary_large_image", images: [images.ogImage] },
    };
  } catch {
    return {};
  }
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ locale: string; category: string; product: string }>;
}) {
  const { locale, category, product } = await params;
  if (!isLocale(locale)) notFound();
  const l = locale as Locale;

  const cat = await db.productCategory.findUnique({
    where: { slug: category },
    include: { translations: { where: { locale: l } } },
  });
  if (!cat) notFound();

  const p = await db.product.findUnique({
    where: { slug: product },
    include: {
      translations: {},
      specifications: { orderBy: { sortOrder: "asc" } },
    },
  });
  if (!p || p.categoryId !== cat.id) notFound();
  const t = p.translations.find((x) => x.locale === l);
  const latinName = p.translations.find((x) => x.locale === "en")?.name ?? p.slug;

  return (
    <>
      {/* full-width photo banner (70vh) — coherent with the home hero */}
      <div className="relative flex min-h-[70svh] items-center overflow-hidden">
        <img
          src={categoryImage(cat.slug)}
          alt={categoryAlt(cat.slug, l)}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(100deg, var(--c-hero-tint-from) 0%, var(--c-hero-tint-from) 50%, var(--c-hero-tint-to) 100%)" }}
          aria-hidden="true"
        />
        {/* top scrim — overlay header readability */}
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/45 to-transparent" aria-hidden="true" />
        <div className="relative mx-auto w-full max-w-6xl px-4 py-24 text-white">
          <nav aria-label="breadcrumb" className="mb-3 text-sm text-white/75">
            <Link href={`/${l}/`} className="transition hover:text-white">{tr(l, "خانه", "Home", "Главная")}</Link>
            <span className="mx-2">/</span>
            <Link href={`/${l}/products/`} className="transition hover:text-white">{ui.nav.products[l]}</Link>
            <span className="mx-2">/</span>
            <span aria-current="page">{t?.name ?? p.slug}</span>
          </nav>
          <h1 className="text-3xl font-extrabold sm:text-4xl">{t?.name ?? p.slug}</h1>
          <p className="mt-2 text-lg text-white/80" lang="en" dir="ltr">{latinName}</p>
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-white/10 px-3 py-1 font-semibold ring-1 ring-white/25">
              {cat.translations[0]?.name ?? cat.slug}
            </span>
            {p.isDemo && (
              <span className="rounded-full bg-badge-bg px-3 py-1 font-bold text-badge-text">DEMO</span>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-12">
        <DemoNotice locale={l} />

        {t?.shortIntro && <p className="mt-8 leading-8 text-body">{t.shortIntro}</p>}

        {/* spec parameters — minimal chips, no fabricated values */}
        <section className="mt-10" aria-labelledby="specs-title">
          <h2 id="specs-title" className="text-xl font-bold text-heading">{ui.products.specsTitle[l]}</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {p.specifications.map((s) => (
              <li
                key={s.id}
                className="rounded-full border border-line bg-surface px-4 py-2 text-sm text-body"
                title={ui.products.specOnRequest[l]}
              >
                {l === "fa" ? s.paramNameFa : l === "ru" ? (s.paramNameRu ?? s.paramNameEn) : s.paramNameEn}
                {s.unit ? <span className="ms-1 text-xs text-muted" dir="ltr">({s.unit})</span> : null}
                <span className="ms-2 text-xs text-muted">· {ui.products.specOnRequest[l]}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* single CTA */}
        <div className="mt-12">
          <Link
            href={`/${l}/contact/`}
            className="inline-block rounded-full bg-cta px-8 py-3 font-bold text-white transition hover:bg-cta-hover"
          >
            {ui.cta.contact[l]}
          </Link>
        </div>
      </div>

      <CtaBand locale={l} />
    </>
  );
}
