// E2E: image-slot coverage — login → upload → save aboutPhoto → verify on the
// live about page → restore default → verify again. Also check og:image wiring.
const BASE = "http://localhost:3000";
let fails = 0;
const chk = (name, ok, ev = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${name}${ev ? " — " + ev : ""}`); if (!ok) fails += 1; };

await new Promise((r) => setTimeout(r, 6000));

// 1) login with MFA creds
const login = await fetch(BASE + "/api/admin/login/", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ password: "Ui0g1f6cl_1Oi1ME", mfaPin: "765545" }),
});
const cookie = (login.headers.get("set-cookie") ?? "").split(";")[0];
chk("login → session cookie", login.status === 200 && cookie.includes("agrifeed_admin"));

// 2) upload an existing webp as a new file (real File so type survives FormData)
const fs = await import("node:fs/promises");
const buf = await fs.readFile("apps/web/public/images/wheat-dusk.webp");
const fd = new FormData();
fd.append("file", new File([buf], "slot-test.webp", { type: "image/webp" }));
const up = await fetch(BASE + "/api/admin/upload/", { method: "POST", headers: { cookie }, body: fd });
const upJson = await up.json();
chk("upload → ok + path", up.status === 200 && upJson.ok && typeof upJson.path === "string", upJson.path ?? "");

// 3) save content with images.aboutPhoto = uploaded path (plus defaults for the rest)
const save = await fetch(BASE + "/api/admin/content/", {
  method: "POST",
  headers: { "Content-Type": "application/json", cookie },
  body: JSON.stringify({
    images: {
      hero: "/images/wheat-dusk.webp",
      productsBanner: "/images/hero-feed-truck.webp",
      categories: {},
      aboutHero: "/images/hero-feed-truck.webp",
      aboutPhoto: upJson.path,
      contactBanner: "/images/cta-aerial.webp",
      ogImage: "/images/og-default.jpg",
    },
  }),
});
chk("save images → ok", save.status === 200 && (await save.json()).ok === true);

// 4) about page serves the NEW photo
const about = await (await fetch(BASE + "/fa/about/")).text();
chk("about uses uploaded aboutPhoto", about.includes(upJson.path));

// 5) og:image wired on layout + product detail
const fa = await (await fetch(BASE + "/fa/")).text();
chk("home og:image present", /property="og:image" content="[^"]+"/.test(fa));
const prod = await (await fetch(BASE + "/ru/products/cereals-pulse/feed-corn/")).text();
chk("product og:image present", /property="og:image" content="[^"]+"/.test(prod));

// 6) restore default aboutPhoto (empty → defaults)
const restore = await fetch(BASE + "/api/admin/content/", {
  method: "POST",
  headers: { "Content-Type": "application/json", cookie },
  body: JSON.stringify({
    images: {
      hero: "/images/wheat-dusk.webp",
      productsBanner: "/images/hero-feed-truck.webp",
      categories: {},
      aboutHero: "/images/hero-feed-truck.webp",
      aboutPhoto: "/images/dairy-bunk.webp",
      contactBanner: "/images/cta-aerial.webp",
      ogImage: "/images/og-default.jpg",
    },
  }),
});
chk("restore default aboutPhoto", restore.status === 200);
const about2 = await (await fetch(BASE + "/fa/about/")).text();
chk("about back to dairy-bunk", about2.includes("/images/dairy-bunk.webp"));

// 7) editor page reachable with session
const editor = await fetch(BASE + "/admin/content/", { headers: { cookie } });
chk("content editor with session → 200", editor.status === 200);
const editorHtml = await editor.text();
chk("editor has new slots", editorHtml.includes("بنر صفحه تماس") && editorHtml.includes("تصویر OG") && editorHtml.includes("هیرو درباره ما"));

console.log(fails === 0 ? "ALL PASS" : `${fails} FAILURES`);
process.exit(fails ? 1 : 0);
