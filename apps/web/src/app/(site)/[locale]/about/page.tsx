import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { isLocale, ui, tr, type Locale } from "@/lib/i18n";
import { categoryImage, categoryAlt } from "@/lib/category-images";
import { getSiteContent, getSiteImages } from "@/lib/content";
import Reveal from "@/components/Reveal";
import CategoryShowcase from "@/components/CategoryShowcase";
import CtaBand from "@/components/CtaBand";

// About page — site palette (deep green + gold) and the site's own typeface.
// Layout follows the owner's reference: who-we-are split (feed photo beside the
// company intro), mission / vision cards, four values, the product-category
// showcase, and the dairy photo closing the page before the contact band.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const l = locale as Locale;
  const description = l === "fa"
    ? "معرفی شرکت بازرگانی در حوزه نهاده‌های دامی و محصولات مرتبط — ارائه شفاف کالاها، اسناد در کنار کالا و ارتباط ساده."
    : l === "en"
      ? "A trading company in animal feed inputs and related goods — transparent presentation, documents beside products, simple contact."
      : "Торговая компания в сфере кормовых ингредиентов и сопутствующей продукции — прозрачное представление, документы рядом с продуктом, простой контакт.";
  return {
    title: ui.nav.about[l],
    description,
    alternates: { canonical: `/${l}/about/` },
    openGraph: { title: ui.nav.about[l], description, type: "website" },
  };
}

