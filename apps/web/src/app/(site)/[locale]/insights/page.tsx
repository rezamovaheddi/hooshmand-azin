import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatDate, isLocale, ui, tr, type Locale } from "@/lib/i18n";
import Reveal from "@/components/Reveal";
import CtaBand from "@/components/CtaBand";

const covers: Record<string, string> = {
  "storing-grains-and-meals": "/images/cat-corn-byproducts.webp",
  "reading-a-certificate-of-analysis": "/images/cat-cereals.webp",
  "choosing-the-right-protein-source": "/images/cat-meals.webp",
};

function articlePreview(excerpt: string | null, body: string | null) {
  const summary = excerpt?.trim() ?? "";
  const opening = body?.trim().replace(/\s+/g, " ") ?? "";
  if (!summary || opening.startsWith(summary)) return opening;
  if (!opening || summary.length >= 140 || summary.includes(opening)) return summary;
  return [summary, opening].join(" ");
}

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
      <div className="px-4 pt-28 sm:px-8 lg:px-[5vw]">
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

      <section className="px-4 py-9 sm:px-8 lg:px-[5vw]">
        <div className="flex flex-wrap gap-6">
          {articles.map((a, i) => {
            const t = a.translations[0];
            const preview = articlePreview(t.excerpt, t.body);
            return (
              <Reveal
                key={a.id}
                delay={(i % 3) * 60}
                className="min-w-0 grow basis-full sm:basis-[calc(50%-0.75rem)] md:basis-[calc(33.333%-1rem)]"
              >
                <article className="h-full">
                  <Link
                    href={`/${l}/insights/${a.slug}/`}
                    className="group flex h-full flex-col overflow-hidden rounded-sm border border-line bg-surface transition-colors hover:border-accent-solid"
                  >
                    <div className="h-[clamp(12rem,17vw,21rem)] overflow-hidden">
                      <img
                        src={covers[a.slug] ?? "/images/wheat-dusk-hd.webp"}
                        alt=""
                        loading={i < 3 ? "eager" : "lazy"}
                        className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-5 lg:p-7">
                      <h2 className="text-xl font-bold leading-8 text-heading group-hover:text-cta">{t.title}</h2>
                      {preview && <p className="mt-3 line-clamp-4 max-w-[52ch] leading-8 text-body">{preview}</p>}
                      <div className="mt-auto flex items-center justify-between gap-3 pt-6">
                        {a.publishedAt && (
                          <time dateTime={a.publishedAt.toISOString()} className="text-sm text-muted">
                            {formatDate(a.publishedAt, l)}
                          </time>
                        )}
                        <span className="ms-auto text-sm font-bold text-link group-hover:underline">
                          {tr(l, "ادامه مطلب", "Read more", "Читать далее")}
                        </span>
                      </div>
                    </div>
                  </Link>
                </article>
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
