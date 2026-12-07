// QC helper: fetch pages and report title/canonical/OG tags (findstr is unreliable on CMD).
const pages = [
  ["products", "http://localhost:3000/fa/products/"],
  ["about", "http://localhost:3000/fa/about/"],
  ["contact", "http://localhost:3000/fa/contact/"],
  ["insights", "http://localhost:3000/fa/insights/"],
  ["privacy", "http://localhost:3000/fa/privacy/"],
  ["en-products", "http://localhost:3000/en/products/"],
  ["home-fa", "http://localhost:3000/fa/"],
];

for (const [name, url] of pages) {
  const res = await fetch(url);
  const html = await res.text();
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "(none)";
  const canonical = html.match(/<link[^>]*rel="canonical"[^>]*>/)?.[0] ?? "(no canonical)";
  const ogTitle = html.match(/<meta[^>]*property="og:title"[^>]*>/)?.[0] ?? "(no og:title)";
  const robots = html.match(/<meta[^>]*name="robots"[^>]*>/)?.[0] ?? "(no robots meta)";
  console.log(`--- ${name} [${res.status}]`);
  console.log(`  title: ${title}`);
  console.log(`  ${canonical}`);
  console.log(`  ${ogTitle}`);
  console.log(`  ${robots}`);
}
