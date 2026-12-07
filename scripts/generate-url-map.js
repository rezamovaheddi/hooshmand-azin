// generate-url-map.js — builds docs/architecture/url-map.csv from the approved taxonomy proposal
// Run: node scripts/generate-url-map.js
const fs = require("fs");
const path = require("path");

const OUT = path.join(__dirname, "..", "docs", "architecture", "url-map.csv");

const cats = [
  ["cereals-pulse", "غلات و حبوبات", "Cereals & Pulses"],
  ["oilseeds", "دانه‌های روغنی", "Oilseeds"],
  ["plant-protein-meals", "کنجاله‌ها و پروتئین‌های گیاهی", "Oilseed Meals & Plant Proteins"],
  ["corn-byproducts", "محصولات جانبی فرآوری ذرت", "Corn Processing By-products"],
  ["other-ingredients", "سایر نهاده‌ها", "Other Feed Ingredients"],
  ["additives", "افزودنی‌ها و مکمل‌ها", "Additives & Supplements"],
];

const prods = {
  "cereals-pulse": [["feed-corn", "ذرت دامی", "Feed Corn"], ["feed-barley", "جو دامی", "Feed Barley"], ["feed-wheat", "گندم دامی", "Feed Wheat"], ["sorghum", "سورگوم", "Sorghum"], ["oats", "یولاف", "Oats"]],
  "oilseeds": [["soybeans", "سویا", "Soybeans"], ["rapeseed", "کلزا", "Rapeseed"], ["canola", "کانولا", "Canola"], ["sunflower-seeds", "آفتابگردان (دانه)", "Sunflower Seeds"]],
  "plant-protein-meals": [["soybean-meal", "کنجاله سویا", "Soybean Meal"], ["soybean-hulls", "پوسته سویا", "Soybean Hulls"], ["canola-meal", "کنجاله کلزا", "Canola Meal"], ["sunflower-meal", "کنجاله آفتابگردان", "Sunflower Meal"], ["cottonseed-meal", "کنجاله پنبه‌دانه", "Cottonseed Meal"]],
  "corn-byproducts": [["corn-ddgs", "دی‌دی‌جی‌اس ذرت", "Corn DDGS"], ["corn-gluten-meal", "گلوتن میل ذرت", "Corn Gluten Meal"], ["corn-gluten-feed", "گلوتن فید ذرت", "Corn Gluten Feed"], ["corn-germ-meal", "جرم میل ذرت", "Corn Germ Meal"], ["corn-oil", "روغن ذرت", "Corn Oil"]],
  "other-ingredients": [["wheat-bran", "سبوس گندم", "Wheat Bran"], ["sugar-beet-pulp", "تفاله چغندرقند", "Sugar Beet Pulp"], ["molasses", "ملاس", "Molasses"], ["alfalfa-hay", "یونجه", "Alfalfa (Hay)"]],
  "additives": [["vitamins", "ویتامین‌ها", "Vitamins"], ["minerals", "مواد معدنی", "Minerals"], ["amino-acids", "اسیدهای آمینه", "Amino Acids"], ["enzymes", "آنزیم‌ها", "Enzymes"], ["probiotics", "پروبیوتیک‌ها", "Probiotics"], ["antioxidants", "آنتی‌اکسیدان‌ها", "Antioxidants"]],
};

const pages = [
  ["home", "خانه", "Home"],
  ["products", "محصولات", "Products"],
  ["about", "درباره ما", "About Us"],
  ["quality", "کنترل کیفیت", "Quality Control"],
  ["logistics", "لجستیک و حمل", "Logistics & Shipping"],
  ["markets", "بازارها و زنجیره تأمین", "Markets & Supply Chain"],
  ["insights", "دانش و تحلیل", "Insights"],
  ["rfq", "درخواست استعلام", "Request for Quotation"],
  ["suppliers", "همکاری تأمین‌کنندگان", "Supplier Partnership"],
  ["track", "پیگیری درخواست", "Track Request"],
  ["faq", "پرسش‌های متداول", "FAQ"],
  ["contact", "تماس با ما", "Contact Us"],
  ["search", "جست‌وجو", "Search"],
  ["privacy", "سیاست حریم خصوصی", "Privacy Policy"],
  ["terms", "شرایط استفاده", "Terms of Use"],
  ["sitemap-html", "نقشه سایت", "Sitemap"],
];

const esc = (s) => '"' + String(s).replace(/"/g, '""') + '"';
const rows = [["url", "language", "page_type", "equivalent_url", "title_fa", "title_en", "index", "status", "notes"].join(",")];

for (const [slug, tf, te] of pages) {
  const idx = slug === "search" ? "Noindex" : "Index";
  for (const lang of ["fa", "en"]) {
    const url = slug === "home" ? `/${lang}/` : `/${lang}/${slug}/`;
    const eq = slug === "home" ? `/${lang === "fa" ? "en" : "fa"}/` : `/${lang === "fa" ? "en" : "fa"}/${slug}/`;
    rows.push([url, lang, "page", eq, esc(tf), esc(te), idx, "Planned", "DEMO until owner inputs"].join(","));
  }
}
for (const [cs, cf, ce] of cats) {
  for (const lang of ["fa", "en"]) {
    const url = `/${lang}/products/${cs}/`;
    const eq = `/${lang === "fa" ? "en" : "fa"}/products/${cs}/`;
    rows.push([url, lang, "category", eq, esc(cf), esc(ce), "Index", "Planned", "DEMO until owner inputs"].join(","));
  }
}
for (const [cs, , ce] of cats) {
  for (const [ps, pf, pe] of prods[cs]) {
    for (const lang of ["fa", "en"]) {
      const url = `/${lang}/products/${cs}/${ps}/`;
      const eq = `/${lang === "fa" ? "en" : "fa"}/products/${cs}/${ps}/`;
      rows.push([url, lang, "product", eq, esc(pf), esc(pe), "Draft (noindex until published)", "Planned", "DEMO - blocked from production until owner approves (8.3)"].join(","));
    }
  }
}

fs.writeFileSync(OUT, "\ufeff" + rows.join("\r\n"), "utf8");
console.log("url-map.csv written:", rows.length - 1, "rows");
