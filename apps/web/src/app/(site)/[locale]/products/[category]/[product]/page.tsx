import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { isLocale, ui, tr, formatPrice, type Locale } from "@/lib/i18n";
import { getSiteImages } from "@/lib/content";
import { categoryImage, categoryAlt } from "@/lib/category-images";
import DemoNotice from "@/components/DemoNotice";
import CtaBand from "@/components/CtaBand";

// Product detail — design-system page: photo hero, an overlapping information
// card with the price and a short "more information" jump link, then the full
// specification/fact sections and related products. Buying always ends in the
// contact form (no checkout on this site).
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

  const related = await db.product.findMany({
    where: { deletedAt: null, categoryId: cat.id, id: { not: p.id } },
    include: { translations: {}, category: { include: { translations: { where: { locale: l } } } } },
    orderBy: { slug: "asc" },
    take: 3,
  });

  const t = p.translations.find((x) => x.locale === l);
  const latinName = p.translations.find((x) => x.locale === "en")?.name ?? p.slug;
  const categoryName = cat.translations[0]?.name ?? cat.slug;
  const photo = p.imagePath ?? categoryImage(cat.slug);

  const factsAll: { label: string; value: string | null }[] = [
    { label: ui.products.factPackaging[l], value: p.packaging },
    { label: ui.products.factGrade[l], value: p.grade },
    { label: ui.products.factOrigin[l], value: p.originCountry },
    { label: ui.products.factMoq[l], value: p.moq },
    { label: ui.products.factStorage[l], value: p.storage },
    { label: ui.products.factShipping[l], value: p.shippingTerms },
  ];
  const facts = factsAll.filter((f): f is { label: string; value: string } => Boolean(f.value));

  return (
    <>
      {/* photo hero — same tint language as the home page */}
      <section className="relative flex min-h-[56svh] items-end overflow-hidden" aria-labelledby="product-title">
        <img src={photo} alt={categoryAlt(cat.slug, l)} className="absolute inset-0 h-full w-full object-cover" />
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(100deg, var(--c-hero-tint-from) 0%, var(--c-hero-tint-from) 50%, var(--c-hero-tint-to) 100%)" }}
          aria-hidden="true"
        />
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/45 to-transparent" aria-hidden="true" />
        <div className="relative mx-auto w-full max-w-6xl px-4 pb-28 pt-28 text-white">
          <nav aria-label="breadcrumb" className="mb-4 flex flex-wrap items-center gap-1 text-sm text-white/75">
            <Link href={`/${l}/`} className="transition hover:text-white">{tr(l, "خانه", "Home", "Главная")}</Link>
            <span className="mx-1">/</span>
            <Link href={`/${l}/products/`} className="transition hover:text-white">{ui.nav.products[l]}</Link>
            <span className="mx-1">/</span>
            <span aria-current="page">{t?.name ?? p.slug}</span>
          </nav>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-white/10 px-3 py-1 font-semibold ring-1 ring-white/25">
              {categoryName}
            </span>
            {p.isDemo && (
              <span className="rounded-full bg-badge-bg px-3 py-1 font-bold text-badge-text">DEMO</span>
            )}
          </div>
          <h1 id="product-title" className="mt-4 text-3xl font-extrabold leading-tight sm:text-5xl">
            {t?.name ?? p.slug}
          </h1>
          <p className="mt-3 text-lg text-white/80" lang="en" dir="ltr">{latinName}</p>
        </div>
      </section>

      {/* overlapping info + price card */}
      <div className="relative z-10 mx-auto -mt-20 max-w-6xl px-4">
        <div className="rounded-3xl border border-line bg-surface p-6 shadow-3 sm:p-10">
          <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
            <div>
              <p className="inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.28em] text-accent-text">
                <span className="h-px w-8 bg-accent-solid" aria-hidden="true" />
                {ui.products.overviewTitle[l]}
              </p>
              {t?.shortIntro && <p className="mt-4 max-w-2xl leading-8 text-body sm:text-lg">{t.shortIntro}</p>}

              {facts.length > 0 && (
                <dl className="mt-8 grid grid-cols-1 gap-x-8 gap-y-4 border-t border-line pt-7 xs:grid-cols-2">
                  {facts.map((f) => (
                    <div key={f.label}>
                      <dt className="text-[11px] font-bold uppercase tracking-wide text-muted">{f.label}</dt>
                      <dd className="mt-1 text-sm font-semibold text-heading">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>

            <aside className="rounded-2xl border border-line bg-page p-6 sm:p-7" aria-label={ui.products.priceLabel[l]}>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted">
                {ui.products.priceLabel[l]}
                {p.priceToman !== null ? ` · ${(p.priceBasis === "kg" ? ui.products.pricePerKg[l] : ui.products.pricePerTonne[l])}` : ""}
              </p>
              <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
                <p className="text-3xl font-extrabold leading-none text-cta">
                  {p.priceToman !== null ? formatPrice(p.priceToman, l) : ui.products.priceOnRequest[l]}
                  {p.priceToman !== null && (
                    <span className="ms-2 text-sm font-bold text-body">{ui.products.priceUnit[l]}</span>
                  )}
                </p>
                <a
                  href="#product-details"
                  className="rounded-full border border-cta px-4 py-2 text-xs font-bold text-cta transition hover:bg-cta hover:text-white"
                >
                  {ui.products.moreInfo[l]}
                </a>
              </div>
              {p.isDemo && (
                <p className="mt-3 text-[11px] leading-5 text-muted">{ui.products.priceDemoNote[l]}</p>
              )}
              <Link
                href={`/${l}/contact/`}
                className="mt-5 block w-full rounded-full bg-cta px-6 py-3.5 text-center text-sm font-bold text-white transition hover:bg-cta-hover"
              >
                {ui.products.buyContact[l]}
              </Link>
              <p className="mt-3 text-center text-[11px] leading-5 text-muted">{ui.products.purchaseBody[l]}</p>
            </aside>
          </div>
        </div>
      </div>

      {/* full details — specifications, description, facts and a contact panel */}
      <section id="product-details" className="scroll-mt-20 bg-page py-16 sm:py-20" aria-labelledby="details-title">
        <div className="mx-auto max-w-6xl px-4">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.28em] text-accent-text">
              <span className="h-px w-8 bg-accent-solid" aria-hidden="true" />
              {ui.products.detailsTitle[l]}
            </p>
            <h2 id="details-title" className="mt-3 text-2xl font-extrabold text-heading sm:text-3xl">
              {t?.name ?? p.slug}
            </h2>
          </div>

          <div className="mt-9 grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
            <div className="space-y-8">
              <DemoNotice locale={l} />

              {t?.description && (
                <section aria-labelledby="description-title">
                  <h3 id="description-title" className="text-lg font-bold text-heading">
                    {ui.products.descriptionTitle[l]}
                  </h3>
                  <p className="mt-3 leading-8 text-body">{t.description}</p>
                </section>
              )}

              <section aria-labelledby="specs-title" className="rounded-3xl border border-line bg-surface p-6 shadow-1 sm:p-8">
                <h3 id="specs-title" className="text-lg font-bold text-heading">
                  {ui.products.specsTitle[l]}
                </h3>
                <ul className="mt-4 divide-y divide-line">
                  {p.specifications.map((s) => (
                    <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                      <span className="text-sm font-semibold text-heading">
                        {l === "fa" ? s.paramNameFa : l === "ru" ? (s.paramNameRu ?? s.paramNameEn) : s.paramNameEn}
                        {s.unit ? <span className="ms-1.5 text-xs font-normal text-muted" dir="ltr">({s.unit})</span> : null}
                      </span>
                      {s.value ? (
                        <span className="text-sm font-bold text-cta">
                          {s.value}
                          {s.unit ? <span className="ms-1 text-xs font-normal text-muted" dir="ltr">{s.unit}</span> : null}
                        </span>
                      ) : (
                        <span className="rounded-full border border-line bg-page px-3 py-1 text-[11px] font-semibold text-muted">
                          {ui.products.specOnRequest[l]}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </section>

              {t?.usage && (
                <section aria-labelledby="usage-title" className="rounded-3xl border border-line bg-surface p-6 shadow-1 sm:p-8">
                  <h3 id="usage-title" className="text-lg font-bold text-heading">
                    {ui.products.usageTitle[l]}
                  </h3>
                  <p className="mt-3 leading-8 text-body">{t.usage}</p>
                </section>
              )}
            </div>

            <aside className="space-y-6">
              <div className="rounded-3xl border border-line bg-surface p-6 shadow-1 sm:p-7">
                <h3 className="text-lg font-bold text-heading">{ui.products.factsTitle[l]}</h3>
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex items-start justify-between gap-4 border-b border-line pb-3">
                    <dt className="text-muted">{ui.products.categoryLabel[l]}</dt>
                    <dd className="text-end font-semibold text-heading">{categoryName}</dd>
                  </div>
                  {facts.map((f) => (
                    <div key={f.label} className="flex items-start justify-between gap-4 border-b border-line pb-3 last:border-0 last:pb-0">
                      <dt className="text-muted">{f.label}</dt>
                      <dd className="text-end font-semibold text-heading">{f.value}</dd>
                    </div>
                  ))}
                  <div className="flex items-start justify-between gap-4">
                    <dt className="text-muted">{ui.products.factRegistration[l]}</dt>
                    <dd className="text-end font-semibold text-heading">
                      {p.registrationNumber ?? ui.products.specOnRequest[l]}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-3xl bg-cta p-6 text-white shadow-2 sm:p-7">
                <h3 className="text-lg font-bold">{ui.products.purchaseTitle[l]}</h3>
                <p className="mt-2 text-sm leading-7 text-white/80">{ui.products.purchaseBody[l]}</p>
                <Link
                  href={`/${l}/contact/`}
                  className="mt-5 inline-block rounded-full bg-accent-solid px-6 py-3 text-sm font-bold text-heading transition hover:brightness-110"
                >
                  {ui.cta.contact[l]}
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* related products from the same category */}
      {related.length > 0 && (
        <section className="bg-surface py-16" aria-labelledby="related-title">
          <div className="mx-auto max-w-6xl px-4">
            <h2 id="related-title" className="text-2xl font-extrabold text-heading">
              {ui.products.relatedTitle[l]}
            </h2>
            <ul className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => {
                const rt = r.translations.find((x) => x.locale === l);
                const rLatin = r.translations.find((x) => x.locale === "en")?.name ?? r.slug;
                return (
                  <li key={r.slug}>
                    <Link
                      href={`/${l}/products/${r.category.slug}/${r.slug}/`}
                      className="group flex h-full items-center gap-4 overflow-hidden rounded-2xl border border-line bg-surface p-3 shadow-1 transition hover:-translate-y-0.5 hover:border-accent-solid/60 hover:shadow-2"
                    >
                      <span className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl">
                        <img
                          src={r.imagePath ?? categoryImage(r.category.slug)}
                          alt={categoryAlt(r.category.slug, l)}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      </span>
                      <span className="min-w-0 py-1">
                        <span className="block truncate text-sm font-bold text-heading transition group-hover:text-cta">
                          {rt?.name ?? r.slug}
                        </span>
                        <span className="mt-0.5 block truncate text-[11px] text-muted" lang="en" dir="ltr">
                          {rLatin}
                        </span>
                        <span className="mt-2 block text-xs font-bold text-cta">
                          {r.priceToman !== null
                            ? `${formatPrice(r.priceToman, l)} ${ui.products.priceUnit[l]} · ${r.priceBasis === "kg" ? ui.products.pricePerKg[l] : ui.products.pricePerTonne[l]}`
                            : ui.products.priceOnRequest[l]}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      <CtaBand locale={l} />
    </>
  );
}
