// Directional-glyph audit for the home intro link + category showcase.
const fa = await (await fetch("http://localhost:3000/fa/")).text();
const en = await (await fetch("http://localhost:3000/en/")).text();
const ru = await (await fetch("http://localhost:3000/ru/")).text();

function glyphOf(html, label) {
  const i = html.indexOf("icon-directional");
  if (i === -1) return console.log(label + ": icon-directional NOT in HTML");
  const seg = html.slice(Math.max(0, i - 400), i + 400);
  const m = seg.match(/<span[^>]*icon-directional[^>]*>([^<]*)<\/span>/);
  console.log(label + ": glyph=[" + (m ? m[1] : "?") + "]");
}
glyphOf(fa, "FA home");
glyphOf(en, "EN home");
glyphOf(ru, "RU home");

console.log("fa home has ?cat links:", /products\/\?cat=/.test(fa));
console.log("en home has ?cat links:", /products\/\?cat=/.test(en));
console.log("ru home has ?cat links:", /products\/\?cat=/.test(ru));

const faP = await (await fetch("http://localhost:3000/fa/products/")).text();
console.log("fa products HTML contains 'cat' param handling:", faP.includes("searchParams") || faP.includes("?cat"));
