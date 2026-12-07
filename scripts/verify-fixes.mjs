// Independent end-state verification of the design-fix workflow.
const B = "http://localhost:3000";
const get = async (p) => (await fetch(B + p)).text();
const st = async (p) => (await fetch(B + p)).status;

let fails = 0;
const chk = (name, ok, ev = "") => { console.log((ok ? "PASS" : "FAIL") + " " + name + (ev ? " — " + ev : "")); if (!ok) fails += 1; };

// routes
for (const p of ["/fa/", "/en/", "/ru/", "/fa/products/", "/en/products/", "/ru/products/", "/fa/about/", "/en/about/", "/ru/about/"]) {
  chk("route " + p, (await st(p)) === 200);
}

const fa = await get("/fa/"), en = await get("/en/"), ru = await get("/ru/");

// arrows per locale
chk("fa: مشاهده محصولات ←", fa.includes("مشاهده محصولات ←"));
chk("en: View products →", en.includes("View products →"));
chk("en: no back arrow", !en.includes("View products ←"));
chk("ru: К продукции →", ru.includes("К продукции →"));
chk("ru: no back arrow", !ru.includes("К продукции ←"));

// intro-link glyph + mirror class gone from pages
chk("fa intro glyph ←", /icon-directional/.test(fa) === false || fa.includes("←"));
chk("icon-directional absent in all pages", !fa.includes("icon-directional") && !en.includes("icon-directional") && !ru.includes("icon-directional"));

// dead param gone
chk("no ?cat= anywhere", !/products\/\?cat=/.test(fa + en + ru));

console.log(fails === 0 ? "ALL PASS" : `${fails} FAILURES`);
