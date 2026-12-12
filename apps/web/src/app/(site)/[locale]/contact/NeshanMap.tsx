"use client";

import { useEffect, useRef, useState } from "react";
import { tr, type Locale } from "@/lib/i18n";
import type { Map as NeshanMapInstance } from "@neshan-maps-platform/mapbox-gl";
import "@neshan-maps-platform/mapbox-gl/dist/NeshanMapboxGl.css";

const location: [number, number] = [51.434, 35.727];
const directionsUrl = "https://neshan.org/maps/search/" + encodeURIComponent("خیابان عشوری") + "#c35.727-51.434-23z-0p";

export default function NeshanMap({ locale, mapKey }: { locale: Locale; mapKey?: string }) {
  const container = useRef<HTMLDivElement>(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const element = container.current;
    if (!mapKey || !element) return;

    let disposed = false;
    let map: InstanceType<typeof NeshanMapInstance> | undefined;
    async function loadMap() {
      try {
        const { default: sdk } = await import("@neshan-maps-platform/mapbox-gl");
        if (disposed || !element || !mapKey) return;
        map = new sdk.Map({
          container: element,
          mapKey,
          center: location,
          zoom: 16,
          scrollZoom: false,
        });
        new sdk.Marker().setLngLat(location).addTo(map);
        map.once("error", () => {
          if (!disposed && !map?.loaded()) setUnavailable(true);
        });
      } catch {
        if (!disposed) setUnavailable(true);
      }
    }

    void loadMap();
    return () => {
      disposed = true;
      map?.remove();
    };
  }, [mapKey]);

  return (
    <section className="mx-auto mt-16 max-w-6xl px-4" aria-labelledby="contact-map-title">
      <h2 id="contact-map-title" className="mb-4 text-2xl font-bold text-heading">
        {tr(locale, "موقعیت روی نقشه", "Location on the map", "Расположение на карте")}
      </h2>
      {mapKey && (
        <div ref={container} hidden={unavailable} className="h-80 w-full border border-line bg-page sm:h-96" dir="ltr" />
      )}
      <a href={directionsUrl} className="mt-4 inline-block font-bold text-link hover:underline">
        {tr(locale, "مشاهدهٔ خیابان عشوری در نشان", "View Ashouri Street in Neshan", "Улица Ашури на карте Neshan")}
      </a>
    </section>
  );
}
