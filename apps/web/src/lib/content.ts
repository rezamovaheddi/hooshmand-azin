import { db } from "@/lib/db";
import { ui, type Locale, type Theme } from "@/lib/i18n";

// Content layer — the admin panel edits DB-stored overrides; the site pages
// read through this layer and fall back to the i18n defaults when nothing is
// saved. ONLY content changes — markup/design classes never come from here,
// so the design and its responsive behaviour stay intact (owner requirement).

export type ContactInfo = {
  phone: string;
  mobile: string;
  email: string;
  address: string;
  hours: string;
};

export type SiteContent = {
  heroTitle: string;
  heroSubtitle: string;
  introLines: string[];
  contact: ContactInfo;
  isDemoContact: boolean;
};

export type SiteImages = {
  hero: string;
  productsBanner: string;
  categories: Record<string, string>;
  aboutHero: string; // about page hero (defaults to productsBanner look via DEFAULT)
  aboutPhoto: string; // dairy-bunk photo on the about page
  contactBanner: string; // contact page banner
  ogImage: string; // social share image (layout + product/article OG)
};

const DEMO_CONTACT: Record<Locale, ContactInfo> = {
  fa: {
    phone: "+98 21 0000 0000",
    mobile: "+98 912 000 0000",
    email: "info@agrifeed-demo.ir",
    address: "نشانی نمونه — تهران، پس از تأیید مالک جایگزین می‌شود",
    hours: "شنبه تا پنجشنبه، ۹ تا ۱۷",
  },
  en: {
    phone: "+98 21 0000 0000",
    mobile: "+98 912 000 0000",
    email: "info@agrifeed-demo.ir",
    address: "Sample address — Tehran, replaced after owner approval",
    hours: "Saturday–Thursday, 9–17",
  },
  ru: {
    phone: "+98 21 0000 0000",
    mobile: "+98 912 000 0000",
    email: "info@agrifeed-demo.ir",
    address: "Образец адреса — Тегеран, заменяется после утверждения владельцем",
    hours: "Суббота–четверг, 9:00–17:00",
  },
};

function defaults(locale: Locale): SiteContent {
  return {
    heroTitle: ui.home.heroTitle[locale],
    heroSubtitle: ui.home.heroSubtitle[locale],
    introLines: [...ui.home.introLines[locale]],
    contact: { ...DEMO_CONTACT[locale] },
    isDemoContact: true,
  };
}

function deepMerge<T>(base: T, override: Record<string, unknown>): T {
  if (Array.isArray(base)) {
    return (Array.isArray(override) ? override : base) as T;
  }
  if (typeof base === "object" && base !== null) {
    const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
    for (const [k, v] of Object.entries(override)) {
      if (k in out && typeof out[k] === "object" && out[k] !== null && !Array.isArray(out[k])) {
        out[k] = deepMerge(out[k], v as Record<string, unknown>);
      } else if (v !== undefined && v !== null && v !== "") {
        out[k] = v;
      }
    }
    return out as T;
  }
  return base;
}

export async function getSiteContent(locale: Locale): Promise<SiteContent> {
  const base = defaults(locale);
  try {
    const row = await db.setting.findUnique({ where: { key: `site.content.${locale}` } });
    if (!row) return base;
    const override = JSON.parse(row.value) as Record<string, unknown>;
    const merged = deepMerge(base, override);
    // contact is only "real" once the admin saved an override for this locale
    merged.isDemoContact = !override.contact;
    return merged;
  } catch {
    return base;
  }
}

export async function saveSiteContent(locale: Locale, data: Record<string, unknown>): Promise<void> {
  const key = `site.content.${locale}`;
  const value = JSON.stringify(data);
  await db.setting.upsert({ where: { key }, update: { value }, create: { key, value } });
}

export const DEFAULT_IMAGES: SiteImages = {
  hero: "/images/wheat-dusk-hd.webp",
  productsBanner: "/images/hero-feed-truck.webp",
  categories: {},
  aboutHero: "/images/hero-feed-truck.webp",
  aboutPhoto: "/images/dairy-bunk.webp",
  contactBanner: "/images/cta-aerial.webp",
  ogImage: "/images/og-default.jpg",
};

export async function getSiteImages(): Promise<SiteImages> {
  const out: SiteImages = { ...DEFAULT_IMAGES, categories: {} };
  try {
    const row = await db.setting.findUnique({ where: { key: "site.images" } });
    if (row) {
      const saved = JSON.parse(row.value) as Partial<SiteImages> & { categories?: Record<string, string> };
      if (saved.hero) out.hero = saved.hero;
      if (saved.productsBanner) out.productsBanner = saved.productsBanner;
      if (saved.categories) out.categories = saved.categories;
      if (saved.aboutHero) out.aboutHero = saved.aboutHero;
      if (saved.aboutPhoto) out.aboutPhoto = saved.aboutPhoto;
      if (saved.contactBanner) out.contactBanner = saved.contactBanner;
      if (saved.ogImage) out.ogImage = saved.ogImage;
    }
  } catch {
    /* fall back to defaults */
  }
  return out;
}

export async function saveSiteImages(images: SiteImages): Promise<void> {
  const key = "site.images";
  const value = JSON.stringify(images);
  await db.setting.upsert({ where: { key }, update: { value }, create: { key, value } });
}
