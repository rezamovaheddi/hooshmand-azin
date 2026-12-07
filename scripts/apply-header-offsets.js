// apply-header-offsets.js — add fixed-header top padding to light pages (D-016 overlay header)
const fs = require("fs");
const base = "C:/Users/ups/Desktop/WEB/agrifeed-platform/apps/web/src/app/(site)/[locale]";
const edits = [
  { file: `${base}/products/page.tsx`, from: 'px-4 pt-12"', to: 'px-4 pt-28"' },
  { file: `${base}/insights/page.tsx`, from: 'px-4 pt-12"', to: 'px-4 pt-28"' },
  { file: `${base}/about/page.tsx`, from: 'px-4 pt-12"', to: 'px-4 pt-28"' },
  { file: `${base}/contact/page.tsx`, from: 'px-4 pt-12"', to: 'px-4 pt-28"' },
  { file: `${base}/[slug]/page.tsx`, from: 'px-4 py-16"', to: 'px-4 pb-16 pt-28"' },
  { file: `${base}/not-found.tsx`, from: 'px-4 py-20"', to: 'px-4 pb-20 pt-32"' },
];
for (const { file, from, to } of edits) {
  let content = fs.readFileSync(file, "utf8");
  if (!content.includes(from)) {
    console.log("SKIP (pattern not found):", file);
    continue;
  }
  content = content.replace(from, to);
  fs.writeFileSync(file, content, "utf8");
  console.log("OK:", file);
}
