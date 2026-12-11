// Captures README screenshots and a walkthrough video from a running demo server.
// Usage: PORT=3100 npm start   (one terminal)
//        node scripts/capture-demo.mjs   (another terminal)
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const base = process.env.BASE_URL || "http://127.0.0.1:3100";
mkdirSync("docs/screenshots", { recursive: true });
mkdirSync("/tmp/aavak-video", { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  recordVideo: { dir: "/tmp/aavak-video", size: { width: 1440, height: 900 } },
});
const page = await context.newPage();
const pause = (ms) => page.waitForTimeout(ms);

await page.goto(base + "/login");
await pause(900);
await page.screenshot({ path: "docs/screenshots/01-login.png" });
await page.getByLabel("વપરાશકર્તાનું નામ").fill("reviewer");
await page.getByLabel("પાસવર્ડ", { exact: true }).fill("aavak-demo-2026");
await pause(500);
await page.getByRole("button", { name: "પ્રવેશ કરો" }).click();
await page.getByRole("heading", { name: "અરજીઓની સમીક્ષા" }).waitFor();
await pause(1100);
await page.screenshot({ path: "docs/screenshots/02-queue-gujarati.png" });

// Open the oldest pending case, request AI help
await page.getByRole("button", { name: "મીના પરમારની અરજી ખોલો" }).click();
await pause(1000);
await page.screenshot({ path: "docs/screenshots/03-case-detail.png" });
await page.getByRole("button", { name: "AI સહાય મેળવો" }).click();
await page.locator(".ai blockquote").waitFor();
await pause(1600);
await page.screenshot({ path: "docs/screenshots/04-ai-assist.png" });

// Officer writes the note and advances the stage
await page.getByLabel("ચકાસણી નોંધ", { exact: true })
  .fill("પરિવારની બીજી આવક અંગે અરજદારને પૂછવાનું બાકી છે. વેતન પત્રક એક મહિનાનું છે.");
await pause(700);
await page.getByRole("button", { name: "આગળ વધો" }).click();
await page.locator('[aria-current="step"]').filter({ hasText: "ચકાસણી" }).waitFor();
await pause(1100);
await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }));
await pause(1200);
await page.screenshot({ path: "docs/screenshots/05-history.png" });

// English toggle for reviewers
await page.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
await pause(600);
await page.getByRole("button", { name: "English" }).click();
await pause(900);
await page.getByRole("button", { name: "← All applications" }).click();
await pause(1100);
await page.screenshot({ path: "docs/screenshots/06-queue-english.png" });
await page.getByRole("button", { name: "ગુજરાતી" }).click();
await pause(700);

const video = page.video();
await context.close();
await browser.close();
console.log("video:", await video.path());
console.log("screenshots done");