// Concentric-ring mark used in the mission/vision cards and the value columns
// (owner reference 2026-12-07) — drawn with currentColor so it follows the theme.
function RingMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="21" stroke="currentColor" strokeWidth="2" />
      <circle cx="24" cy="24" r="15.5" stroke="currentColor" strokeWidth="1.4" opacity="0.55" />
      <circle cx="24" cy="24" r="5.5" fill="currentColor" />
    </svg>
  );
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const l = locale as Locale;
  const content = await getSiteContent(l);
  const images = await getSiteImages();

  const categories = await db.productCategory.findMany({
    orderBy: { sortOrder: "asc" },
    include: { translations: { where: { locale: l } }, products: { where: { deletedAt: null } } },
  });

  const t = ui.about;
  const valueItems = t.values[l];
  const feedPhoto = categoryImage("plant-protein-meals");

  return (
    <>
      {/* HERO — full-screen photo, same overlay language as the home page */}
      <section className="relative flex min-h-svh flex-col overflow-hidden" aria-labelledby="about-title">
        <img
          src={images.aboutHero}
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
        <div className="absolute inset-x-0 bottom-0 h-56" style={{ background: "linear-gradient(to bottom, transparent, var(--c-surface))" }} aria-hidden="true" />

        <div className="relative mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-24 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-white/80">
            {ui.brandPlaceholder[l]}
          </p>
          <h1
            id="about-title"
            className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold leading-tight text-white sm:text-5xl sm:leading-[1.25]"
          >
            {t.title[l]}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-white/85">{t.heroSubtitle[l]}</p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={`/${l}/products/`}
              className="inline-block rounded-full bg-accent-solid px-8 py-3.5 font-bold text-heading transition hover:scale-[1.03]"
            >
              {ui.cta.allProducts[l]}
            </Link>
            <Link
              href={`/${l}/contact/`}
              className="inline-block rounded-full border border-white/35 px-8 py-3.5 font-bold text-white transition hover:border-white hover:bg-white/10"
            >
              {ui.cta.contact[l]}
            </Link>
          </div>
        </div>

        <Link
          href="#who"
          aria-label={tr(l, "اسکرول به پایین", "Scroll down", "Прокрутить вниз")}
          className="absolute bottom-8 start-1/2 -translate-x-1/2 text-white/70 transition hover:text-white rtl:translate-x-1/2"
        >
          <svg viewBox="0 0 24 24" className="h-7 w-7 animate-bounce" fill="none" aria-hidden="true">
            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
      </section>

      {/* WHO WE ARE — feed photo on the physical left (RTL end), intro on the right */}
      <section id="who" className="scroll-mt-20 bg-surface py-20 sm:py-24" aria-labelledby="who-title">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <p className="inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.28em] text-accent-text">
              <span className="h-px w-8 bg-accent-solid" aria-hidden="true" />
              {ui.brandPlaceholder[l]}
            </p>
            <h2 id="who-title" className="mt-4 text-3xl font-extrabold leading-tight text-heading sm:text-4xl">
              {ui.home.introTitle[l]}
            </h2>
            <div className="mt-6 space-y-4">
              {content.introLines.map((line) => (
                <p key={line.slice(0, 24)} className="leading-8 text-body">{line}</p>
              ))}
            </div>
            <Link
              href={`/${l}/products/`}
              className="group mt-8 inline-flex items-center gap-2 rounded-full bg-cta px-7 py-3 text-sm font-bold text-white transition hover:bg-cta-hover"
            >
              {ui.cta.allProducts[l]}
              <span className="transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" aria-hidden="true">
                {tr(l, "←", "→", "→")}
              </span>
            </Link>
          </Reveal>
          <Reveal delay={120}>
            <div className="relative overflow-hidden rounded-3xl border border-line shadow-3">
              <img
                src={feedPhoto}
                alt={categoryAlt("plant-protein-meals", l)}
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 h-1.5 bg-accent-solid" aria-hidden="true" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* MISSION / VISION — dark green + light cards, gold ring marks */}
      <section className="bg-page py-20 sm:py-24" aria-label={tr(l, "ماموریت و چشم‌انداز", "Mission and vision", "Миссия и видение")}>
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid gap-6 lg:grid-cols-2">
            <Reveal>
              <article className="flex h-full flex-col justify-between gap-8 rounded-3xl bg-cta p-8 text-white shadow-3 sm:p-10">
                <RingMark className="h-11 w-11 text-accent-solid" />
                <div>
                  <h2 className="text-2xl font-bold sm:text-3xl">{t.missionTitle[l]}</h2>
                  <p className="mt-3 leading-8 text-white/80">{t.missionBody[l]}</p>
                </div>
              </article>
            </Reveal>
            <Reveal delay={100}>
              <article className="flex h-full flex-col justify-between gap-8 rounded-3xl border border-line bg-surface p-8 shadow-1 sm:p-10">
                <RingMark className="h-11 w-11 text-accent-text" />
                <div>
                  <h2 className="text-2xl font-bold text-heading sm:text-3xl">{t.visionTitle[l]}</h2>
                  <p className="mt-3 leading-8 text-body">{t.visionBody[l]}</p>
                </div>
              </article>
            </Reveal>
          </div>
        </div>
      </section>

      {/* VALUES — four columns with separators, like the owner reference */}
      <section className="bg-surface py-20 sm:py-24" aria-labelledby="values-title">
        <div className="mx-auto max-w-6xl px-4">
          <Reveal className="text-center">
            <p className="inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.28em] text-accent-text">
              <span className="h-px w-8 bg-accent-solid" aria-hidden="true" />
              {t.valuesEyebrow[l]}
            </p>
            <h2 id="values-title" className="mt-4 text-3xl font-extrabold text-heading sm:text-4xl">
              {t.valuesTitleLead[l]} <span className="text-accent-text">{t.valuesTitleHighlight[l]}</span>
            </h2>
          </Reveal>
          <div className="mt-12 grid grid-cols-1 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-y-0">
            {valueItems.map((v, i) => (
              <Reveal key={v.t} delay={i * 80}>
                <div className={`flex h-full flex-col items-center px-4 text-center ${i > 0 ? "lg:border-s lg:border-line" : ""}`}>
                  <RingMark className="h-10 w-10 text-accent-solid" />
                  <h3 className="mt-4 text-lg font-bold text-heading">{v.t}</h3>
                  <p className="mt-2 max-w-[15rem] text-sm leading-7 text-body">{v.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* PRODUCT CATEGORIES — the same showcase used on the home page */}
      <section id="about-categories" className="border-y border-line bg-page py-20 sm:py-24" aria-labelledby="about-categories-title">
        <div className="mx-auto max-w-6xl px-4 text-center">
          <Reveal>
            <p className="inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.28em] text-accent-text">
              <span className="h-px w-8 bg-accent-solid" aria-hidden="true" />
              {t.categoriesEyebrow[l]}
            </p>
            <h2 id="about-categories-title" className="mt-4 text-3xl font-extrabold text-heading sm:text-4xl">
              {t.categoriesTitle[l]}
            </h2>
          </Reveal>
        </div>
        <Reveal className="mt-12">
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

      {/* COW PHOTO — closes the page on the dairy/feed image */}
      <section className="bg-surface py-16 sm:py-20" aria-label={t.cowCaption[l]}>
        <div className="mx-auto max-w-6xl px-4">
          <Reveal>
            <figure className="relative overflow-hidden rounded-3xl shadow-3">
              <img
                src={images.aboutPhoto}
                alt={tr(l, "گاوهای شیری هلشتاین در خط خوراک‌خوری یک دامداری", "Holstein dairy cows at a farm feed bunk", "Голштинские молочные коровы у кормового стола фермы")}
                loading="lazy"
                decoding="async"
                className="h-[300px] w-full object-cover sm:h-[420px] lg:h-[520px]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" aria-hidden="true" />
              <figcaption className="absolute inset-x-0 bottom-0 flex items-center gap-3 p-6 text-sm font-semibold text-white sm:p-8 sm:text-base">
                <span className="h-1.5 w-1.5 rounded-full bg-accent-solid" aria-hidden="true" />
                {t.cowCaption[l]}
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      <CtaBand locale={l} />
    </>
  );
}
