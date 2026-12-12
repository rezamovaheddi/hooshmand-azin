// seed.mjs — populates dev database with 6 categories and 29 DEMO products
// All products: isDemo=true, status=Draft (blocked from production publishing, §9.4/§8.3).
// Spec values are NEVER guessed: value=null + status="Unknown" => UI shows "contact us" (§9.2).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { PrismaClient } from "@prisma/client";

// minimal .env loader (no extra dependency)
const here = dirname(fileURLToPath(import.meta.url));
try {
  for (const line of readFileSync(join(here, "..", ".env"), "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([\w.]+)\s*=\s*"?([^"\r\n]*)"?$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
} catch { /* .env optional */ }

if (!process.env.DATABASE_URL) process.env.DATABASE_URL = "file:./dev.db";

const db = new PrismaClient();

const categories = [
  { slug: "cereals-pulse", sortOrder: 1, fa: "غلات و حبوبات", en: "Cereals & Pulses",
    faDesc: "منابع اصلی انرژی جیره دام و طیور.", enDesc: "Primary energy sources in animal and poultry rations.",
    products: [
      ["feed-corn", "ذرت دامی", "Feed Corn"],
      ["feed-barley", "جو دامی", "Feed Barley"],
      ["feed-wheat", "گندم دامی", "Feed Wheat"],
      ["sorghum", "سورگوم", "Sorghum"],
      ["oats", "یولاف", "Oats"],
    ] },
  { slug: "oilseeds", sortOrder: 2, fa: "دانه‌های روغنی", en: "Oilseeds",
    faDesc: "ماده اولیه فرآوری روغن و منبع چربی جیره.", enDesc: "Raw material for oil processing and a fat source in rations.",
    products: [
      ["soybeans", "سویا", "Soybeans"],
      ["rapeseed", "کلزا", "Rapeseed"],
      ["canola", "کانولا", "Canola"],
      ["sunflower-seeds", "آفتابگردان (دانه)", "Sunflower Seeds"],
    ] },
  { slug: "plant-protein-meals", sortOrder: 3, fa: "کنجاله‌ها و پروتئین‌های گیاهی", en: "Oilseed Meals & Plant Proteins",
    faDesc: "منابع اصلی پروتئین جیره.", enDesc: "Primary protein sources in rations.",
    products: [
      ["soybean-meal", "کنجاله سویا", "Soybean Meal"],
      ["soybean-hulls", "پوسته سویا", "Soybean Hulls"],
      ["canola-meal", "کنجاله کلزا", "Canola Meal"],
      ["sunflower-meal", "کنجاله آفتابگردان", "Sunflower Meal"],
      ["cottonseed-meal", "کنجاله پنبه‌دانه", "Cottonseed Meal"],
    ] },
  { slug: "corn-byproducts", sortOrder: 4, fa: "محصولات جانبی فرآوری ذرت", en: "Corn Processing By-products",
    faDesc: "محصولات حاصل از صنایع فرآوری ذرت.", enDesc: "Products of corn processing industries.",
    products: [
      ["corn-ddgs", "دی‌دی‌جی‌اس ذرت", "Corn DDGS"],
      ["corn-gluten-meal", "گلوتن میل ذرت", "Corn Gluten Meal"],
      ["corn-gluten-feed", "گلوتن فید ذرت", "Corn Gluten Feed"],
      ["corn-germ-meal", "جرم میل ذرت", "Corn Germ Meal"],
      ["corn-oil", "روغن ذرت", "Corn Oil"],
    ] },
  { slug: "other-ingredients", sortOrder: 5, fa: "سایر نهاده‌ها", en: "Other Feed Ingredients",
    faDesc: "محصولات جانبی فرآوری و علوفه‌ای مکمل.", enDesc: "Processing by-products and complementary forages.",
    products: [
      ["wheat-bran", "سبوس گندم", "Wheat Bran"],
      ["sugar-beet-pulp", "تفاله چغندرقند", "Sugar Beet Pulp"],
      ["molasses", "ملاس", "Molasses"],
      ["alfalfa-hay", "یونجه", "Alfalfa (Hay)"],
    ] },
  { slug: "additives", sortOrder: 6, fa: "افزودنی‌ها و مکمل‌ها", en: "Additives & Supplements",
    faDesc: "مکمل‌های عملکردی، ایمنی جیره و سلامت.", enDesc: "Functional supplements for ration safety and health.",
    products: [
      ["vitamins", "ویتامین‌ها", "Vitamins"],
      ["minerals", "مواد معدنی", "Minerals"],
      ["amino-acids", "اسیدهای آمینه", "Amino Acids"],
      ["enzymes", "آنزیم‌ها", "Enzymes"],
      ["probiotics", "پروبیوتیک‌ها", "Probiotics"],
      ["antioxidants", "آنتی‌اکسیدان‌ها", "Antioxidants"],
    ] },
];

// Typical spec FIELD sets per product type — fields only, no values (taxonomy proposal §2)
const specFields = {
  grain: [["رطوبت", "Moisture", "%"], ["پروتئین خام", "Crude protein", "%"], ["نشاسته", "Starch", "%"], ["وزن هکتولیتر", "Test weight", "kg/hl"], ["ناخالصی", "Foreign matter", "%"], ["آفلاتوکسین B1", "Aflatoxin B1", "µg/kg"]],
  oilseed: [["رطوبت", "Moisture", "%"], ["چربی خام", "Crude fat", "%"], ["پروتئین خام", "Crude protein", "%"], ["ناخالصی", "Foreign matter", "%"], ["آفلاتوکسین B1", "Aflatoxin B1", "µg/kg"]],
  meal: [["پروتئین خام", "Crude protein", "%"], ["رطوبت", "Moisture", "%"], ["چربی خام", "Crude fat", "%"], ["فیبر خام", "Crude fiber", "%"], ["خاکستر", "Ash", "%"], ["آفلاتوکسین B1", "Aflatoxin B1", "µg/kg"]],
  cornBy: [["پروتئین خام", "Crude protein", "%"], ["رطوبت", "Moisture", "%"], ["چربی خام", "Crude fat", "%"], ["خاکستر", "Ash", "%"]],
  additive: [["ماده مؤثره و خلوص", "Active ingredient & purity", "%"], ["فرم فیزیکی", "Form", ""], ["شرایط نگهداری", "Storage conditions", ""]],
};

const specFor = {
  "feed-corn": [...specFields.grain, ["فومونیزین", "Fumonisin", "µg/kg"]],
  "feed-wheat": [...specFields.grain.slice(0, 2), ["داکسی‌نیوالنول", "DON", "µg/kg"], ...specFields.grain.slice(2)],
  "corn-ddgs": [...specFields.cornBy, ["زئارالنون", "Zearalenone", "µg/kg"]],
  "soybean-meal": [...specFields.meal, ["فعالیت اوره‌آز", "Urease activity", ""]],
  "cottonseed-meal": [...specFields.meal, ["گوزیپول آزاد", "Free gossypol", "%"]],
  "corn-oil": [["اسیدهای چرب آزاد", "FFA", "%"], ["رطوبت و مواد فرار", "Moisture & volatiles", "%"], ["ناخالصی", "Impurities", "%"]],
  "alfalfa-hay": [["پروتئین خام", "Crude protein", "%"], ["رطوبت", "Moisture", "%"], ["ADF", "ADF", "%"], ["NDF", "NDF", "%"]],
};

// DEMO price per tonne (Toman) — clearly marked as sample in the UI; the owner
// replaces it through the admin panel with the day's real quote.
const priceBase = {
  "cereals-pulse": 18500000,
  "oilseeds": 32000000,
  "plant-protein-meals": 28500000,
  "corn-byproducts": 15500000,
  "other-ingredients": 12500000,
  "additives": 95000000,
};

// Every demo product gets a relevant, self-hosted photo. The source photos are
// kept in public/images/candidates and are licensed assets already included in
// the project; keeping the mapping here makes the seed idempotent and ensures
// the client never has to guess a product image from its category.
const productImages = {
  "feed-corn": "/images/candidates/cereals-1.webp",
  "feed-barley": "/images/candidates/cereals4-2.webp",
  "feed-wheat": "/images/candidates/cereals4-1.webp",
  "sorghum": "/images/candidates/cereals2-1.webp",
  "oats": "/images/products/oats.webp",
  "soybeans": "/images/candidates/oilseeds-2.webp",
  "rapeseed": "/images/candidates/oilseeds-1.webp",
  "canola": "/images/candidates/oilseeds4-1.webp",
  "sunflower-seeds": "/images/candidates/oilseeds4-2.webp",
  "soybean-meal": "/images/candidates/meals-1.webp",
  "soybean-hulls": "/images/candidates/meals-2.webp",
  "canola-meal": "/images/products/canola-meal.webp",
  "sunflower-meal": "/images/products/sunflower-meal.webp",
  "cottonseed-meal": "/images/candidates/powder-2.webp",
  "corn-ddgs": "/images/candidates/corn2-1.webp",
  "corn-gluten-meal": "/images/products/corn-gluten-meal.webp",
  "corn-gluten-feed": "/images/candidates/corn2-2.webp",
  "corn-germ-meal": "/images/products/corn-germ-meal.webp",
  "corn-oil": "/images/products/corn-oil.webp",
  "wheat-bran": "/images/candidates/cereals4-2.webp",
  "sugar-beet-pulp": "/images/candidates/other-3.webp",
  "molasses": "/images/candidates/other-2.webp",
  "alfalfa-hay": "/images/candidates/other-1.webp",
  "vitamins": "/images/candidates/additives-1.webp",
  "minerals": "/images/candidates/additives-2.webp",
  "amino-acids": "/images/candidates/additives-3.webp",
  "enzymes": "/images/candidates/additives2-1.webp",
  "probiotics": "/images/candidates/additives3-1.webp",
  "antioxidants": "/images/candidates/additives3-2.webp",
};

function productImage(slug) {
  return productImages[slug] ?? null;
}

function demoPrice(catSlug, index) {
  const base = priceBase[catSlug] ?? 20000000;
  return base + index * 1250000;
}

function fieldsFor(slug, catSlug) {
  if (specFor[slug]) return specFor[slug];
  if (catSlug === "cereals-pulse") return specFields.grain;
  if (catSlug === "oilseeds") return specFields.oilseed;
  if (catSlug === "plant-protein-meals") return specFields.meal;
  if (catSlug === "corn-byproducts") return specFields.cornBy;
  return specFields.additive;
}

async function main() {
  const permissions = [
    "users.manage", "products.read", "products.request", "products.approve",
    "contacts.read", "content.read", "content.request", "content.approve",
    "media.manage", "audit.read",
  ];
  const rolePermissions = {
    SystemAdmin: permissions,
    Seller: ["products.read", "products.request", "contacts.read"],
    ContentManager: ["content.read", "content.request", "media.manage"],
  };
  for (const key of permissions) await db.permission.upsert({ where: { key }, update: {}, create: { key, description: key } });
  for (const [name, keys] of Object.entries(rolePermissions)) {
    const role = await db.role.upsert({ where: { name }, update: { permissions: JSON.stringify(keys) }, create: { name, permissions: JSON.stringify(keys) } });
    for (const key of keys) {
      const permission = await db.permission.findUniqueOrThrow({ where: { key }, select: { id: true } });
      await db.rolePermission.upsert({ where: { roleId_permissionId: { roleId: role.id, permissionId: permission.id } }, update: {}, create: { roleId: role.id, permissionId: permission.id } });
    }
  }
  for (const c of categories) {
    const cat = await db.productCategory.upsert({
      where: { slug: c.slug },
      update: { sortOrder: c.sortOrder },
      create: { slug: c.slug, sortOrder: c.sortOrder,
        translations: { create: [
          { locale: "fa", name: c.fa, description: c.faDesc, status: "Draft" },
          { locale: "en", name: c.en, description: c.enDesc, status: "Draft" },
        ] } },
    });
    for (const [idx, [slug, faName, enName]] of c.products.entries()) {
      const priceToman = demoPrice(c.slug, idx);
      const existing = await db.product.findUnique({ where: { slug }, select: { imagePath: true } });
      const seededImage = productImage(slug);
      const shouldSetSeedImage = !existing?.imagePath || existing.imagePath.startsWith("/images/candidates/");
      const product = await db.product.upsert({
        where: { slug },
        // Seeded photos fill an empty slot but never replace an image selected
        // later by an administrator in the ERP.
        update: {
          categoryId: cat.id,
          priceToman,
          ...(shouldSetSeedImage ? { imagePath: seededImage } : {}),
        },
        create: {
          slug, categoryId: cat.id,
          status: "Draft",
          isDemo: true,
          packaging: "bulk | bags | bigbag",
          priceToman,
          imagePath: seededImage,
          translations: { create: [
            { locale: "fa", name: faName, status: "Draft",
              shortIntro: `${faName} — داده نمونه (DEMO). مشخصات فنی پس از دریافت مدرک تکمیل می‌شود.` },
            { locale: "en", name: enName, status: "Draft",
              shortIntro: `${enName} — SAMPLE/DEMO data. Specifications pending verified evidence.` },
          ] },
        },
      });
      // specs: fields only, value=null, status=Unknown (hard rule §9.2)
      // Idempotent: never duplicate a field; owner-supplied values are kept.
      const fields = fieldsFor(slug, c.slug);
      for (let i = 0; i < fields.length; i++) {
        const [fa, en, unit] = fields[i];
        const exists = await db.productSpecification.findFirst({
          where: { productId: product.id, paramNameFa: fa },
          select: { id: true },
        });
        if (!exists) {
          await db.productSpecification.create({
            data: {
              productId: product.id, paramNameFa: fa, paramNameEn: en,
              unit: unit || null, valueType: "typical",
              value: null, status: "Unknown", sortOrder: i,
            },
          });
        }
      }
    }
  }
  const cats = await db.productCategory.count();
  const prods = await db.product.count();
  const specs = await db.productSpecification.count();
  console.log(`seed done: ${cats} categories, ${prods} products (all DEMO/Draft), ${specs} spec rows (all Unknown)`);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => db.$disconnect());
