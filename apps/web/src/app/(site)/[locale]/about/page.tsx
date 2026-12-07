import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, ui, tr, type Locale } from "@/lib/i18n";
import { getSiteContent, getSiteImages } from "@/lib/content";
import Reveal from "@/components/Reveal";
import CtaBand from "@/components/CtaBand";

// About page — same design language as home: full-screen photo hero with the
// overlay header, smooth fade into a continuous flow, flush focus tiles,
// formal CTA. All content from the admin content layer.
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

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const l = locale as Locale;
  const content = await getSiteContent(l);
  const images = await getSiteImages();

  const points =
    l === "fa"
      ? [
          { t: "معرفی شفاف", d: "هر کالا با معرفی کوتاه و دقیق خودش معرفی می‌شود — بدون اغراق." },
          { t: "اسناد در کنار کالا", d: "برگه‌های فنی پس از تأیید، همراه هر کالا منتشر می‌شوند." },
          { t: "ارتباط ساده", d: "یک کانال تماس روشن، بدون فرم‌های پیچیده." },
        ]
      : l === "en"
        ? [
            { t: "Transparent presentation", d: "Each ingredient is presented with its own short, precise introduction." },
            { t: "Documents beside products", d: "Technical files are published with each product once approved." },
            { t: "Simple contact", d: "One clear contact channel — no complicated forms." },
          ]
        : [
            { t: "Прозрачное представление", d: "Каждый ингредиент представлен собственным кратким и точным описанием — без преувеличений." },
            { t: "Документы рядом с продуктом", d: "Технические листы публикуются вместе с продуктом после подтверждения." },
            { t: "Простой контакт", d: "Один понятный канал связи — без сложных форм." },
          ];

  const bannerImage = images.aboutHero;

  return (
    <>
      {/* FULL-SCREEN HERO — photo + three real lines about the company */}
      <section
        className="relative flex min-h-svh flex-col overflow-hidden"
        aria-labelledby="about-title"
      >
        <img
          src={bannerImage}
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
        <div className="absolute inset-x-0 bottom-0 h-56" style={{ background: "linear-gradient(to bottom, transparent, var(--c-page))" }} aria-hidden="true" />

        <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-24 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-white/80">
            {ui.brandPlaceholder[l]}
          </p>
          <h1
            id="about-title"
            className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold leading-tight text-white sm:text-5xl sm:leading-[1.25]"
          >
            {ui.about.title[l]}
          </h1>
          {content.introLines.map((line) => (
            <p key={line.slice(0, 24)} className="mx-auto mt-4 max-w-2xl leading-8 text-white/85">{line}</p>
          ))}
          <div className="mt-9">
            <Link
              href={`/${l}/products/`}
              className="inline-block rounded-full bg-accent-solid px-9 py-3.5 font-bold text-heading transition hover:scale-[1.03]"
            >
              {ui.cta.allProducts[l]}
            </Link>
          </div>
        </div>

        {/* scroll cue */}
        <Link
          href="#about-points"
          aria-label={tr(l, "اسکرول به پایین", "Scroll down", "Прокрутить вниз")}
          className="absolute bottom-8 start-1/2 -translate-x-1/2 text-white/70 transition hover:text-white rtl:translate-x-1/2"
        >
          <svg viewBox="0 0 24 24" className="h-7 w-7 animate-bounce" fill="none" aria-hidden="true">
            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
      </section>

      {/* PHOTO — dairy bunk */}
      <section className="mx-auto max-w-6xl px-4 pt-20">
        <Reveal>
          <img
            src={images.aboutPhoto}
            alt={tr(l, "گاوهای شیری هلشتاین در خط خوراک‌خوری یک دامداری", "Holstein dairy cows at a farm feed bunk", "Голштинские молочные коровы у кормового стола фермы")}
            loading="lazy"
            decoding="async"
            className="h-80 w-full rounded-2xl object-cover sm:h-96"
          />
        </Reveal>
      </section>

      {/* FOCUS POINTS — three flush tiles, same treatment as home categories */}
      <section className="py-16 sm:py-20" aria-labelledby="about-points">
        <div className="mx-auto max-w-6xl px-4">
          <Reveal>
            <h2 id="about-points" className="text-center text-2xl font-bold text-heading sm:text-3xl">
              {ui.about.pointsTitle[l]}
            </h2>
          </Reveal>
          <div className="mt-10 grid grid-cols-1 gap-[4px] sm:grid-cols-3">
            {points.map((p, i) => (
              <Reveal key={p.t} delay={i * 100}>
                <div className="flex h-full flex-col items-center justify-center gap-2 rounded-none bg-page p-8 text-center">
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-badge-bg text-badge-text"
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 16 16" className="h-5 w-5" fill="none">
                      <path d="m3 8.5 3.5 3.5L13 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <h3 className="mt-2 text-lg font-bold text-heading">{p.t}</h3>
                  <p className="mt-1 leading-7 text-body">{p.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBand locale={l} />
    </>
  );
}
