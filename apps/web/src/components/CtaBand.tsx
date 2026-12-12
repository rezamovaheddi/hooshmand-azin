import Link from "next/link";
import { ui, type Locale } from "@/lib/i18n";

// Formal closing CTA band (C-10 adapted): boxed minimal card, formal wording.
export default function CtaBand({ locale }: { locale: Locale }) {
  const l = locale;
  return (
    <section className="mx-auto max-w-6xl px-4 pb-4" aria-labelledby="cta-band">
      <div className="rounded-sm bg-linear-to-b from-page to-surface px-6 py-10 text-center shadow-[0_8px_32px_color-mix(in_srgb,var(--c-cta)_6%,transparent)] sm:px-12 sm:py-14">
        <h2 id="cta-band" className="text-2xl font-bold text-heading sm:text-3xl">
          {ui.cta.bandTitle[l]}
        </h2>
        <p className="mx-auto mt-3 max-w-xl leading-8 text-body sm:text-base">
          {ui.cta.bandBody[l]}
        </p>
        <Link
          href={`/${l}/contact/`}
          className="mt-7 inline-block rounded-sm bg-cta px-8 py-3 font-bold text-white transition hover:bg-cta-hover"
        >
          {ui.cta.contact[l]}
        </Link>
      </div>
    </section>
  );
}
