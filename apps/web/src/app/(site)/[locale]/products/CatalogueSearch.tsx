"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { ui, type Locale } from "@/lib/i18n";

export default function CatalogueSearch({ locale: l, category, initialQuery }: {
  locale: Locale;
  category?: string;
  initialQuery: string;
}) {
  const router = useRouter();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const path = `/${l}/products/`;
  useEffect(() => () => clearTimeout(timer.current), []);

  function search(data: FormData) {
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    const term = String(data.get("q") ?? "").trim();
    if (term) params.set("q", term);
    router.replace(params.size ? `${path}?${params}` : path, { scroll: false });
  }

  return (
    <form
      action={path}
      onChange={(event) => {
        const data = new FormData(event.currentTarget);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => search(data), 200);
      }}
      onSubmit={(event) => {
        event.preventDefault();
        clearTimeout(timer.current);
        search(new FormData(event.currentTarget));
      }}
      method="get"
      role="search"
      className="mt-7 flex w-full max-w-xl flex-col gap-2 sm:flex-row"
    >
      {category && <input type="hidden" name="category" value={category} />}
      <label htmlFor="products-search" className="sr-only">{ui.search.title[l]}</label>
      <input
        id="products-search"
        type="search"
        name="q"
        defaultValue={initialQuery}
        maxLength={120}
        placeholder={ui.search.placeholder[l]}
        className="min-w-0 flex-1 rounded-sm border border-white/30 bg-white/10 px-5 py-3 text-sm text-white placeholder:text-white/60 backdrop-blur-sm transition focus:border-accent-solid focus:bg-white/15 focus:outline-none"
      />
      <button
        type="submit"
        className="rounded-sm bg-accent-solid px-7 py-3 text-sm font-bold text-heading transition hover:brightness-110"
      >
        {ui.search.submit[l]}
      </button>
    </form>
  );
}
