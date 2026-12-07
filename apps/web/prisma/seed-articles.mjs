// seed-articles.mjs — three short bilingual DEMO guide articles (showcase build).
// No numbers, no claims — intro-level texts per D-016 minimalism; status Draft.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { PrismaClient } from "@prisma/client";

const here = dirname(fileURLToPath(import.meta.url));
try {
  for (const line of readFileSync(join(here, "..", ".env"), "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([\w.]+)\s*=\s*"?([^"\r\n]*)"?$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
} catch { /* .env optional */ }
if (!process.env.DATABASE_URL) process.env.DATABASE_URL = "file:./dev.db";

const db = new PrismaClient();

const ARTICLES = [
  {
    slug: "choosing-the-right-protein-source",
    articleType: "guide",
    daysAgo: 21,
    fa: {
      title: "انتخاب منبع پروتئین گیاهی: از کجا شروع کنیم؟",
      excerpt: "سه معیار ساده برای مقایسه کنجاله‌ها پیش از هر خرید.",
      body: "وقتی پای انتخاب منبع پروتئین گیاهی به میان می‌آید، سه معیار ساده کار را راه می‌اندازد: پایه مقایسه، سند محموله، و شرایط نگهداری.\n\nمقایسه پروتئین را همیشه روی یک پایه واحد انجام دهید؛ مقادیر «ماده خشک» و «همان‌گونه که هست» قابل جایگزینی نیستند.\n\nسند هر محموله، مرجع نهایی کیفیت است؛ فهرست پارامترهای صفحه کالا را با برگه آنالیز همان محموله تطبیق دهید.\n\nاین متن نسخه نمونه (DEMO) است و پیش از انتشار نهایی بازبینی می‌شود.",
    },
    en: {
      title: "Choosing a plant protein source: where to start",
      excerpt: "Three simple criteria for comparing meals before any purchase.",
      body: "When choosing a plant protein source, three simple criteria do the job: comparison basis, shipment document, and storage conditions.\n\nAlways compare protein on one consistent basis; “dry matter” and “as-is” values are not interchangeable.\n\nThe shipment document is the final quality reference; match the parameters on the product page against that shipment’s certificate of analysis.\n\nThis is a SAMPLE (DEMO) text and is reviewed before final publishing.",
    },
  },
  {
    slug: "reading-a-certificate-of-analysis",
    articleType: "guide",
    daysAgo: 12,
    fa: {
      title: "برگه آنالیز (COA) را چگونه بخوانیم؟",
      excerpt: "از پارامتر و واحد تا روش آزمون — نقشه ساده یک سند استاندارد.",
      body: "برگه آنالیز، شناسنامه کیفیت هر محموله است. چهار بخش اصلی دارد: شناسه محموله، فهرست پارامترها با واحد، روش آزمون، و نتیجه.\n\nواحد هر پارامتر را جدی بگیرید؛ تفاوت µg/kg با ppm یا درصد، نتیجه قضاوت را عوض می‌کند.\n\nروش آزمون نشان می‌دهد عدد چگونه به‌دست آمده؛ تطابق روش با استاندارد مرجع، اعتبار مقایسه را تضمین می‌کند.\n\nاین متن نسخه نمونه (DEMO) است.",
    },
    en: {
      title: "How to read a certificate of analysis (COA)",
      excerpt: "From parameters and units to test methods — a simple map of the document.",
      body: "A certificate of analysis is the quality identity of each shipment. It has four main parts: shipment identity, parameter list with units, test method, and results.\n\nTake every unit seriously; the difference between µg/kg, ppm and percent changes the whole verdict.\n\nThe test method shows how the number was produced; matching the method to a reference standard makes comparisons valid.\n\nThis is a SAMPLE (DEMO) text.",
    },
  },
  {
    slug: "storing-grains-and-meals",
    articleType: "guide",
    daysAgo: 4,
    fa: {
      title: "نگهداری غلات و کنجاله‌ها: سه اصل پایه",
      excerpt: "رطوبت، تهویه و نظارت — چرخه‌ای ساده برای حفظ کیفیت انبار.",
      body: "کیفیت انبار با سه اصل پایه حفظ می‌شود: کنترل رطوبت، تهویه درست و پایش دوره‌ای.\n\nرطوبت بالا کپک و مایکوتوکسین می‌سازد؛ ورودی هر وسیله انبارش باید پیش از تخلیه کنترل شود.\n\nتهویه، اختلاف دما را کم می‌کند و از تعریق جلوگیری می‌کند؛ پایش دوره‌ای هم همان‌جا مشکلات را کوچک نگه می‌دارد.\n\nاین متن نسخه نمونه (DEMO) است.",
    },
    en: {
      title: "Storing grains and meals: three basic principles",
      excerpt: "Moisture, ventilation and monitoring — a simple cycle for warehouse quality.",
      body: "Warehouse quality rests on three basics: moisture control, correct ventilation and periodic monitoring.\n\nHigh moisture invites mould and mycotoxins; check every inbound load before unloading.\n\nVentilation reduces temperature differences and prevents sweating; periodic monitoring keeps problems small.\n\nThis is a SAMPLE (DEMO) text.",
    },
  },
];

async function main() {
  for (const a of ARTICLES) {
    const publishedAt = new Date(Date.now() - a.daysAgo * 24 * 60 * 60 * 1000);
    await db.article.upsert({
      where: { slug: a.slug },
      update: {},
      create: {
        slug: a.slug,
        articleType: a.articleType,
        publishedAt,
        translations: {
          create: [
            { locale: "fa", title: a.fa.title, excerpt: a.fa.excerpt, body: a.fa.body, status: "Draft" },
            { locale: "en", title: a.en.title, excerpt: a.en.excerpt, body: a.en.body, status: "Draft" },
          ],
        },
      },
    });
  }
  console.log("articles seeded:", await db.article.count());
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => db.$disconnect());
