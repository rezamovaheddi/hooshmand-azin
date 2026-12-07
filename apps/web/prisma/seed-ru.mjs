// seed-ru.mjs — Russian translations for the trilingual build (owner request 2026-11-28).
// Terminology follows the feed-industry standard used in Russia:
// шрот (solvent meal), жмых (pressed cake), сырой протеин, фуражное зерно,
// натурная масса, сорная примесь (ГОСТ-style spec vocabulary).
// All rows: status=Draft, isDemo untouched — no fabricated data (§9.2).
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

const DEMO_INTRO = (name) => `${name} — демонстрационные данные (DEMO). Технические характеристики будут дополнены после подтверждения документами.`;

const categories = [
  { slug: "cereals-pulse", ru: "Злаковые и зернобобовые", ruDesc: "Основные источники энергии в рационах животных и птицы." },
  { slug: "oilseeds", ru: "Масличные культуры", ruDesc: "Сырьё для производства масла и источник жира в рационах." },
  { slug: "plant-protein-meals", ru: "Шроты и растительные белки", ruDesc: "Основные источники протеина в рационах." },
  { slug: "corn-byproducts", ru: "Продукты переработки кукурузы", ruDesc: "Продукты кукурузоперерабатывающих отраслей." },
  { slug: "other-ingredients", ru: "Прочие ингредиенты", ruDesc: "Вторичные продукты переработки и дополнительные объёмистые корма." },
  { slug: "additives", ru: "Добавки и премиксы", ruDesc: "Функциональные добавки и премиксы для безопасности рациона и здоровья." },
];

const products = [
  // cereals-pulse
  ["feed-corn", "Кукуруза фуражная"],
  ["feed-barley", "Ячмень фуражный"],
  ["feed-wheat", "Пшеница фуражная"],
  ["sorghum", "Сорго"],
  ["oats", "Овёс"],
  // oilseeds
  ["soybeans", "Соя"],
  ["rapeseed", "Рапс"],
  ["canola", "Канола"],
  ["sunflower-seeds", "Семена подсолнечника"],
  // plant-protein-meals
  ["soybean-meal", "Соевый шрот"],
  ["soybean-hulls", "Соевая шелуха"],
  ["canola-meal", "Рапсовый шрот"],
  ["sunflower-meal", "Подсолнечный шрот"],
  ["cottonseed-meal", "Хлопковый шрот"],
  // corn-byproducts
  ["corn-ddgs", "Кукурузный DDGS (сухая барда)"],
  ["corn-gluten-meal", "Кукурузный глютен (клейковина)"],
  ["corn-gluten-feed", "Кукурузный экстракционный корм"],
  ["corn-germ-meal", "Кукурузный зародышевый шрот"],
  ["corn-oil", "Кукурузное масло (фуражное)"],
  // other-ingredients
  ["wheat-bran", "Пшеничные отруби"],
  ["sugar-beet-pulp", "Свекловичный жом"],
  ["molasses", "Меласса"],
  ["alfalfa-hay", "Люцерна (сено)"],
  // additives
  ["vitamins", "Витамины"],
  ["minerals", "Минеральные добавки"],
  ["amino-acids", "Аминокислоты"],
  ["enzymes", "Ферментные препараты"],
  ["probiotics", "Пробиотики"],
  ["antioxidants", "Антиоксиданты"],
];

// RU spec-parameter names by the Persian source name (ГОСТ-style vocabulary).
const specRuByFa = {
  "رطوبت": "Влажность",
  "پروتئین خام": "Сырой протеин",
  "نشاسته": "Крахмал",
  "وزن هکتولیتر": "Натурная масса",
  "ناخالصی": "Сорная примесь",
  "آفلاتوکسین B1": "Афлатоксин B1",
  "فومونیزین": "Фумонизин",
  "داکسی‌نیوالنول": "Дезоксиниваленол (ДОН)",
  "چربی خام": "Сырой жир",
  "فیبر خام": "Сырая клетчатка",
  "خاکستر": "Зола",
  "زئارالنون": "Зеараленون",
  "فعالیت اوره‌آز": "Активность уреазы",
  "گوزیپول آزاد": "Свободный госсипол",
  "اسیدهای چرب آزاد": "Свободные жирные кислоты",
  "رطوبت و مواد فرار": "Влага и летучие вещества",
  "ADF": "КДК (ADF)",
  "NDF": "НДК (NDF)",
  "ماده مؤثره و خلوص": "Действующее вещество и чистота",
  "فرم فیزیکی": "Физическая форма",
  "شرایط نگهداری": "Условия хранения",
};

