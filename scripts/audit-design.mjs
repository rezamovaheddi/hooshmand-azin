// Design-QC static audit — minimal-design standards (D-016 + owner feedback rounds).
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const WEB = "apps/web";
const rel = (p) => join(WEB, p);
const read = (p) => readFileSync(rel(p), "utf8");

const issues = [];
const add = (id, severity, where, what) => issues.push({ id, severity, where, what });

// ---------- globals.css ----------
const css = read("src/app/globals.css");

// 1) reduced-motion must neutralize transitions/transforms globally
const rmIdx = css.indexOf("prefers-reduced-motion");
if (rmIdx === -1) add("D-101", "high", "globals.css", "بلوک prefers-reduced-motion وجود ندارد (M-01 supposedly fixed)");
else {
  const block = css.slice(rmIdx, rmIdx + 600);
  const hasTransform = /transform|animation|transition|scroll-behavior/.test(block);
  if (!hasTransform) add("D-102", "medium", "globals.css", "بلوک reduced-motion هیچ ویژگی حرکتی را خنثی نمی‌کند");
}

// 2) focus-visible styles
if (!css.includes("focus-visible")) add("D-103", "medium", "globals.css", "هیچ استایل focus-visible برای ناوبری کیبورد تعریف نشده");

// 3) icon-directional class actually defined?
if (!css.includes("icon-directional")) add("D-104", "low", "globals.css", "کلاس icon-directional در صفحات استفاده شده ولی در CSS تعریف نشده (بی‌اثر)");

// 4) grayscale theme must filter images (webp too)
if (!/grayscale[\s\S]{0,800}filter|filter: grayscale|saturate\(0\)/i.test(css)) add("D-105", "high", "globals.css", "تم grayscale تصاویر را مونوکروم نمی‌کند");

// 5) fonts: check Inter @font-face + Cyrillic coverage
const fontDir = rel("src/fonts");
const fonts = readdirSync(fontDir);
const inter = fonts.find((f) => /inter/i.test(f));
if (!inter) add("D-106", "high", "src/fonts", "فونت Inter یافت نشد");
const ff = css.match(/@font-face\s*{[^}]*Inter[^}]*}/i) || css.match(/@font-face\s*{[^}]*inter[^}]*}/i);
if (ff) {
  if (!/U\+04/i.test(ff[0]) && !/unicode-range/i.test(ff[0])) {
    // no unicode-range at all => full file served; check the file size (subset files are small)
    const sz = statSync(join(fontDir, inter)).size;
    if (sz < 200_000) add("D-107", "high", "src/fonts", `Inter احتمالاً subset لاتین است (${sz} بایت) — سیریلیک RU با فونت fallback رندر می‌شود`);
  }
} else add("D-108", "medium", "globals.css", "@font-face برای Inter یافت نشد");

// ---------- dead ?cat= param from home tiles ----------
const home = read("src/app/(site)/[locale]/page.tsx");
if (home.includes("?cat=") && !read("src/app/(site)/[locale]/products/page.tsx").includes("searchParams"))
  add("D-109", "low", "home → products", "کاشی‌های دسته با ?cat= می‌فرستند ولی صفحه محصولات پارامتر را نمی‌خواند (فیلتر حذف شده) — کاربر بدون زمینه می‌ماند");

// ---------- directional arrows for LTR locales ----------
const showcase = read("src/components/CategoryShowcase.tsx");
if (showcase.includes("К продукции ←")) add("D-110", "low", "CategoryShowcase", "فلش ← در en/ru (LTR) جهت عقب را نشان می‌دهد — باید → باشد");
const homeSrc = home;
if (homeSrc.includes('rtl:group-hover:translate-x-1') && homeSrc.includes("←")) add("D-111", "low", "home intro link", "فلش ← برای en/ru جهت‌پذیری غلط دارد");

// ---------- mobile contact cards ----------
const contact = read("src/app/(site)/[locale]/contact/page.tsx");
const gridMatch = contact.match(/cards[\s\S]{0,80}/);
if (!/grid-cols-2|grid-cols-1|sm:grid-cols-4|max-md/.test(contact.match(/id="contact-cards"[\s\S]{0,400}/)?.[0] ?? contact))
  add("D-112", "medium", "contact/page.tsx", "کارت‌های تماس احتمالاً در موبایل ۴ستونه فشرده می‌شوند — بررسی دستی لازم");

// ---------- ru dates inside RU articles use ISO fallback? ----------
const i18n = read("src/lib/i18n.ts");
if (!i18n.includes('"ru"')) add("D-113", "high", "i18n.ts", "locale ru ثبت نشده");

// ---------- og image existence ----------
try {
  statSync(rel("public/images/og-default.jpg"));
} catch {
  add("D-114", "high", "public/images", "og-default.jpg موجود نیست");
}

// ---------- webp coverage: no leftover .jpg img src in pages/components ----------
const { readdirSync: rd } = await import("node:fs");
const walk = (dir, acc = []) => {
  for (const f of rd(dir, { withFileTypes: true })) {
    const p = join(dir, f.name);
    if (f.isDirectory()) walk(p, acc);
    else if (/\.tsx?$/.test(f.name)) acc.push(p);
  }
  return acc;
};
const srcFiles = walk(rel("src"));
for (const f of srcFiles) {
  const t = readFileSync(f, "utf8");
  const p = f.replace(/\\/g, "/");
  if (/src="\/images\/[^"]+\.jpg"/.test(t)) add("D-115", "medium", p, "مرجع img مستقیم به .jpg باقی مانده (WebP migration ناقص)");
}

// ---------- alt coverage on content images ----------
for (const f of srcFiles) {
  const p = f.replace(/\\/g, "/");
  const t = readFileSync(f, "utf8");
  const imgs = t.match(/<img[^>]*>/g) ?? [];
  for (const img of imgs) {
    const hasAlt = /alt=/.test(img) || /aria-hidden/.test(img);
    if (!hasAlt) add("D-116", "medium", p, "img بدون alt و بدون aria-hidden: " + img.slice(0, 80));
  }
}

// ---------- lang attrs on locale-mixed text ----------
const pd = read("src/app/(site)/[locale]/products/[category]/[product]/page.tsx");
if (!pd.includes('lang="en"')) add("D-117", "low", "product detail", "نام لاتین محصول بدون lang=en رندر می‌شود");

console.log("=== DESIGN QC STATIC AUDIT ===");
for (const i of issues) console.log(`${i.severity.toUpperCase().padEnd(6)} ${i.id} — ${i.where}\n       ${i.what}`);
console.log(issues.length === 0 ? "NO STATIC ISSUES" : `${issues.length} static issues`);
