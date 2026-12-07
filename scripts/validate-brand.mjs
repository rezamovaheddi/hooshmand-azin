// Brand gate: validate the 5 logo SVGs + gallery completeness. Exit 0 = pass.
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";

// resolve relative to THIS script (workspace cwd ≠ project root)
const dir = path.join(import.meta.dirname, "..", "exports", "brand");
let fail = false;

for (let i = 1; i <= 5; i++) {
  const p = path.join(dir, `concept-${i}.svg`);
  if (!existsSync(p)) { console.log(`FAIL missing ${p}`); fail = true; continue; }
  const t = readFileSync(p, "utf8");
  const ok =
    t.trim().startsWith("<svg") &&
    t.includes("</svg>") &&
    /viewBox="[^"]+"/.test(t) &&
    !/<image\b/.test(t) &&
    !/href="http/.test(t);
  console.log(`${ok ? "PASS" : "FAIL"} ${p}`);
  if (!ok) fail = true;
}

const gPath = path.join(dir, "index.html");
if (!existsSync(gPath)) { console.log(`FAIL missing ${gPath}`); process.exit(1); }
const g = readFileSync(gPath, "utf8");
for (let i = 1; i <= 5; i++) {
  if (!g.includes(`concept-${i}.svg`)) { console.log(`FAIL gallery missing concept-${i}`); fail = true; }
}

console.log(fail ? "GATE FAILED" : "GATE PASS");
process.exit(fail ? 1 : 0);
