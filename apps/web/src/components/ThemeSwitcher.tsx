"use client";

import { useEffect, useState } from "react";
import { isTheme, themeLabels, themes, tr, type Locale, type Theme } from "@/lib/i18n";

// Manual color-theme switcher (D-017): four palettes via [data-theme] on <html>,
// persisted in localStorage (non-sensitive UI preference only).
// When the header overlays a photo hero (onHero), controls turn white for readability.

const STORAGE_KEY = "agrifeed-theme";

export default function ThemeSwitcher({ locale, onHero = false }: { locale: Locale; onHero?: boolean }) {
  const [current, setCurrent] = useState<Theme>("green");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && isTheme(stored)) setCurrent(stored);
  }, []);

  function apply(theme: Theme) {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(STORAGE_KEY, theme);
    setCurrent(theme);
    setOpen(false);
  }

  const swatches: Record<Theme, string> = {
    green: "#1C4A31",
    grayscale: "#111827",
    slate: "#1E3A5F",
    bronze: "#5C3A1E",
  };

  const trigger = onHero
    ? "border-white/40 hover:border-white"
    : "border-line hover:border-cta";

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={tr(locale, "تغییر تم رنگی", "Change color theme", "Изменить цветовую тему")}
        className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${trigger}`}
        title={tr(locale, "تم رنگی", "Color theme", "Цветовая тема")}
      >
        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
          <circle cx="6.5" cy="7" r="2.4" fill={swatches.green} />
          <circle cx="13.5" cy="7" r="2.4" fill={swatches.grayscale} />
          <circle cx="6.5" cy="13" r="2.4" fill={swatches.slate} />
          <circle cx="13.5" cy="13" r="2.4" fill={swatches.bronze} />
        </svg>
      </button>
      {open && (
        <div className="absolute end-0 top-full z-50 mt-2 w-44 rounded-2xl border border-line bg-surface p-2 shadow-3">
          {themes.map((theme) => (
            <button
              key={theme}
              type="button"
              onClick={() => apply(theme)}
              className={`flex w-full items-center gap-3 rounded-full px-3 py-2 text-sm transition hover:bg-page ${
                current === theme ? "font-bold text-cta" : "text-body"
              }`}
              aria-pressed={current === theme}
            >
              <span
                className="h-4 w-4 rounded-full border border-line"
                style={{ background: swatches[theme] }}
                aria-hidden="true"
              />
              {themeLabels[theme][locale]}
              {current === theme && <span className="ms-auto" aria-hidden="true">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
