import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { formatDate, isLocale, ui, tr, type Locale } from "@/lib/i18n";
import { getSiteImages } from "@/lib/content";
import CtaBand from "@/components/CtaBand";

// Minimal article page (showcase D-016): prose column, trust dates, contact CTA.
// Per-page SEO metadata (QC W-01/W-02 fix).
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; article: string }> }): Promise<Metadata> {
  const { locale, article } = await params;
  if (!isLocale(locale)) return {};
  const a = await db.article.findUnique({
    where: { slug: article },
    include: { translations: { where: { locale } } },
  });
  if (!a) return {};
  const t = a.translations.find((x) => x.locale === locale);
  if (!t) return {};
  const images = await getSiteImages();
  return {
    title: t.title,
    description: t.excerpt ?? t.title,
    alternates: { canonical: `/${locale}/insights/${article}/` },
    // child metadata replaces the layout's openGraph/twitter, so re-declare the OG image here
    openGraph: { title: t.title, description: t.excerpt ?? t.title, type: "article", images: [images.ogImage] },
    twitter: { card: "summary_large_image", images: [images.ogImage] },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ locale: string; article: string }>;
}) {
  const { locale, article } = await params;
  if (!isLocale(locale)) notFound();
  const l = locale as Locale;

  const a = await db.article.findUnique({
    where: { slug: article },
    include: { translations: { where: { locale: l } } },
  });
  if (!a) notFound();
  const t = a.translations.find((x) => x.locale === l);
  if (!t || (t.status !== "Published" && t.status !== "Approved")) {
    // DEMO: show Draft content in this pre-release build, flagged
  }

  return (
    <>
      <div className="mx-auto max-w-2xl px-4 pt-12">
        <nav aria-label="breadcrumb" className="mb-4 text-sm text-muted">
          <Link href={`/${l}/`} className="transition hover:text-cta">{tr(l, "خانه", "Home", "Главная")}</Link>
          <span className="mx-2">/</span>
          <Link href={`/${l}/insights/`} className="transition hover:text-cta">{ui.nav.insights[l]}</Link>
          <span className="mx-2">/</span>
          <span aria-current="page">{t?.title ?? a.slug}</span>
        </nav>
        <span className="text-xs font-bold uppercase tracking-wide text-accent-text">
          {a.articleType === "guide"
            ? tr(l, "راهنما", "Guide", "Руководство")
            : a.articleType === "market-analysis"
              ? tr(l, "تحلیل بازار", "Market analysis", "Анализ рынка")
              : tr(l, "خبر", "News", "Новость")}
        </span>
        <h1 className="mt-2 text-3xl font-extrabold leading-tight text-heading">{t?.title ?? a.slug}</h1>
        <p className="mt-3 flex flex-wrap gap-x-4 text-xs text-muted">
          {a.publishedAt && <span>{ui.insights.published[l]}: {formatDate(a.publishedAt, l)}</span>}
          <span>{ui.insights.updated[l]}: {formatDate(a.updatedAt, l)}</span>
        </p>
        {t?.excerpt && <p className="mt-4 text-lg leading-8 text-body">{t.excerpt}</p>}
      </div>

      <article className="mx-auto max-w-2xl px-4 py-8">
        {/* prose body — markdown-lite paragraphs */}
        <div className="space-y-5 leading-8 text-body">
          {(t?.body ?? "").split(/\n\n+/).map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
        <p className="mt-10 rounded-sm border border-dashed border-line bg-page p-4 text-xs text-muted">
          {tr(
            l,
            "این متن نسخه نمونه است؛ انتشار نهایی پس از تأیید مالک و بازبینی ویرایشی/حقوقی انجام می‌شود.",
            "This is a sample text; final publishing happens after owner and editorial/legal review.",
            "Это демонстрационный текст; финальная публикация — после утверждения владельцем и редакционно-юридической проверки.",
          )}
        </p>
      </article>

      <CtaBand locale={l} />
    </>
  );
}
