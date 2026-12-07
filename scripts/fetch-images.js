// fetch-images.js — search Wikimedia Commons for aesthetic agriculture photos,
// download 1600px versions + record license metadata per image (RK-09 / §1.4.2).
// Only freely-licensed files are kept; metadata written to candidates/_licenses.json
const fs = require("fs");
const path = require("path");

const OUT = path.join(__dirname, "..", "apps", "web", "public", "images", "candidates");
fs.mkdirSync(OUT, { recursive: true });

const QUERIES = [
  { slug: "hero-cattle", q: "dairy cows pasture evening" },
  { slug: "hero-cattle2", q: "beef cattle herd meadow" },
  { slug: "poultry", q: "poultry farm hens" },
  { slug: "cereals", q: "corn field rows" },
  { slug: "oilseeds", q: "soybean field" },
  { slug: "meals", q: "animal feed pellets" },
  { slug: "byproducts", q: "grain silo elevator" },
  { slug: "other", q: "hay bales field" },
  { slug: "additives", q: "grain close up seeds" },
  { slug: "ctaband", q: "cattle feeding trough farm" },
];

const API = "https://commons.wikimedia.org/w/api.php";
const HEADERS = { "User-Agent": "AgriFeedPlatformBuilder/1.0 (asset sourcing for a demo website build)" };

async function search(query) {
  const u = new URL(API);
  u.searchParams.set("action", "query");
  u.searchParams.set("generator", "search");
  u.searchParams.set("gsrsearch", `filetype:bitmap ${query}`);
  u.searchParams.set("gsrnamespace", "6");
  u.searchParams.set("gsrlimit", "8");
  u.searchParams.set("prop", "imageinfo");
  u.searchParams.set("iiprop", "url|size|mime|extmetadata");
  u.searchParams.set("iiurlwidth", "1600");
  u.searchParams.set("format", "json");
  const res = await fetch(u, { headers: HEADERS });
  const json = await res.json();
  const pages = json?.query?.pages ? Object.values(json.query.pages) : [];
  return pages
    .map((p) => {
      const ii = p.imageinfo?.[0];
      if (!ii) return null;
      const meta = ii.extmetadata || {};
      const lic = meta.LicenseShortName?.value || "Unknown";
      return {
        title: p.title,
        pageUrl: ii.descriptionurl,
        thumbUrl: ii.thumburl || ii.url,
        width: ii.width,
        height: ii.height,
        mime: ii.mime,
        license: lic,
        artist: (meta.Artist?.value || "").replace(/<[^>]+>/g, "").trim().slice(0, 120),
      };
    })
    .filter((c) => c && (c.mime === "image/jpeg" || c.mime === "image/png") && c.width >= 1200)
    .filter((c) => /CC0|CC BY|Public domain|PD|Attribution/i.test(c.license));
}

async function download(url, dest) {
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) throw new Error("HTTP " + res.status);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, buf);
  return buf.length;
}

(async () => {
  const licenses = [];
  for (const { slug, q } of QUERIES) {
    let candidates = [];
    try {
      candidates = await search(q);
    } catch (e) {
      console.log(`[${slug}] search failed: ${e.message}`);
      continue;
    }
    let saved = 0;
    for (const c of candidates) {
      if (saved >= 3) break;
      try {
        const file = path.join(OUT, `${slug}-${saved + 1}.jpg`);
        const size = await download(c.thumbUrl, file);
        licenses.push({ slug, file: path.basename(file), bytes: size, ...c });
        saved++;
        console.log(`[${slug}] saved ${saved}: ${c.title} | ${c.license} | ${Math.round(size / 1024)}KB`);
      } catch (e) {
        console.log(`[${slug}] download failed (${c.title}): ${e.message}`);
      }
    }
  }
  fs.writeFileSync(path.join(OUT, "_licenses.json"), JSON.stringify(licenses, null, 2), "utf8");
  console.log(`\ntotal saved: ${licenses.length} files; metadata: _licenses.json`);
})();
