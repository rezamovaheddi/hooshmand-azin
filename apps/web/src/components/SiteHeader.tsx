"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ui, tr, type Locale } from "@/lib/i18n";
import ThemeSwitcher from "@/components/ThemeSwitcher";

// Smooth overlay header (owner feedback 2026-11-22, round 2):
// - no CTA button in the header (contact lives in the 5 nav items)
// - language switcher as plain "FA|EN" text — no box
// - the 5 nav items are exactly centered on the page
// - transparent over photo heroes, soft blurred surface on light pages / scroll

export default function SiteHeader({ locale }: { locale: Locale }) {
  const l = locale;
  const pathname = usePathname() ?? `/${l}/`;
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    let cancelled = false;
    let destroy: (() => void) | undefined;
    const media = window.matchMedia("(max-width: 767px)");
    const initGlass = async () => {
      if (!media.matches || !headerRef.current) return;
      try {
        const { LiquidGlass } = await import("@ybouane/liquidglass");
        if (cancelled || !headerRef.current) return;
        const nav = headerRef.current.querySelector<HTMLElement>("[data-mobile-glass]");
        if (!nav) return;
        const glass = await LiquidGlass.init({ root: headerRef.current, glassElements: [nav] });
        if (cancelled) glass.destroy();
        else destroy = () => glass.destroy();
      } catch (error) {
        console.warn("Liquid glass navigation unavailable; using CSS glass fallback.", error);
      }
    };
    void initGlass();
    media.addEventListener("change", initGlass);
    return () => {
      cancelled = true;
      media.removeEventListener("change", initGlass);
      destroy?.();
    };
  }, []);

  const normalized = pathname.endsWith("/") ? pathname : `${pathname}/`;
  const overHero =
    !scrolled &&
    (normalized === `/${l}/` || /^\/(fa|en|ru)\/products\/[^/]+\/[^/]+\/$/.test(normalized));

  const nav = [
    { href: `/${l}/`, label: ui.nav.home[l] },
    { href: `/${l}/products/`, label: ui.nav.products[l] },
    { href: `/${l}/insights/`, label: ui.nav.insights[l] },
    { href: `/${l}/about/`, label: ui.nav.about[l] },
    { href: `/${l}/contact/`, label: ui.nav.contact[l] },
  ];

  const shell = overHero
    ? "bg-transparent border-b border-transparent"
    : "bg-surface/80 border-b border-line backdrop-blur-md";
  const logoText = overHero ? "text-white" : "text-heading";
  const navLink = overHero
    ? "text-white/90 hover:text-white"
    : "text-body hover:text-heading";
  const underline = overHero ? "bg-white" : "bg-cta";

  return (
    <header
      ref={headerRef}
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${shell} ${scrolled ? "shadow-1" : ""}`}
    >
      <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4">
        <Link href={`/${l}/`} className="flex items-center gap-2" aria-label={ui.brandPlaceholder[l]}>
          <span
            className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${overHero ? "bg-white/15 ring-1 ring-white/30" : "bg-cta"}`}
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
              <path
                d="M12 3v18M12 12c0-4 3-7 7-7 0 4-3 7-7 7Zm0 0c0-4-3-7-7-7 0 4 3 7 7 7Z"
                stroke={overHero ? "#ffffff" : "#E3C978"}
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className={`text-lg font-extrabold transition-colors ${logoText}`}>
            {ui.brandPlaceholder[l]}
          </span>
        </Link>

        {/* 5 nav items — exactly centered on the page */}
        <nav
          aria-label={tr(l, "ناوبری اصلی", "Main navigation", "Основная навигация")}
          className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-1 md:flex"
        >
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`group relative rounded-full px-3 py-2 text-sm font-semibold transition-colors duration-300 ${navLink}`}
            >
              {item.label}
              <span
                className={`absolute bottom-1 start-3 end-3 h-px origin-center scale-x-0 transition-transform duration-300 group-hover:scale-x-100 ${underline}`}
                aria-hidden="true"
              />
            </Link>
          ))}
        </nav>

        <div className="z-10 flex items-center gap-3 ms-auto">
          <Link
            href={`/${l}/search/`}
            aria-label={ui.search.title[l]}
            title={ui.search.title[l]}
            className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
              overHero ? "text-white/85 hover:bg-white/10 hover:text-white" : "text-body hover:bg-page hover:text-heading"
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.7" />
              <path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </Link>
          <ThemeSwitcher locale={l} onHero={overHero} />
          {/* language switcher — plain FA|EN|RU text, no box */}
          <div className={`flex items-center gap-1 text-sm font-bold ${overHero ? "text-white" : "text-heading"}`}>
            <Link
              href="/fa/"
              className={`transition ${l === "fa" ? "" : "opacity-55 hover:opacity-100"}`}
              lang="fa"
            >
              FA
            </Link>
            <span className="opacity-50" aria-hidden="true">|</span>
            <Link
              href="/en/"
              className={`transition ${l === "en" ? "" : "opacity-55 hover:opacity-100"}`}
              lang="en"
            >
              EN
            </Link>
            <span className="opacity-50" aria-hidden="true">|</span>
            <Link
              href="/ru/"
              className={`transition ${l === "ru" ? "" : "opacity-55 hover:opacity-100"}`}
              lang="ru"
            >
              RU
            </Link>
          </div>
        </div>
      </div>
      {/* mobile nav strip */}
      <nav
        data-mobile-glass
        data-config={JSON.stringify({ floating: true, blurAmount: 0.22, refraction: 0.55, cornerRadius: 28, zRadius: 16, opacity: 0.92, saturation: 0.12, tintStrength: 0.08, edgeHighlight: 0.12, shadowOpacity: 0.2, shadowSpread: 8, shadowOffsetY: 4 })}
        aria-label={tr(l, "ناوبری موبایل", "Mobile navigation", "Мобильная навигация")}
        className={`mobile-glass-nav md:hidden ${overHero ? "mobile-glass-nav-hero" : ""}`}
      >
        <ul className="flex items-center justify-between gap-1 overflow-x-auto text-xs font-bold sm:text-sm">
          {nav.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={normalized === item.href ? "page" : undefined}
                className={`whitespace-nowrap rounded-full px-2.5 py-3 transition ${overHero ? "text-white/95 hover:text-white" : "text-body hover:text-cta"}`}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
