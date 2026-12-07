import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, tr, type Locale } from "@/lib/i18n";
import Reveal from "@/components/Reveal";

// Legal pages only (showcase D-016): privacy + terms. Draft texts marked
// for counsel review; all other former generic pages are redirected (next.config).

const LEGAL_PAGES: Record<string, { fa: { title: string; body: string[] }; en: { title: string; body: string[] }; ru: { title: string; body: string[] } }> = {
  privacy: {
    fa: {
      title: "سیاست حریم خصوصی",
      body: [
        "پیش‌نویس اولیه — این متن پیش از انتشار باید توسط مشاور حقوقی واجد صلاحیت تأیید شود (بخش ۱.۴.۵ سند مأموریت).",
        "اطلاعات فرم تماس (نام، ایمیل، تلفن، پیام) فقط برای پاسخ به پیام شما استفاده می‌شود؛ حداقل داده، نگهداری محدود و بدون اشتراک‌گذاری با اشخاص ثالث برای بازاریابی.",
      ],
    },
    en: {
      title: "Privacy Policy",
      body: [
        "Initial draft — must be reviewed by qualified legal counsel before publishing (mission brief 1.4.5).",
        "Contact-form data (name, email, phone, message) is used solely to reply to you; minimal data, limited retention, no third-party marketing sharing.",
      ],
    },
    ru: {
      title: "Политика конфиденциальности",
      body: [
        "Первоначальный черновик — до публикации текст должен быть проверен квалифицированным юристом (раздел 1.4.5 задания).",
        "Данные формы обратной связи (имя, эл. почта, телефон, сообщение) используются исключительно для ответа вам; минимум данных, ограниченное хранение, без передачи третьим лицам в маркетинговых целях.",
      ],
    },
  },
  terms: {
    fa: {
      title: "شرایط استفاده",
      body: [
        "پیش‌نویس اولیه — تأیید نهایی با مشاور حقوقی واجد صلاحیت است.",
        "استفاده از محتوای سایت برای آشنایی با محصولات آزاد است؛ انتشار داده‌ها بدون اجازه کتبی ممنوع.",
      ],
    },
    en: {
      title: "Terms of Use",
      body: [
        "Initial draft — final approval rests with qualified legal counsel.",
        "Site content may be used to learn about the products; redistribution requires written permission.",
      ],
    },
    ru: {
      title: "Условия использования",
      body: [
        "Первоначальный черновик — окончательное утверждение остаётся за квалифицированным юристом.",
        "Контент сайта можно свободно использовать для ознакомления с продукцией; распространение данных — только с письменного разрешения.",
      ],
    },
  },
};

export function generateStaticParams() {
  return Object.keys(LEGAL_PAGES).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const content = LEGAL_PAGES[slug];
  if (!content) return {};
  const l = locale as Locale;
  return {
    title: content[l].title,
    alternates: { canonical: `/${l}/${slug}/` },
  };
}

export default async function LegalPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const l = locale as Locale;
  const content = LEGAL_PAGES[slug];
  if (!content) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-28">
      <nav aria-label="breadcrumb" className="mb-4 text-sm text-muted">
        <Link href={`/${l}/`} className="transition hover:text-cta">{tr(l, "خانه", "Home", "Главная")}</Link>
        <span className="mx-2">/</span>
        <span aria-current="page">{content[l].title}</span>
      </nav>
      <Reveal>
        <h1 className="text-3xl font-bold text-heading">{content[l].title}</h1>
        <span className="mt-3 inline-block rounded-full bg-badge-bg px-3 py-1 text-xs font-bold text-badge-text">
          {tr(l, "پیش‌نویس — نیازمند تأیید مشاور حقوقی", "Draft — pending legal counsel approval", "Черновик — требуется проверка юристом")}
        </span>
        {content[l].body.map((para, i) => (
          <p key={i} className="mt-4 leading-8 text-body">{para}</p>
        ))}
      </Reveal>
    </div>
  );
}
