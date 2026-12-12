// High-quality captioned walkthrough video for non-technical viewers.
// Usage: BASE_URL=https://aavak-review.vercel.app node scripts/capture-demo-captioned.mjs
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const base = process.env.BASE_URL || "http://127.0.0.1:3100";
mkdirSync("/tmp/aavak-video2", { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1920, height: 1200 },
  deviceScaleFactor: 2,
  recordVideo: { dir: "/tmp/aavak-video2", size: { width: 1920, height: 1200 } },
});
const page = await context.newPage();
const pause = (ms) => page.waitForTimeout(ms);

// Fake cursor so viewers can follow clicks (Playwright video has no cursor).
await page.addInitScript(() => {
  const dot = document.createElement("div");
  dot.id = "demo-cursor";
  dot.style.cssText =
    "position:fixed;width:26px;height:26px;border-radius:50%;background:rgba(230,126,34,.9);border:3px solid #fff;box-shadow:0 2px 10px rgba(0,0,0,.45);z-index:2147483647;pointer-events:none;left:-60px;top:-60px;transform:translate(-50%,-50%)";
  const add = () => document.body && document.body.appendChild(dot);
  if (document.body) add();
  else document.addEventListener("DOMContentLoaded", add);
  document.addEventListener("mousemove", (e) => {
    dot.style.left = e.clientX + "px";
    dot.style.top = e.clientY + "px";
  });
});

async function caption(text, holdMs = 3600) {
  await page.evaluate((t) => {
    let bar = document.getElementById("demo-caption");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "demo-caption";
      bar.style.cssText =
        "position:fixed;left:50%;bottom:44px;transform:translateX(-50%);max-width:82%;background:rgba(8,32,22,.94);color:#fff;font:600 42px/1.3 system-ui,-apple-system,'Segoe UI',sans-serif;padding:22px 40px;border-radius:18px;text-align:center;z-index:2147483646;pointer-events:none;box-shadow:0 8px 32px rgba(0,0,0,.4)";
      document.body.appendChild(bar);
    }
    bar.textContent = t;
  }, text);
  await pause(holdMs);
}
async function moveClick(locator) {
  const box = await locator.boundingBox();
  if (box) {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 24 });
    await pause(450);
  }
  await locator.click();
}
const scrollTo = (y) =>
  page.evaluate((top) => window.scrollTo({ top, behavior: "smooth" }), y);

// 1. Login
await page.goto(base + "/login", { waitUntil: "networkidle" });
await caption("Aavak. A Gujarati app for income certificate work.", 3400);
await caption("The worker logs in.", 1400);
await page.getByLabel("વપરાશકર્તાનું નામ").pressSequentially("reviewer", { delay: 90 });
await page.getByLabel("પાસવર્ડ", { exact: true }).pressSequentially("aavak-demo-2026", { delay: 55 });
await pause(600);
await moveClick(page.getByRole("button", { name: "પ્રવેશ કરો" }));
await page.getByRole("heading", { name: "અરજીઓની સમીક્ષા" }).waitFor();

// 2. Queue
await caption("All pending applications. Urgent ones come first.", 4200);
await scrollTo(420);
await pause(1600);
await scrollTo(0);
await pause(900);

// 3. Open case
await caption("Open a case to see the family's declaration and evidence.", 1600);
await moveClick(page.getByRole("button", { name: "મીના પરમારની અરજી ખોલો" }));
await pause(700);
await caption("Open a case to see the family's declaration and evidence.", 3800);

// 4. AI assist
await caption("Ask the AI for help.", 1300);
await moveClick(page.getByRole("button", { name: "AI સહાય મેળવો" }));
await page.locator(".ai blockquote").waitFor({ timeout: 60000 });
await pause(600);
await caption("It quotes the evidence and shows what is missing.", 4600);
await caption("The AI never decides. It only helps.", 3400);

// 5. Note and advance
await caption("The worker writes a note and moves the case forward.", 1500);
await page.getByLabel("ચકાસણી નોંધ", { exact: true }).pressSequentially(
  "વેતન પત્રક એક મહિનાનું છે. પરિવારની બીજી આવક વિશે પૂછવાનું બાકી છે.",
  { delay: 28 },
);
await pause(700);
await moveClick(page.getByRole("button", { name: "આગળ વધો" }));
await page.locator('[aria-current="step"]').filter({ hasText: "ચકાસણી" }).waitFor();
await caption("Review, verification, then decision. Three clear steps.", 4000);

// 6. Advance to decision and approve
await page.getByLabel("ચકાસણી નોંધ", { exact: true }).fill("");
await page.getByLabel("ચકાસણી નોંધ", { exact: true }).pressSequentially(
  "ક્ષેત્ર ચકાસણીમાં આવકની ખાતરી થઈ.",
  { delay: 28 },
);
await pause(600);
await moveClick(page.getByRole("button", { name: "આગળ વધો" }));
await page.locator('[aria-current="step"]').filter({ hasText: "નિર્ણય" }).waitFor();
await caption("Approve, reject, or return. Always with a reason.", 3800);
await page.getByLabel("નિર્ણયનું કારણ", { exact: true }).fill("");
await page.getByLabel("નિર્ણયનું કારણ", { exact: true }).pressSequentially(
  "પુરાવા અને ચકાસણી મુજબ આવક યોગ્ય છે.",
  { delay: 28 },
);
await pause(700);
await moveClick(page.getByRole("button", { name: "મંજૂર કરો", exact: true }));
await pause(1200);
await caption("Approved by the worker, with the reason recorded.", 3400);

// 7. History
await page.evaluate(() =>
  document.querySelector(".history")?.scrollIntoView({ behavior: "smooth", block: "start" }),
);
await pause(900);
await caption("Every action is saved in the case history.", 4200);

// 8. Language showcase: Gujarati to English
await scrollTo(0);
await pause(800);
await caption("One tap switches the whole app to English.", 1500);
await moveClick(page.getByRole("button", { name: "English" }));
await pause(900);
await caption("One tap switches the whole app to English.", 3400);
await moveClick(page.getByRole("button", { name: "← All applications" }));
await pause(900);
await caption("Every name, village and status switches too.", 4200);
await moveClick(page.getByRole("button", { name: "Open application of Meena Parmar" }));
await pause(900);
await caption("Documents and history switch to English as well.", 4200);
await page.evaluate(() =>
  document.querySelector(".history")?.scrollIntoView({ behavior: "smooth", block: "start" }),
);
await pause(2600);

// 9. English to Gujarati
await scrollTo(0);
await pause(800);
await caption("And one tap switches English back to Gujarati.", 1500);
await moveClick(page.getByRole("button", { name: "ગુજરાતી" }));
await pause(900);
await caption("And one tap switches English back to Gujarati.", 3600);
await moveClick(page.getByRole("button", { name: "← બધી અરજીઓ" }));
await pause(1000);
await caption("Built for the worker. The worker always decides.", 4600);

const video = page.video();
await context.close();
await browser.close();
console.log("video:", await video.path());
