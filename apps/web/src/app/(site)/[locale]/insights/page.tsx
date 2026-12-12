import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatDate, isLocale, ui, tr, type Locale } from "@/lib/i18n";
import Reveal from "@/components/Reveal";
import CtaBand from "@/components/CtaBand";

// Insights listing (showcase D-016): minimal article cards.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const l = locale as Locale;
  const description = l === "fa"
    ? "راهنماها، تحلیل‌های بازار و اخبار حوزه نهاده‌های دامی، غلات و دانه‌های روغنی."
    : l === "en"
      ? "Guides, market analyses and news on feed ingredients, grains & oilseeds."
      : "Руководства, аналитика и новости отрасли кормовых ингредиентов, зерновых и масличных культур.";
  return {
    title: ui.insights.title[l],
    description,
    alternates: { canonical: `/${l}/insights/` },
    openGraph: { title: ui.insights.title[l], description, type: "website" },
  };
}

export default async function InsightsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const l = locale as Locale;

  // Only articles visible in this locale are listed, so the empty state below
  // also fires when every article lacks a translation for the current locale.
  const articles = (
    await db.article.findMany({
      where: { deletedAt: null },
      include: { translations: { where: { locale: l } } },
      orderBy: { publishedAt: "desc" },
    })
  ).filter((a) => a.translations.length > 0);

  return (
    <>
      <div className="mx-auto max-w-6xl px-4 pt-28">
        <nav aria-label="breadcrumb" className="mb-3 text-sm text-muted">
          <Link href={`/${l}/`} className="transition hover:text-cta">{tr(l, "خانه", "Home", "Главная")}</Link>
          <span className="mx-2">/</span>
          <span aria-current="page">{ui.nav.insights[l]}</span>
        </nav>
        <Reveal>
          <h1 className="text-3xl font-extrabold text-heading sm:text-4xl">{ui.insights.title[l]}</h1>
          <p className="mt-3 max-w-2xl text-body">{ui.insights.intro[l]}</p>
        </Reveal>
      </div>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {articles.map((a, i) => {
            const t = a.translations.find((x) => x.locale === l);
            if (!t) return null;
            return (
              <Reveal key={a.id} delay={i * 80}>
                <Link
                  href={`/${l}/insights/${a.slug}/`}
                  className="group flex h-full flex-col rounded-sm border border-line bg-surface p-6 transition hover:-translate-y-1 hover:border-cta"
                >
                  <span className="text-xs font-bold uppercase tracking-wide text-accent-text">
                    {a.articleType === "guide"
                      ? tr(l, "راهنما", "Guide", "Руководство")
                      : a.articleType === "market-analysis"
                        ? tr(l, "تحلیل بازار", "Market analysis", "Анализ рынка")
                        : tr(l, "خبر", "News", "Новость")}
                  </span>
                  <span className="mt-2 text-lg font-bold text-heading transition group-hover:text-cta">{t.title}</span>
                  {t.excerpt && <span className="mt-2 line-clamp-2 text-sm leading-7 text-body">{t.excerpt}</span>}
                  {a.publishedAt && (
                    <span className="mt-auto pt-5 text-xs text-muted">
                      {ui.insights.published[l]}: {formatDate(a.publishedAt, l)}
                    </span>
                  )}
                </Link>
              </Reveal>
            );
          })}
        </div>
        {articles.length === 0 && (
          <p className="rounded-sm border border-dashed border-line bg-surface p-8 text-center text-body">
            {tr(l, "به‌زودی — هنوز مقاله‌ای منتشر نشده است.", "Coming soon — no articles published yet.", "Скоро — пока ни одной опубликованной статьи.")}
          </p>
        )}
      </section>

      <CtaBand locale={l} />
    </>
  );
}
