// fetch-images-round2.js — refined Commons search for better hero/category photos
const fs = require("fs");
const path = require("path");

const OUT = path.join(__dirname, "..", "apps", "web", "public", "images", "candidates");
const QUERIES = [
  { slug: "hero2", q: "cattle pasture sunset silhouette" },
  { slug: "dairy", q: "dairy cows holstein barn" },
  { slug: "cereals2", q: "green maize field young" },
  { slug: "oilseeds2", q: "green soybean field summer" },
  { slug: "poultry2", q: "chickens free range grass" },
  { slug: "feed-mill", q: "feed mill factory" },
  { slug: "grain-hands", q: "wheat grains hands harvest" },
];
const API = "https://commons.wikimedia.org/w/api.php";
const HEADERS = { "User-Agent": "AgriFeedPlatformBuilder/1.0 (asset sourcing demo build)" };

async function search(q) {
  const u = new URL(API);
  u.searchParams.set("action", "query");
  u.searchParams.set("generator", "search");
  u.searchParams.set("gsrsearch", `filetype:bitmap ${q}`);
  u.searchParams.set("gsrnamespace", "6");
  u.searchParams.set("gsrlimit", "8");
  u.searchParams.set("prop", "imageinfo");
  u.searchParams.set("iiprop", "url|size|mime|extmetadata");
  u.searchParams.set("iiurlwidth", "1600");
  u.searchParams.set("format", "json");
  const r = await fetch(u, { headers: HEADERS });
  const j = await r.json();
  const pages = j?.query?.pages ? Object.values(j.query.pages) : [];
  return pages
    .map((p) => {
      const ii = p.imageinfo?.[0];
      if (!ii) return null;
      const meta = ii.extmetadata || {};
      return {
        title: p.title,
        pageUrl: ii.descriptionurl,
        thumbUrl: ii.thumburl || ii.url,
        mime: ii.mime,
        width: ii.width,
        license: meta.LicenseShortName?.value || "Unknown",
        artist: (meta.Artist?.value || "").replace(/<[^>]+>/g, "").trim().slice(0, 120),
      };
    })
    .filter((c) => c && c.mime === "image/jpeg" && c.width >= 1200 && /CC0|CC BY|Public domain|PD|Attribution/i.test(c.license));
}

(async () => {
  const lic = JSON.parse(fs.readFileSync(path.join(OUT, "_licenses.json"), "utf8"));
  for (const { slug, q } of QUERIES) {
    let saved = 0;
    try {
      for (const c of await search(q)) {
        if (saved >= 3) break;
        const file = path.join(OUT, `${slug}-${saved + 1}.jpg`);
        const buf = Buffer.from(await (await fetch(c.thumbUrl, { headers: HEADERS })).arrayBuffer());
        fs.writeFileSync(file, buf);
        lic.push({ slug, file: path.basename(file), bytes: buf.length, ...c });
        saved++;
        console.log(`[${slug}] saved: ${c.title} | ${c.license}`);
      }
    } catch (e) {
      console.log(`[${slug}] failed: ${e.message}`);
    }
  }
  fs.writeFileSync(path.join(OUT, "_licenses.json"), JSON.stringify(lic, null, 2), "utf8");
  console.log("round 2 done");
})();
