import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { expect as baseExpect } from "@playwright/test";
import { demoConfig } from "../scripts/demo-config.mjs";
import { credentials, demoBrowser } from "../scripts/demo-tools.mjs";
import { demoName } from "../scripts/demo-fixtures.mjs";
const expect = baseExpect.configure({ timeout: 20000 }),
  config = demoConfig();
test("UI-1 full profile names and edit anchors remain readable at all five widths", async () => {
  const session = await demoBrowser(config),
    p = session.page,
    state = await credentials(config),
    rows = [];
  try {
    await p.addInitScript(() => {
      window.__ui1cls = 0;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) if (!e.hadRecentInput) window.__ui1cls += e.value;
      }).observe({ type: "layout-shift", buffered: true });
    });
    await p.locator("#email").fill(state.users[0].email);
    await p.locator("#password").fill(state.users[0].password);
    await p.locator("#password").press("Enter");
    await expect(p).toHaveURL(/dashboard/);
    for (const width of [360, 390, 768, 1024, 1440]) {
      await p.setViewportSize({ width, height: width < 600 ? 844 : 900 });
      await p.goto(config.base + "/profile");
      await expect(p.locator("#first")).toHaveValue(state.users[0].first);
      await expect(p.locator("h1")).toHaveText(demoName(state.users[0]));
      const fragments = await p.locator("h1").evaluate((e, person) => {
        const r = document.createRange();
        r.setStart(e.firstChild, person.first.length + 1);
        r.setEnd(e.firstChild, e.textContent.length);
        return r.getClientRects().length;
      }, state.users[0]);
      assert.equal(fragments, 1, "given name fits as a complete word at " + width);
      await p.getByRole("button", { name: "Profilni tahrirlash", exact: true }).click();
      const heading = await p.locator("#profile-details h2").boundingBox(),
        header = await p.locator(".peer-app-header").boundingBox();
      assert.ok(
        heading.y >= header.y + header.height,
        "edit heading stays below sticky navigation at " + width,
      );
      await p.evaluate(() => scrollTo(0, 0));
      await p.waitForTimeout(300);
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await p.screenshot({
        path: `e2e/artifacts/ui1/after/${width}/profile.png`,
        fullPage: true,
        caret: "initial",
      });
      rows.push({
        width,
        name: "profile",
        overflow: false,
        cls: await p.evaluate(() => window.__ui1cls),
      });
    }
    const file = "e2e/artifacts/ui1/after.json",
      report = JSON.parse(await readFile(file, "utf8"));
    report.results = report.results.map((r) =>
      r.name === "profile" ? rows.find((n) => n.width === r.width) : r,
    );
    await writeFile(file, JSON.stringify(report, null, 2));
    await writeFile("e2e/artifacts/ui1/profile-layout.json", JSON.stringify(rows, null, 2));
    assert.deepEqual(session.external, []);
    assert.deepEqual(session.attempts, []);
  } finally {
    await session.browser.close();
  }
});
