import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, ui, tr, type Locale } from "@/lib/i18n";
import { getSiteContent, getSiteImages } from "@/lib/content";
import Reveal from "@/components/Reveal";
import ContactForm from "./ContactForm";

// Contact page — the most detailed page. Full-bleed photo banner (same design
// system as home/about), contact cards, messaging channels, direct message
// form with server-side validation, and a smooth gradient into the footer.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const l = locale as Locale;
  const description = l === "fa"
    ? "اطلاعات تماس مستقیم — تلفن، ایمیل، نشانی و ساعات پاسخ‌گویی؛ همراه با فرم پیام مستقیم."
    : l === "en"
      ? "Direct contact details — phone, email, address and office hours; plus a direct message form."
      : "Прямые контактные данные — телефон, эл. почта, адрес и часы работы; плюс форма прямого сообщения.";
  return {
    title: ui.nav.contact[l],
    description,
    alternates: { canonical: `/${l}/contact/` },
    openGraph: { title: ui.nav.contact[l], description, type: "website" },
  };
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const l = locale as Locale;
  const contact = (await getSiteContent(l)).contact;
  const images = await getSiteImages();

  const cards = [
    { icon: "☎", label: ui.contact.phone[l], value: contact.phone, href: `tel:${contact.phone.replace(/\s/g, "")}`, extra: contact.mobile },
    { icon: "✉", label: ui.contact.email[l], value: contact.email, href: `mailto:${contact.email}` },
    { icon: "📍", label: ui.contact.address[l], value: contact.address },
    { icon: "🕘", label: ui.contact.hours[l], value: contact.hours },
  ];

  return (
    <>
      {/* FULL-SCREEN PHOTO BANNER — same tint/scrim as home/about */}
      <section className="relative overflow-hidden" aria-labelledby="contact-title">
        <img
          src={images.contactBanner}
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
        <div
          className="absolute inset-x-0 bottom-0 h-36"
          style={{ background: "linear-gradient(to bottom, transparent, color-mix(in srgb, var(--c-surface) 45%, transparent) 55%, var(--c-surface) 96%)" }}
          aria-hidden="true"
        />
        <div className="relative mx-auto flex min-h-[70svh] w-full max-w-6xl flex-col justify-center px-4 py-24 text-center">
          <nav aria-label="breadcrumb" className="mb-3 text-sm text-white/75">
            <Link href={`/${l}/`} className="transition hover:text-white">{tr(l, "خانه", "Home", "Главная")}</Link>
            <span className="mx-2">/</span>
            <span aria-current="page">{ui.contact.title[l]}</span>
          </nav>
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-white/80">
            {tr(l, "ارتباط", "Get in touch", "Связь")}
          </p>
          <h1
            id="contact-title"
            className="mx-auto mt-4 max-w-3xl text-4xl font-extrabold leading-tight text-white sm:text-5xl"
          >
            {ui.contact.title[l]}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-white/85">{ui.contact.intro[l]}</p>
          <div className="mt-8">
            <Link
              href={`tel:${contact.phone.replace(/\s/g, "")}`}
              className="inline-block rounded-full bg-accent-solid px-9 py-3.5 font-bold text-heading transition hover:scale-[1.03]"
            >
              {ui.cta.callUs[l]}
            </Link>
          </div>
        </div>
      </section>

      {/* CONTACT CARDS */}
      <section className="mx-auto max-w-6xl px-4 pt-16" aria-labelledby="cards-title">
        <Reveal>
          <div className="grid grid-cols-1 gap-[4px] sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((c) => (
              <div key={c.label} className="flex h-full flex-col items-center justify-center gap-1 bg-page p-6 text-center">
                <span className="text-2xl" aria-hidden="true">{c.icon}</span>
                <span className="text-xs font-bold uppercase tracking-wide text-accent-text">{c.label}</span>
                {c.href ? (
                  <a href={c.href} className="text-sm font-bold text-link transition hover:text-cta" dir="ltr">
                    {c.value}
                  </a>
                ) : (
                  <span className="text-sm font-bold text-heading">{c.value}</span>
                )}
                {c.extra && <span className="text-xs text-muted" dir="ltr">{c.extra}</span>}
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* MESSAGING CHANNELS + FORM */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <Reveal>
              <h2 className="text-xl font-bold text-heading">{ui.contact.formTitle[l]}</h2>
              <div className="mt-4 rounded-2xl border border-line bg-surface p-6">
                <ContactForm locale={l} />
              </div>
            </Reveal>
          </div>
          <aside className="lg:col-span-2">
            <Reveal delay={100}>
              <div className="rounded-2xl border border-line bg-page p-6 text-sm leading-7 text-body">
                <p className="font-bold text-heading">{ui.contact.hours[l]}</p>
                <p className="mt-1">{contact.hours}</p>
                <p className="mt-4 font-bold text-heading">{ui.contact.messengers[l]}</p>
                <p className="mt-1">{ui.contact.messengersSoon[l]}</p>
                <p className="mt-4 font-bold text-heading">{ui.contact.email[l]}</p>
                <p className="mt-1" dir="ltr">{contact.email}</p>
                <p className="mt-4 font-bold text-heading">{ui.contact.address[l]}</p>
                <p className="mt-1">{contact.address}</p>
              </div>
            </Reveal>
          </aside>
        </div>
      </section>
    </>
  );
}
