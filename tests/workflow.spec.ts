import { test, expect } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";
import postgres from "postgres";

test("Officer can review, save, advance and decide; stale writes are rejected", async ({
  page,
  request,
}) => {
  const demoMode = !process.env.DATABASE_URL;
  const credentials = existsSync(".demo-credentials.json")
    ? JSON.parse(readFileSync(".demo-credentials.json", "utf8"))
    : { username: "reviewer", password: "aavak-demo-2026" };
  const sql = demoMode ? null : postgres(process.env.DATABASE_URL!, { ssl: "require", prepare: false });
  let original: Record<string, unknown> | undefined;
  try {
    expect(
      (await request.get("http://127.0.0.1:3028/api/cases")).status(),
    ).toBe(401);
    await page.goto("http://127.0.0.1:3028");
    await expect(
      page.getByRole("heading", { name: "અધિકારી પ્રવેશ" }),
    ).toBeVisible();
    await page.getByLabel("વપરાશકર્તાનું નામ").fill(credentials.username);
    await page
      .getByLabel("પાસવર્ડ", { exact: true })
      .fill(credentials.password);
    await page.getByRole("button", { name: "પ્રવેશ કરો" }).click();
    await expect(
      page.getByRole("heading", { name: "અરજીઓની સમીક્ષા" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "મીના પરમારની અરજી ખોલો" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "English" }).click();
    await expect(page.getByRole("heading", { name: "Review applications" })).toBeVisible();
    await page.getByRole("button", { name: "ગુજરાતી" }).click();
    await expect(page.getByRole("heading", { name: "અરજીઓની સમીક્ષા" })).toBeVisible();
    if (sql) [original] = await sql`select * from aavak_cases where id='AV-001'`;
    await page.getByRole("button", { name: "મીના પરમારની અરજી ખોલો" }).click();
    await page
      .getByLabel("ચકાસણી નોંધ", { exact: true })
      .fill("પરિવારની બીજી આવક અંગે પૂછવાનું બાકી છે.");
    await page.getByRole("button", { name: "નોંધ સાચવો" }).click();
    await expect(page.getByRole("status")).toHaveText("ફેરફાર સાચવ્યો.");
    await page.reload();
    await page.getByRole("button", { name: "મીના પરમારની અરજી ખોલો" }).click();
    await expect(page.getByLabel("ચકાસણી નોંધ", { exact: true })).toHaveValue(
      "પરિવારની બીજી આવક અંગે પૂછવાનું બાકી છે.",
    );
    const stale = await page.request.patch("http://127.0.0.1:3028/api/cases", {
      headers: { origin: "http://127.0.0.1:3028" },
      data: { id: "AV-001", version: 0, note: "stale", action: "save" },
    });
    expect(stale.status()).toBe(409);
    await page.getByRole("button", { name: "આગળ વધો" }).click();
    await expect(page.locator('[aria-current="step"]')).toContainText("ચકાસણી");
    await page.getByRole("button", { name: "આગળ વધો" }).click();
    await expect(page.locator('[aria-current="step"]')).toContainText("નિર્ણય");
    await page.getByRole("button", { name: "પરત મોકલો" }).click();
    await expect(page.getByRole("button", { name: "પરત મોકલો" })).toHaveCount(
      0,
    );
    await expect(page.locator(".history")).toContainText("પરત મોકલેલ");
    await page.screenshot({ path: "/tmp/aavak-desktop.png", fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: "/tmp/aavak-mobile.png", fullPage: true });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    for (const status of ["મંજૂર", "નામંજૂર"]) {
      if (sql) await sql`update aavak_cases set payload=${sql.json(original!.payload as never)},version=${original!.version as number} where id='AV-001'`;
      const headers = { origin: "http://127.0.0.1:3028" };
      const items = await (
        await page.request.get("http://127.0.0.1:3028/api/cases")
      ).json();
      let item = items.find((entry: { id: string }) => entry.id === (demoMode ? (status === "મંજૂર" ? "AV-005" : "AV-006") : "AV-001"));
      const early = await page.request.patch(
        "http://127.0.0.1:3028/api/cases",
        {
          headers,
          data: {
            id: item.id,
            version: item.version,
            note: "તપાસ",
            action: "decide",
            status,
          },
        },
      );
      if (!demoMode) expect(early.status()).toBe(409);
      for (const action of demoMode ? ["decide"] : ["advance", "advance", "decide"]) {
        const response = await page.request.patch(
          "http://127.0.0.1:3028/api/cases",
          {
            headers,
            data: {
              id: item.id,
              version: item.version,
              note: "પુરાવાની સમીક્ષા પૂર્ણ.",
              action,
              status,
            },
          },
        );
        expect(response.status()).toBe(200);
        item = await response.json();
      }
      expect(item.status).toBe(status);
      const closed = await page.request.patch(
        "http://127.0.0.1:3028/api/cases",
        {
          headers,
          data: {
            id: item.id,
            version: item.version,
            note: "ફેરફાર",
            action: "save",
          },
        },
      );
      expect(closed.status()).toBe(409);
    }
    await page.getByRole("button", { name: "બહાર નીકળો" }).click();
    await expect(
      page.getByRole("heading", { name: "અધિકારી પ્રવેશ" }),
    ).toBeVisible();
  } finally {
    if (original && sql)
      await sql`update aavak_cases set payload=${sql.json(original.payload as never)},version=${original.version as number} where id='AV-001'`;
    if (sql) await sql.end();
  }
});
