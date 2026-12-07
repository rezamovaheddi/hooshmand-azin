// export-home-html.mjs — exports the rendered home page (/fa/) as a single
// self-contained HTML file: compiled CSS inlined, fonts and images embedded
// as data URLs, scripts removed (static snapshot, no JS needed).
import fs from "node:fs";
import path from "node:path";

const BASE = "http://localhost:3000";
const OUT = path.join(import.meta.dirname, "..", "exports", "home-fa.html");
fs.mkdirSync(path.dirname(OUT), { recursive: true });

const UA = { headers: { "User-Agent": "AgriFeedExporter/1.0" } };

async function fetchBuf(url) {
  const res = await fetch(new URL(url, BASE), UA);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return Buffer.from(await res.arrayBuffer());
}
const b64 = (buf, mime) => `data:${mime};base64,${buf.toString("base64")}`;
const mimeOf = (url) =>
  url.endsWith(".woff2") ? "font/woff2" :
  url.endsWith(".ttf") ? "font/ttf" :
  url.endsWith(".svg") ? "image/svg+xml" :
  url.endsWith(".webp") ? "image/webp" :
  url.endsWith(".png") ? "image/png" : "image/jpeg";

let html = await (await fetch(`${BASE}/fa/`, UA)).text();

// 1) remove all scripts (static snapshot) + preload/moduleprefetch links
html = html.replace(/<script[\s\S]*?<\/script>/g, "");
html = html.replace(/<link rel="preload"[^>]*>/g, "");
html = html.replace(/<link rel="modulepreload"[^>]*>/g, "");

// 2) inline stylesheets (+ fonts inside them)
const cssLinks = [...html.matchAll(/<link rel="stylesheet"[^>]*href="([^"]+)"/g)].map((m) => m[1]);
for (const href of cssLinks) {
  const css = await (await fetch(new URL(href, BASE), UA)).text();
  // inline font/media references inside the css
  const mediaUrls = [...new Set([...css.matchAll(/url\(["']?(\/_next\/static\/media\/[^"')\s]+)["']?\)/g)].map((m) => m[1]))];
  let inlined = css;
  for (const mu of mediaUrls) {
    const buf = await fetchBuf(mu);
    inlined = inlined.split(mu).join(b64(buf, mimeOf(mu)));
  }
  html = html.replace(
    new RegExp(`<link rel="stylesheet"[^>]*href="${href.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*/?>`),
    `<style>${inlined}</style>`
  );
  console.log(`css inlined: ${href} (${Math.round(css.length / 1024)} KB, ${mediaUrls.length} fonts)`);
}

// 3) embed images as data URLs
const imgSrcs = [...new Set([...html.matchAll(/<img[^>]*?src="([^"]+)"/g)].map((m) => m[1]))];
for (const src of imgSrcs) {
  if (src.startsWith("data:")) continue;
  const buf = await fetchBuf(src);
  html = html.split(`src="${src}"`).join(`src="${b64(buf, mimeOf(src))}"`);
  console.log(`img embedded: ${src} (${Math.round(buf.length / 1024)} KB)`);
}

// 4) keep reveal content visible without JS
html = html.replace(
  "</style>",
  `.reveal{opacity:1!important;transform:none!important}</style>`
);

fs.writeFileSync(OUT, html, "utf8");
console.log(`\nexported: ${OUT}`);
console.log(`size: ${Math.round(fs.statSync(OUT).size / 1024 / 1024 * 10) / 10} MB`);
console.log(`remaining external refs: ${(html.match(/\/_next\//g) || []).length}`);
