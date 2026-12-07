// QC helper: MFA login flow E2E — field presence, wrong PIN, correct PIN.
const BASE = "http://localhost:3000";

await new Promise((r) => setTimeout(r, 6000)); // server warm-up

const results = [];

// 1) login page shows the MFA field now
const loginHtml = await (await fetch(BASE + "/admin/login")).text();
results.push(["login page has MFA field", loginHtml.includes('id="mfaPin"')]);
results.push(["login page has ru-safe one-time-code autocomplete", loginHtml.includes('autocomplete="one-time-code"')]);

// 2) wrong password → 401 wrong_password
let res = await fetch(BASE + "/api/admin/login/", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ password: "wrong-pass", mfaPin: "765545" }),
});
results.push(["wrong password → 401 wrong_password", res.status === 401 && (await res.json()).error === "wrong_password"]);

// 3) right password + wrong PIN → 401 wrong_mfa
res = await fetch(BASE + "/api/admin/login/", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ password: "Ui0g1f6cl_1Oi1ME", mfaPin: "000000" }),
});
results.push(["right password + wrong PIN → 401 wrong_mfa", res.status === 401 && (await res.json()).error === "wrong_mfa"]);

// 4) right password + right PIN → ok + session cookie (HttpOnly)
res = await fetch(BASE + "/api/admin/login/", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ password: "Ui0g1f6cl_1Oi1ME", mfaPin: "765545" }),
});
const setCookie = res.headers.get("set-cookie") ?? "";
results.push(["correct creds → ok:true", res.status === 200 && (await res.json()).ok === true]);
results.push(["session cookie HttpOnly", /HttpOnly/i.test(setCookie) && setCookie.includes("agrifeed_admin")]);

// 5) dashboard reachable with the cookie
const cookie = setCookie.split(";")[0];
const dash = await fetch(BASE + "/admin", { headers: { cookie } });
results.push(["dashboard with session → 200", dash.status === 200]);

let fails = 0;
for (const [name, ok] of results) {
  console.log((ok ? "PASS" : "FAIL") + " " + name);
  if (!ok) fails += 1;
}
console.log(fails === 0 ? "ALL PASS" : `${fails} FAILURES`);
