// Brand-name verification across the three locales after the rebrand build.
const checks = [
  ["/fa/", "هوشمند آذین"],
  ["/en/", "Hooshmand Azin"],
  ["/ru/", "Хушманд Азин"],
  ["/fa/about/", "هوشمند آذین"],
  ["/en/contact/", "Hooshmand Azin"],
];
let fails = 0;
for (const [p, brand] of checks) {
  const res = await fetch("http://localhost:3000" + p);
  const t = await res.text();
  const ok = res.status === 200 && t.includes(brand);
  console.log(`${ok ? "PASS" : "FAIL"} ${p} → ${brand} [${res.status}]`);
  if (!ok) fails += 1;
}
console.log(fails === 0 ? "BRAND OK" : `${fails} FAILURES`);
