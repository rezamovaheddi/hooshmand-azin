// QC helper: trilingual route matrix + RU content checks (per project pattern:
// findstr is unreliable in compound CMD chains — verify with a Node script).
const BASE = "http://localhost:3000";

// 1) route matrix — all three locales
const routes = [
  ["/fa/", 200], ["/en/", 200], ["/ru/", 200],
  ["/fa/products/", 200], ["/en/products/", 200], ["/ru/products/", 200],
  ["/fa/products/cereals-pulse/feed-corn/", 200], ["/en/products/cereals-pulse/feed-corn/", 200], ["/ru/products/cereals-pulse/feed-corn/", 200],
  ["/fa/insights/", 200], ["/en/insights/", 200], ["/ru/insights/", 200],
  ["/fa/insights/choosing-the-right-protein-source/", 200], ["/en/insights/choosing-the-right-protein-source/", 200], ["/ru/insights/choosing-the-right-protein-source/", 200],
  ["/fa/about/", 200], ["/en/about/", 200], ["/ru/about/", 200],
  ["/fa/contact/", 200], ["/en/contact/", 200], ["/ru/contact/", 200],
  ["/fa/privacy/", 200], ["/ru/privacy/", 200],
  ["/ru/nonexistent/", 404],
];

let fails = 0;
for (const [path, expect] of routes) {
  const res = await fetch(BASE + path);
  const ok = res.status === expect;
  if (!ok) { fails += 1; console.log(`FAIL [${res.status} != ${expect}] ${path}`); }
}
console.log(`routes: ${routes.length - fails}/${routes.length} pass`);

// 2) RU page content checks
const ruHome = await (await fetch(BASE + "/ru/")).text();
const checks = [
  ["lang=ru", ruHome.includes('lang="ru"')],
  ["dir=ltr", ruHome.includes('dir="ltr"')],
  ["hero RU title", ruHome.includes("Кормовые ингредиенты, зерновые и масличные культуры")],
  ["nav RU (Продукция)", ruHome.includes("Продукция")],
  ["switcher RU link", ruHome.includes('href="/ru/"') && ruHome.includes(">RU<")],
  ["category RU name (Шроты)", ruHome.includes("Шроты и растительные белки")],
  ["intro RU (торговая компания)", ruHome.includes("торговая компания")],
  ["canonical /ru/", ruHome.includes('href="/ru/"') && ruHome.includes('rel="canonical"')],
  ["hreflang ru", ruHome.includes('hreflang="ru"')],
  ["og:title RU", ruHome.includes('property="og:title" content="Продукция"')],
  ["FA|EN|RU all three", ruHome.includes(">FA<") && ruHome.includes(">EN<") && ruHome.includes(">RU<")],
];

const ruProduct = await (await fetch(BASE + "/ru/products/cereals-pulse/feed-corn/")).text();
checks.push(["product RU name (Кукуруза фуражная)", ruProduct.includes("Кукуруза фуражная")]);
checks.push(["spec chip RU (Сырой протеин)", ruProduct.includes("Сырой протеин")]);
checks.push(["spec RU (Натурная масса)", ruProduct.includes("Натурная масса")]);
checks.push(["spec RU (Сорная примесь)", ruProduct.includes("Сорная примесь")]);
checks.push(["on-request RU", ruProduct.includes("Предоставляется по запросу")]);

const ruInsights = await (await fetch(BASE + "/ru/insights/")).text();
checks.push(["article RU listed", ruInsights.includes("Выбор растительного источника протеина")]);

const ruArticle = await (await fetch(BASE + "/ru/insights/choosing-the-right-protein-source/")).text();
checks.push(["article RU body (шротов)", ruArticle.includes("шротов")]);
checks.push(["article date RU format (DD.MM.YYYY)", /\d{2}\.\d{2}\.\d{4}/.test(ruArticle)]);

const ruAbout = await (await fetch(BASE + "/ru/about/")).text();
checks.push(["about RU (Наши приоритеты)", ruAbout.includes("Наши приоритеты")]);
checks.push(["about RU alt (Голштинские)", ruAbout.includes("Голштинские")]);

const ruContact = await (await fetch(BASE + "/ru/contact/")).text();
checks.push(["contact RU (Часы работы)", ruContact.includes("Часы работы")]);

const ruPrivacy = await (await fetch(BASE + "/ru/privacy/")).text();
checks.push(["privacy RU title", ruPrivacy.includes("Политика конфиденциальности")]);

// 3) regression — fa/en still intact
const faHome = await (await fetch(BASE + "/fa/")).text();
const enHome = await (await fetch(BASE + "/en/")).text();
checks.push(["fa intact (نهاده‌های دامی)", faHome.includes("نهاده‌های دامی")]);
checks.push(["en intact (Feed ingredients)", enHome.includes("Feed ingredients")]);
checks.push(["fa dir rtl", faHome.includes('dir="rtl"')]);

for (const [name, ok] of checks) {
  if (!ok) { fails += 1; console.log(`FAIL ${name}`); }
}
console.log(`content: ${checks.filter(([, ok]) => ok).length}/${checks.length} pass`);
console.log(fails === 0 ? "ALL PASS" : `${fails} FAILURES`);
