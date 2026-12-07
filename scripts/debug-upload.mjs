// Debug: upload response details.
const fs = await import("node:fs/promises");
const login = await fetch("http://localhost:3000/api/admin/login/", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ password: "Ui0g1f6cl_1Oi1ME", mfaPin: "765545" }),
});
const cookie = (login.headers.get("set-cookie") ?? "").split(";")[0];
const buf = await fs.readFile("apps/web/public/images/wheat-dusk.webp");
const fd = new FormData();
fd.append("file", new Blob([buf]), "debug-slot.webp", { type: "image/webp" });
const up = await fetch("http://localhost:3000/api/admin/upload/", { method: "POST", headers: { cookie }, body: fd });
console.log("status:", up.status);
console.log("body:", await up.text());
