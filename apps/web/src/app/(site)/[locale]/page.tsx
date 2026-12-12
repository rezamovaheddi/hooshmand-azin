import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { isLocale, ui, tr, type Locale } from "@/lib/i18n";
import { categoryImage, categoryAlt } from "@/lib/category-images";
import { getSiteContent, getSiteImages } from "@/lib/content";
import Reveal from "@/components/Reveal";
import CategoryShowcase from "@/components/CategoryShowcase";
import ProductSwiper from "@/components/ProductSwiper";

// Showcase home v3 (owner feedback 2026-11-29): ONE photo backs the whole page —
// the opening view is its top slice (full-screen hero), and scrolling reveals the
// photo's own continuous tail downward until the footer. No sharp photo→white
// break, no gradient fade, no solid color, no repetition: literally the same
// image continuing (object-cover on one wrapper-level layer). Text below the
// hero renders light for readability on the dark photo texture. Content comes
// from the admin content layer (DB overrides over i18n defaults) → dynamic.

export const dynamic = "force-dynamic";

export default async function LocaleHome({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const l = locale as Locale;

  const categories = await db.productCategory.findMany({
    orderBy: { sortOrder: "asc" },
    include: { translations: { where: { locale: l } }, products: { where: { deletedAt: null } } },
  });

  const products = await db.product.findMany({
    where: { deletedAt: null },
    orderBy: { slug: "asc" },
    include: {
      translations: { where: { locale: l } },
      category: { include: { translations: { where: { locale: l } } } },
    },
  });

  const content = await getSiteContent(l);
  const images = await getSiteImages();

  return (
    <div className="home-continuum relative overflow-hidden">
      {/* THE ONE CONTINUOUS PHOTO — top slice = hero, tail flows to the footer */}
      <img
        src={images.hero}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover object-top"
        fetchPriority="high"
      />
      <div
        className="absolute inset-0"
        style={{ background: "linear-gradient(100deg, var(--c-hero-tint-from) 0%, var(--c-hero-tint-from) 45%, var(--c-hero-tint-to) 100%)" }}
        aria-hidden="true"
      />
      {/* top scrim — overlay header readability */}
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/45 to-transparent" aria-hidden="true" />
      {/* gentle readability scrim over the content zone — texture stays visible */}
      <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/45 via-black/20 to-transparent" aria-hidden="true" />

      {/* FULL-SCREEN HERO — glass over the continuum */}
      <section
        className="relative flex min-h-svh flex-col border-b border-white/10 bg-white/[0.04]"
        aria-labelledby="hero-title"
      >
        <div className="pointer-events-none absolute inset-0 bg-white/[0.06]" aria-hidden="true" />
        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-24 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-white/80">
            {ui.brandPlaceholder[l]}
          </p>
          <h1
            id="hero-title"
            className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold leading-tight text-white sm:text-5xl sm:leading-[1.25]"
          >
            {content.heroTitle}
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-white/85">{content.heroSubtitle}</p>
          <div className="mt-9">
            <Link
              href={`/${l}/contact/`}
              className="inline-block rounded-full bg-accent-solid px-9 py-3.5 font-bold text-heading transition hover:scale-[1.03]"
            >
              {ui.cta.contact[l]}
            </Link>
          </div>
        </div>

        {/* scroll cue */}
        <Link
          href="#cats"
          aria-label={tr(l, "اسکرول به پایین", "Scroll down", "Прокрутить вниз")}
          className="absolute bottom-8 start-1/2 z-10 -translate-x-1/2 text-white/70 transition hover:text-white rtl:translate-x-1/2"
        >
          <svg viewBox="0 0 24 24" className="h-7 w-7 animate-bounce" fill="none" aria-hidden="true">
            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
      </section>

      {/* PRODUCTS SHOWCASE — Shazam-style horizontal swipe, glass over the continuum */}
      <section
        id="products-showcase"
        className="relative flex min-h-svh scroll-mt-20 flex-col justify-center overflow-hidden border-y border-white/10 bg-white/[0.04] py-16 sm:py-20"
        aria-labelledby="products-showcase-title"
      >
        <div className="pointer-events-none absolute inset-0 bg-white/[0.06]" aria-hidden="true" />
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-6 md:px-10">
          <h2 id="products-showcase-title" className="text-center text-2xl font-bold text-white sm:text-3xl">
            {tr(l, "محصولات", "Products", "Продукция")}
          </h2>
        </div>
        <div className="relative z-10 mt-10 w-full">
          <ProductSwiper
            locale={l}
            items={products.slice(0, 4).map((p) => ({
              slug: p.slug,
              categorySlug: p.category?.slug ?? null,
              name: p.translations[0]?.name ?? p.slug,
              subtitle: p.translations[0]?.shortIntro ?? null,
              categoryName: p.category?.translations[0]?.name ?? null,
              photo: p.imagePath ?? categoryImage(p.category?.slug ?? "other"),
              alt: p.translations[0]?.name ?? p.slug,
              registrationNumber: p.registrationNumber,
            }))}
          />
        </div>
      </section>

      {/* CATEGORIES — glass panel over the continuum */}
      <section
        id="cats"
        className="relative scroll-mt-20 border-y border-white/10 bg-white/[0.04] py-20 sm:py-24"
        aria-labelledby="cats-title"
      >
        <div className="pointer-events-none absolute inset-0 bg-white/[0.06]" aria-hidden="true" />
        <Reveal className="relative z-10 mx-auto max-w-6xl px-4">
          <h2 id="cats-title" className="flex items-center justify-center gap-4 text-2xl font-bold text-white sm:text-3xl
            before:h-px before:w-14 before:bg-gradient-to-r before:from-transparent before:to-[#e3c978] rtl:before:rotate-180
            after:h-px after:w-14 after:bg-gradient-to-l after:from-transparent after:to-[#e3c978] rtl:after:rotate-180">
            {ui.home.categoriesTitle[l]}
          </h2>
        </Reveal>
        <Reveal className="relative z-10 mt-7 px-4 sm:mt-10 lg:px-8">
          <CategoryShowcase
            locale={l}
            items={categories.map((c) => ({
              slug: c.slug,
              name: c.translations[0]?.name ?? c.slug,
              photo: categoryImage(c.slug),
              alt: categoryAlt(c.slug, l),
              count: c.products.length,
            }))}
          />
        </Reveal>
      </section>

      {/* INTRO — split panel: feed photo on the physical left, who-we-are on the right */}
      <section className="relative scroll-mt-20 border-y border-white/10 bg-white/[0.04] py-16 sm:py-20" aria-labelledby="intro-title">
        <div className="pointer-events-none absolute inset-0 bg-white/[0.06]" aria-hidden="true" />
        <Reveal className="relative z-10 mx-auto grid max-w-6xl items-center gap-10 px-4 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.28em] text-accent-solid">
              <span className="h-px w-8 bg-accent-solid" aria-hidden="true" />
              {ui.brandPlaceholder[l]}
            </p>
            <h2 id="intro-title" className="mt-4 text-2xl font-bold leading-tight text-white sm:text-3xl">
              {ui.home.introTitle[l]}
            </h2>
            {content.introLines.map((line) => (
              <p key={line.slice(0, 24)} className="mt-4 leading-8 text-white/85">{line}</p>
            ))}
            <Link href={`/${l}/about/`} className="group mt-6 inline-flex items-center gap-2 text-sm font-bold text-accent-solid">
              {ui.nav.about[l]}
              <span className="transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" aria-hidden="true">{tr(l, "←", "→", "→")}</span>
            </Link>
          </div>
          <div className="group/photo relative overflow-hidden rounded-3xl border border-white/15 shadow-2xl transition duration-500 hover:border-accent-solid/70 hover:shadow-[0_0_55px_-10px_var(--c-accent-solid)]">
            <img
              src={categoryImage("plant-protein-meals")}
              alt={categoryAlt("plant-protein-meals", l)}
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover/photo:scale-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" aria-hidden="true" />
            {/* coloured halo — dark green core with a gold rim, so the outline
                button stays readable; appears on hover (always on touch screens) */}
            <div
              className="absolute inset-0 opacity-100 transition-opacity duration-500 md:opacity-0 md:group-hover/photo:opacity-100"
              style={{
                background:
                  "radial-gradient(ellipse at 50% 50%, rgba(9, 26, 17, 0.66) 0%, rgba(9, 26, 17, 0.46) 52%, rgba(196, 146, 39, 0.5) 88%, rgba(196, 146, 39, 0.85) 100%)",
              }}
              aria-hidden="true"
            />
            <span className="absolute inset-x-0 bottom-0 h-1.5 bg-accent-solid" aria-hidden="true" />
            {/* contact link on the photo — outline only, square, in the site's gold */}
            <div className="absolute inset-0 flex items-center justify-center p-6">
              <Link
                href={`/${l}/contact/`}
                className="translate-y-0 rounded-none border border-accent-solid bg-transparent px-7 py-3 text-sm font-bold text-accent-solid opacity-100 transition duration-500 hover:shadow-[0_0_26px_var(--c-accent-solid)] focus-visible:shadow-[0_0_26px_var(--c-accent-solid)] md:translate-y-2 md:opacity-0 md:group-hover/photo:translate-y-0 md:group-hover/photo:opacity-100 md:group-focus-within/photo:translate-y-0 md:group-focus-within/photo:opacity-100"
              >
                {ui.cta.contact[l]}
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* CONTACT CTA — glass panel over the continuum */}
      <section className="relative scroll-mt-20 border-y border-white/10 bg-white/[0.04] py-20 sm:py-28" aria-labelledby="cta-home">
        <div className="pointer-events-none absolute inset-0 bg-white/[0.06]" aria-hidden="true" />
        <Reveal className="relative z-10 mx-auto max-w-2xl px-4 text-center">
          <h2 id="cta-home" className="text-2xl font-bold text-white sm:text-3xl">
            {ui.cta.bandTitle[l]}
          </h2>
          <p className="mt-3 leading-8 text-white/85">{ui.cta.bandBody[l]}</p>
          <Link
            href={`/${l}/contact/`}
            className="mt-7 inline-block rounded-full bg-accent-solid px-9 py-3.5 font-bold text-heading transition hover:scale-[1.03]"
          >
            {ui.cta.contact[l]}
          </Link>
        </Reveal>
      </section>
    </div>
  );
}
