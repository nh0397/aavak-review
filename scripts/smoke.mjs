// End-to-end API smoke test for zero-provisioning demo mode (no DATABASE_URL / GEMINI_API_KEY).
// Usage: npm run build && npm start   (one terminal)
//        node scripts/smoke.mjs       (another terminal)
const base = process.env.BASE_URL || "http://127.0.0.1:3000";
let cookie = "";
let passed = 0;
function check(name, cond) {
  if (!cond) { console.error(`FAIL: ${name}`); process.exit(1); }
  passed++; console.log(`ok ${passed} - ${name}`);
}
async function req(path, opts = {}) {
  const res = await fetch(base + path, {
    ...opts,
    headers: { "Content-Type": "application/json", Origin: base, ...(cookie ? { Cookie: cookie } : {}) },
    redirect: "manual",
  });
  const setCookie = res.headers.get("set-cookie");
  if (setCookie) cookie = setCookie.split(";")[0];
  const text = await res.text();
  let json = null; try { json = JSON.parse(text); } catch {}
  return { res, text, json };
}
check("unauthenticated cases API returns 401", (await req("/api/cases")).res.status === 401);
const loginPage = await req("/login");
check("login page Gujarati-first with English toggle", loginPage.text.includes("અધિકારી પ્રવેશ") && loginPage.text.includes("English") && loginPage.text.includes("ગુજરાતી"));
check("wrong password rejected", (await req("/api/login", { method: "POST", body: JSON.stringify({ username: "reviewer", password: "wrong" }) })).res.status === 401);
check("demo login succeeds", (await req("/api/login", { method: "POST", body: JSON.stringify({ username: "reviewer", password: "aavak-demo-2026" }) })).res.status === 200);
const home = await req("/");
check("dashboard loads Gujarati-first with toggle", home.res.status === 200 && home.text.includes("ગુજરાતી") && home.text.includes("English"));
const list = await req("/api/cases");
check("9 seeded cases", list.json.length === 9);
check("pending sorted before completed", list.json[0].status === "બાકી");
check("all stages represented among pending", [0, 1, 2].every((s) => list.json.some((c) => c.stage === s && c.status === "બાકી")));
check("approve/reject/return outcomes seeded", ["મંજૂર", "નામંજૂર", "પરત મોકલેલ"].every((s) => list.json.some((c) => c.status === s)));
const byId = Object.fromEntries(list.json.map((c) => [c.id, c]));
// AI fallback at each stage (no Gemini key in demo mode)
for (const id of ["AV-001", "AV-004", "AV-005"]) {
  const ai = await req("/api/assist", { method: "POST", body: JSON.stringify({ id, version: byId[id].version }) });
  check(`AI draft for ${id} (stage ${byId[id].stage})`, ai.res.status === 200 && /[\u0A80-\u0AFF]/.test(ai.json.finding) && ai.json.quote.length > 0);
}
async function patch(id, version, action, status) {
  return req("/api/cases", { method: "PATCH", body: JSON.stringify({ id, version, note: "સ્મોક ટેસ્ટ નોંધ", action, status }) });
}
check("stale write rejected 409", (await patch("AV-001", 999, "save")).res.status === 409);
let r = await patch("AV-003", byId["AV-003"].version, "advance");
check("stage 1 advance -> verification", r.json.stage === 1 && r.json.history.length > byId["AV-003"].history.length);
r = await patch("AV-004", byId["AV-004"].version, "advance");
check("stage 2 advance -> decision", r.json.stage === 2);
r = await patch("AV-005", byId["AV-005"].version, "decide", "મંજૂર");
check("approve at decision stage", r.json.status === "મંજૂર");
r = await patch("AV-006", byId["AV-006"].version, "decide", "નામંજૂર");
check("reject at decision stage", r.json.status === "નામંજૂર");
r = await patch("AV-002", byId["AV-002"].version, "decide", "પરત મોકલેલ");
check("return for correction", r.json.status === "પરત મોકલેલ");
check("closed case protected", (await patch("AV-005", r.json.version ?? 99, "save")).res.status === 409);
check("logout succeeds", (await req("/api/login", { method: "DELETE" })).res.status === 200);
console.log(`\nAll ${passed} smoke checks passed.`);
