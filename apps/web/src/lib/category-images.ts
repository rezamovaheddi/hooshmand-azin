// Category visual mapping — self-hosted licensed photos (see docs/legal/asset-license-register.md).
import type { Locale } from "./i18n";

export const CATEGORY_IMAGES: Record<string, string> = {
  "cereals-pulse": "/images/cat-cereals.webp",
  "oilseeds": "/images/cat-oilseeds.webp",
  "plant-protein-meals": "/images/cat-meals.webp",
  "corn-byproducts": "/images/cat-corn-byproducts.webp",
  "other-ingredients": "/images/cat-other.webp",
  "additives": "/images/cat-additives.webp",
};

export function categoryImage(slug: string): string {
  return CATEGORY_IMAGES[slug] ?? "/images/cat-cereals.webp";
}

// Persian alt texts are the primary accessibility text; English + Russian provided per locale.
export function categoryAlt(slug: string, locale: Locale): string {
  const alt: Record<string, { fa: string; en: string; ru: string }> = {
  "cereals-pulse": {
    fa: "خوشه‌های گندم هنگام غروب",
    en: "Wheat ears at dusk",
    ru: "Колосья пшеницы на закате",
  },
  "oilseeds": {
    fa: "نمای نزدیک گل آفتابگردان",
    en: "Close-up of a sunflower",
    ru: "Крупный план подсолнечника",
  },
    "plant-protein-meals": {
      fa: "پلت‌های خوراک دام در ظرف",
      en: "Animal feed pellets in a container",
      ru: "Гранулы комбикорма в ёмкости",
    },
  "corn-byproducts": {
    fa: "برج سیلو غلات هنگام طلوع آفتاب",
    en: "Grain elevator tower at sunrise",
    ru: "Элеватор на рассвете",
  },
    "other-ingredients": {
      fa: "بالیون‌های علوفه در مزرعه",
      en: "Straw bales in a field",
      ru: "Тюки соломы в поле",
    },
    "additives": {
      fa: "نمای نزدیک غلاف سویا",
      en: "Close-up of soybean pods",
      ru: "Крупный план соевых бобов",
    },
  };
  return alt[slug]?.[locale] ?? alt["cereals-pulse"]?.[locale] ?? alt["cereals-pulse"].en;
}
