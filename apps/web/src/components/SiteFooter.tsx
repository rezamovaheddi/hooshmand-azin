import Link from "next/link";
import { ui, tr, type Locale } from "@/lib/i18n";

// Minimal showcase footer: two columns + legal row on the theme footer color.
export default function SiteFooter({ locale }: { locale: Locale }) {
  const l = locale;
  const columns = [
    {
      title: tr(l, "صفحات", "Pages", "Страницы"),
      links: [
        { href: `/${l}/`, label: ui.nav.home[l] },
        { href: `/${l}/products/`, label: ui.nav.products[l] },
        { href: `/${l}/insights/`, label: ui.nav.insights[l] },
        { href: `/${l}/about/`, label: ui.nav.about[l] },
        { href: `/${l}/search/`, label: ui.search.title[l] },
        { href: `/${l}/contact/`, label: ui.nav.contact[l] },
      ],
    },
    {
      title: ui.footer.legal[l],
      links: [
        { href: `/${l}/privacy/`, label: tr(l, "سیاست حریم خصوصی", "Privacy Policy", "Политика конфиденциальности") },
        { href: `/${l}/terms/`, label: tr(l, "شرایط استفاده", "Terms of Use", "Условия использования") },
      ],
    },
  ];

  return (
    <footer className="mt-24" style={{ background: "var(--c-footer)" }}>
      <div className="mx-auto max-w-6xl px-4 py-14 text-white">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2">
          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className="mb-3 text-xs font-bold uppercase tracking-widest opacity-70">{col.title}</h2>
              <ul className="space-y-2 text-sm">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="opacity-80 transition hover:opacity-100 hover:underline">{link.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/15 pt-6 text-xs opacity-70 sm:flex-row sm:items-center">
          <p>© 2026 {ui.brandPlaceholder[l]} — DEMO build</p>
          <p>{ui.footer.demoContact[l]}</p>
        </div>
      </div>
    </footer>
  );
}