const articles = [
  {
    slug: "choosing-the-right-protein-source",
    ru: {
      title: "Выбор растительного источника протеина: с чего начать",
      excerpt: "Три простых критерия сравнения шротов перед любой закупкой.",
      body: "Когда речь заходит о выборе растительного источника протеина, три простых критерия решают дело: база сравнения, документ на партию и условия хранения.\n\nПротеин всегда сравнивайте на единой базе; значения «на сухое вещество» и «в натуральном виде» не взаимозаменяемы.\n\nДокумент на партию — финальный ориентир качества; сверьте показатели на странице продукта с сертификатом анализа именно этой партии.\n\nЭто демонстрационный текст (DEMO); перед финальной публикацией он проходит редактуру.",
    },
  },
  {
    slug: "reading-a-certificate-of-analysis",
    ru: {
      title: "Как читать сертификат анализа (COA)",
      excerpt: "От показателей и единиц измерения до методов испытаний — простая карта документа.",
      body: "Сертификат анализа — документ о качестве каждой партии. У него четыре основных раздела: идентификация партии, перечень показателей с единицами измерения, метод испытания и результаты.\n\nОтноситесь серьёзно к каждой единице измерения; разница между µg/kg, ppm и процентом меняет весь вывод.\n\nМетод испытания показывает, как получено число; соответствие метода ссылочному стандарту делает сравнение корректным.\n\nЭто демонстрационный текст (DEMO).",
    },
  },
  {
    slug: "storing-grains-and-meals",
    ru: {
      title: "Хранение зерна и шротов: три базовых принципа",
      excerpt: "Влажность, вентиляция и контроль — простой цикл сохранения качества на складе.",
      body: "Качество на складе держится на трёх базах: контроль влажности, правильная вентиляция и периодический мониторинг.\n\nВысокая влажность открывает дорогу плесени и микотоксинам; проверяйте каждую входящую партию до разгрузки.\n\nВентиляция снижает перепады температур и предотвращает отпотевание; периодический мониторинг не даёт проблемам вырасти.\n\nЭто демонстрационный текст (DEMO).",
    },
  },
];

async function main() {
  let cats = 0, prods = 0, specs = 0, arts = 0;

  for (const c of categories) {
    const cat = await db.productCategory.findUnique({ where: { slug: c.slug } });
    if (!cat) continue;
    await db.productCategoryTranslation.upsert({
      where: { categoryId_locale: { categoryId: cat.id, locale: "ru" } },
      update: { name: c.ru, description: c.ruDesc },
      create: { categoryId: cat.id, locale: "ru", name: c.ru, description: c.ruDesc, status: "Draft" },
    });
    cats += 1;
  }

  for (const [slug, name] of products) {
    const p = await db.product.findUnique({ where: { slug } });
    if (!p) continue;
    await db.productTranslation.upsert({
      where: { productId_locale: { productId: p.id, locale: "ru" } },
      update: { name },
      create: { productId: p.id, locale: "ru", name, shortIntro: DEMO_INTRO(name), status: "Draft" },
    });
    prods += 1;
  }

  // RU spec-parameter names on existing rows (value stays null / Unknown — §9.2)
  const allSpecs = await db.productSpecification.findMany({ include: { product: { select: { slug: true } } } });
  for (const s of allSpecs) {
    let ru = specRuByFa[s.paramNameFa];
    if (!ru) continue;
    // corn-oil "ناخالصی" is impurities, not the grain-grade сорная примесь
    if (s.paramNameFa === "ناخالصی" && s.product.slug === "corn-oil") ru = "Примеси";
    if (s.paramNameRu !== ru) {
      await db.productSpecification.update({ where: { id: s.id }, data: { paramNameRu: ru } });
      specs += 1;
    }
  }

  for (const a of articles) {
    const art = await db.article.findUnique({ where: { slug: a.slug } });
    if (!art) continue;
    await db.articleTranslation.upsert({
      where: { articleId_locale: { articleId: art.id, locale: "ru" } },
      update: { title: a.ru.title, excerpt: a.ru.excerpt, body: a.ru.body },
      create: { articleId: art.id, locale: "ru", title: a.ru.title, excerpt: a.ru.excerpt, body: a.ru.body, status: "Draft" },
    });
    arts += 1;
  }

  console.log(`seed-ru done: ${cats} categories, ${prods} products, ${specs} spec rows renamed, ${arts} articles (all Draft)`);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => db.$disconnect());
