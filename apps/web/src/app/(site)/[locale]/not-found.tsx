import Link from "next/link";
import { isLocale, ui } from "@/lib/i18n";

// Custom 404 — fixes the reference site's weak 404 (no H1, EV-017).
export default function LocaleNotFound() {
  // not-found renders inside the [locale] layout; locale is unknown here, so both are avoided:
  // Next passes no params to not-found. We read locale from the URL at runtime instead.
  const locale = typeof window !== "undefined" ? window.location.pathname.split("/")[1] : "fa";
  const l = isLocale(locale) ? locale : "fa";
  return (
    <div className="mx-auto max-w-3xl px-4 pb-20 pt-36 text-center">
      <p className="text-6xl font-extrabold text-cta">404</p>
      <h1 className="mt-4 text-2xl font-bold text-heading">{ui.notFound.title[l]}</h1>
      <p className="mt-2 text-body">{ui.notFound.body[l]}</p>
      <Link
        href={`/${l}/`}
        className="mt-6 inline-block rounded-full bg-cta px-6 py-3 font-semibold text-white transition hover:bg-cta-hover"
      >
        {ui.notFound.home[l]}
      </Link>
    </div>
  );
}
