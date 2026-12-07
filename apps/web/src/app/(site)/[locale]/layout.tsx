import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, locales, dirFor, ui, tr, type Locale } from "@/lib/i18n";
import { getSiteImages } from "@/lib/content";
import { THEME_BOOTSTRAP } from "@/components/ThemeScript";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import "../../globals.css";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const images = await getSiteImages();
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
    title: {
      default: `${ui.brandPlaceholder[locale]} — ${tr(locale, "نهاده‌های دامی، غلات و دانه‌های روغنی", "Feed ingredients, grains & oilseeds", "Кормовые ингредиенты, зерновые и масличные культуры")}`,
      template: `%s | ${ui.brandPlaceholder[locale]}`,
    },
    description: ui.home.heroSubtitle[locale],
    alternates: {
      canonical: `/${locale}/`,
      languages: { fa: "/fa/", en: "/en/", ru: "/ru/" },
    },
    openGraph: {
      images: [images.ogImage],
    },
    twitter: {
      card: "summary_large_image",
      images: [images.ogImage],
    },
    robots: { index: false, follow: false }, // DEMO build: index stays off until owner publishes
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dir = dirFor(locale);
  const l = locale as Locale;

  return (
    <html lang={locale} dir={dir} data-theme="green">
      <head>
        {/* theme bootstrap before first paint — prevents FOUC (D-017) */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP }} />
      </head>
      <body>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-[600] focus:rounded-lg focus:bg-surface focus:p-3 focus:shadow-2"
        >
          {tr(l, "پرش به محتوای اصلی", "Skip to main content", "Перейти к основному содержимому")}
        </a>
        <SiteHeader locale={l} />
        <main id="main-content">{children}</main>
        <SiteFooter locale={l} />
        <p>
          {/* language switch — sr-only until focused, so keyboard users see it (WCAG 2.4.7), same pattern as the skip link */}
          <Link
            href={`/${l === "en" ? "fa" : "en"}/`}
            className="sr-only focus:not-sr-only focus:absolute focus:end-4 focus:bottom-4 focus:z-[600] focus:rounded-lg focus:bg-surface focus:p-3 focus:shadow-2"
          >
            {l === "en" ? "فارسی" : "English"}
          </Link>
        </p>
      </body>
    </html>
  );
}
