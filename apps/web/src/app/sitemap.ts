import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n";

// DEMO build: sitemap deliberately returns zero public URLs until the owner
// publishes verified content (noindex stance, pre-launch checklist §12.6).
// Structure is ready: swap in real URLs when publishing is approved.

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const entries: MetadataRoute.Sitemap = [];
  for (const locale of locales) {
    entries.push({
      url: `${base}/${locale}/`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
      alternates: {
        languages: { fa: `${base}/fa/`, en: `${base}/en/`, ru: `${base}/ru/` },
      },
    });
  }
  return entries;
}
