// to-webp.mjs — convert every .jpg/.jpeg under apps/web/public/images to WebP
// (quality 82) with sharp. Originals are KEPT (license register and DB-stored
// paths reference them). Dimensions/aspect are never altered — no resize, no
// crop — and every output is verified against its source before success.
//
//   node agrifeed-platform/scripts/to-webp.mjs [--dry-run] [--force]
//
// Excludes og-default.jpg (owned by another task; must stay as-is).
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const REPO_ROOT = path.resolve(import.meta.dirname, "..");
const IMAGES_DIR = path.join(REPO_ROOT, "apps", "web", "public", "images");
const QUALITY = 82;

// sharp is installed in the web app's node_modules, not at the repo root.
const { createRequire } = await import("node:module");
const webRequire = createRequire(path.join(REPO_ROOT, "apps", "web", "package.json"));
const sharpEntrypoint = webRequire.resolve("sharp");
const sharp = (await import(pathToFileURL(sharpEntrypoint).href)).default;

const args = new Set(process.argv.slice(2));
const DRY_RUN = args.has("--dry-run");
const FORCE = args.has("--force");
const EXCLUDED = new Set(["og-default.jpg", "og-default.jpeg"]);

function* walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (entry.isFile()) yield full;
  }
}

function fmtKB(bytes) {
  return `${Math.round(bytes / 1024)} KB`;
}

const jobs = [];
for (const file of walk(IMAGES_DIR)) {
  const ext = path.extname(file).toLowerCase();
  if (ext !== ".jpg" && ext !== ".jpeg") continue;
  if (EXCLUDED.has(path.basename(file).toLowerCase())) {
    console.log(`skip (excluded): ${path.relative(IMAGES_DIR, file)}`);
    continue;
  }
  jobs.push(file);
}

if (jobs.length === 0) {
  console.log(`no .jpg/.jpeg files under ${IMAGES_DIR} — nothing to do`);
  process.exit(0);
}

let totalSrc = 0;
let totalOut = 0;
let converted = 0;
let skipped = 0;
let verified = 0;
const failures = [];

for (const src of jobs) {
  const out = src.slice(0, src.length - path.extname(src).length) + ".webp";
  const rel = path.relative(IMAGES_DIR, src);

  if (fs.existsSync(out) && !FORCE) {
    const srcStat = fs.statSync(src);
    const outStat = fs.statSync(out);
    if (outStat.mtimeMs >= srcStat.mtimeMs) {
      console.log(`skip (up-to-date): ${rel}`);
      skipped++;
      continue;
    }
  }

  const before = await sharp(src).metadata(); // source dims — the contract
  if (DRY_RUN) {
    console.log(`dry-run: ${rel} → ${path.basename(out)} (${before.width}x${before.height})`);
    totalSrc += fs.statSync(src).size;
    continue;
  }

  try {
    await sharp(src)
      .webp({ quality: QUALITY })
      .toFile(out); // no resize/rotate/crop → pixels keep their geometry

    const after = await sharp(out).metadata();
    const srcAspect = before.width / before.height;
    const outAspect = after.width / after.height;
    const aspectDelta = Math.abs(srcAspect - outAspect) / srcAspect;
    if (after.width !== before.width || after.height !== before.height || aspectDelta > 1e-9) {
      failures.push(`${rel}: dimension mismatch ${before.width}x${before.height} → ${after.width}x${after.height}`);
      fs.rmSync(out, { force: true });
      continue;
    }

    const srcSize = fs.statSync(src).size;
    const outSize = fs.statSync(out).size;
    totalSrc += srcSize;
    totalOut += outSize;
    converted++;
    verified++;
    console.log(
      `converted: ${rel} (${before.width}x${before.height}, ${fmtKB(srcSize)} → ${fmtKB(outSize)}, ` +
      `${Math.max(1, Math.round((1 - outSize / srcSize) * 100))}% smaller)`
    );
  } catch (err) {
    failures.push(`${rel}: ${err.message}`);
  }
}

console.log("");
if (DRY_RUN) {
  console.log(`dry-run: ${jobs.length} jpg(s) would be converted (quality ${QUALITY}); originals kept`);
} else {
  console.log(`converted+verified: ${verified}, already up-to-date: ${skipped}, originals kept: ${jobs.length}`);
  if (totalSrc > 0) {
    console.log(`payload for newly converted files: ${fmtKB(totalSrc)} → ${fmtKB(totalOut)} (${Math.round((1 - totalOut / totalSrc) * 100)}% smaller)`);
  }
}
if (failures.length > 0) {
  console.error(`\nFAILED (${failures.length}):`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
