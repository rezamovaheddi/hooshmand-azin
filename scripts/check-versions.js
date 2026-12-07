// check-versions.js — resolve latest stable versions for the pinned stack
const { execSync } = require("child_process");
const q = (spec) => {
  try {
    const out = execSync(`npm view ${spec} version --json`, { encoding: "utf8" });
    const parsed = JSON.parse(out);
    return Array.isArray(parsed) ? parsed[parsed.length - 1] : parsed;
  } catch (e) {
    return "ERR";
  }
};
const result = {
  next15: q("next@15"),
  prisma6: q("prisma@6"),
  prismaClient6: q("@prisma/client@6"),
  typescript5: q("typescript@5"),
  next16: q("next@16"),
  react: q("react@19"),
  tailwind: q("tailwindcss@4"),
  postcss: q("@tailwindcss/postcss@4"),
};
console.log(JSON.stringify(result, null, 2));
