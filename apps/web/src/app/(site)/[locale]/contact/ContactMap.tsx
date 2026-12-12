"use client";

import { useEffect, useRef } from "react";
import type { Map as LeafletMap } from "leaflet";
import { tr, type Locale } from "@/lib/i18n";
import "leaflet/dist/leaflet.css";

const latitude = 35.72792864538077;
const longitude = 51.433594780049816;
const locationUrl = `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=17/${latitude}/${longitude}`;

export default function ContactMap({ locale, address }: { locale: Locale; address: string }) {
  const container = useRef<HTMLDivElement>(null);
  const title = tr(locale, "دفتر تهران", "Tehran office", "Офис в Тегеране");

  useEffect(() => {
    const element = container.current;
    if (!element) return;

    let disposed = false;
    let map: LeafletMap | undefined;

    void import("leaflet").then((L) => {
      if (disposed) return;
      map = L.map(element, { scrollWheelZoom: false }).setView([latitude, longitude], 17);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);
      const icon = L.divIcon({
        className: "",
        iconSize: [42, 52],
        iconAnchor: [21, 51],
        html: '<svg width="42" height="52" viewBox="0 0 42 52" style="filter:drop-shadow(0 3px 4px #0004)"><path fill="var(--c-cta)" stroke="white" stroke-width="2" d="M21 50C17 45 2 32 2 21a19 19 0 1 1 38 0C40 32 25 45 21 50Z"/><circle cx="21" cy="21" r="10" fill="white"/><circle cx="21" cy="21" r="6" fill="var(--c-accent-solid)"/></svg>',
      });
      L.marker([latitude, longitude], { icon, title }).addTo(map);
    }).catch(() => map?.remove());

    return () => {
      disposed = true;
      map?.remove();
    };
  }, [title]);

  return (
    <section className="mx-auto mt-16 max-w-6xl px-4" aria-labelledby="contact-map-title">
      <div className="mb-16 overflow-hidden rounded-sm border border-line bg-page">
        <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
          <div>
            <h2 id="contact-map-title" className="text-xl font-bold text-heading">{title}</h2>
            <p className="mt-2 text-sm leading-7 text-body">{address}</p>
          </div>
          <a href={`https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`}
             className="inline-flex items-center gap-2 rounded-sm bg-cta px-5 py-3 text-sm font-bold text-white transition hover:bg-cta-hover">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 3 14 21l-3-8-8-3Z" />
            </svg>
            {tr(locale, "مسیریابی تا دفتر", "Get directions", "Построить маршрут")}
          </a>
        </div>
        <div ref={container} role="region" aria-label={title} className="relative isolate h-80 w-full bg-page sm:h-96 [&_.leaflet-tile-pane]:saturate-50" dir="ltr" />
        <div className="flex flex-wrap items-center justify-between gap-3 bg-surface px-5 py-4 text-sm">
          <a href={locationUrl} className="font-semibold text-link hover:underline">
            {tr(locale, "نمایش در OpenStreetMap", "View in OpenStreetMap", "Открыть в OpenStreetMap")}
          </a>
          <span dir="ltr" className="tabular-nums text-muted">{latitude.toFixed(6)}, {longitude.toFixed(6)}</span>
        </div>
      </div>
    </section>
  );
}
