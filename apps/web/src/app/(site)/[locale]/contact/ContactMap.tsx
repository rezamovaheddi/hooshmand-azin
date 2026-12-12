"use client";

import { useEffect, useRef } from "react";
import type { Map as LeafletMap } from "leaflet";
import { tr, type Locale } from "@/lib/i18n";
import "leaflet/dist/leaflet.css";

const latitude = 35.727;
const longitude = 51.434;
const locationUrl = `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=16/${latitude}/${longitude}`;

export default function ContactMap({ locale }: { locale: Locale }) {
  const container = useRef<HTMLDivElement>(null);
  const title = tr(locale, "موقعیت خیابان عشوری", "Ashouri Street location", "Расположение улицы Ашури");

  useEffect(() => {
    const element = container.current;
    if (!element) return;

    let disposed = false;
    let map: LeafletMap | undefined;

    void import("leaflet").then((L) => {
      if (disposed) return;
      map = L.map(element, { scrollWheelZoom: false }).setView([latitude, longitude], 16);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);
      L.circleMarker([latitude, longitude], {
        radius: 8,
        color: "#fff",
        weight: 2,
        fillColor: "#845725",
        fillOpacity: 1,
      }).addTo(map).bindTooltip(title);
    }).catch(() => map?.remove());

    return () => {
      disposed = true;
      map?.remove();
    };
  }, [title]);

  return (
    <section className="mx-auto mt-16 max-w-6xl px-4" aria-labelledby="contact-map-title">
      <h2 id="contact-map-title" className="mb-4 text-2xl font-bold text-heading">{title}</h2>
      <div ref={container} className="relative isolate h-80 w-full border border-line bg-page sm:h-96" dir="ltr" />
      <a href={locationUrl} className="mt-4 inline-block font-bold text-link hover:underline">
        {tr(locale, "باز کردن در OpenStreetMap", "Open in OpenStreetMap", "Открыть в OpenStreetMap")}
      </a>
    </section>
  );
}
