import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import AxeBuilder from "@axe-core/playwright";
import { chromium, expect } from "@playwright/test";
import { writeReviewerPreview } from "../scripts/learning-v2/visual-reviewer.mjs";

test("visual authoring preview operates offline without learner state or private rubrics", async (t) => {
  const reviewer = await writeReviewerPreview();
  const html = await readFile(fileURLToPath(reviewer.url), "utf8");
  assert.doesNotMatch(html, /PEERSWAP_PRIVATE|privateRubrics|Firebase|type="submit"|<script/i);
  assert.match(html, /default-src 'none'/);
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    chromiumSandbox: true,
  });
  t.after(() => browser.close());
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
    offline: true,
  });
  const page = await context.newPage();
  const remote = [];
  page.on("request", (request) => {
    if (/^https?:/i.test(request.url())) remote.push(request.url());
  });
  const start = performance.now();
  // The demo intentionally denies file: navigation. The exact verified bytes render offline.
  await page.goto("data:text/html;base64," + Buffer.from(html).toString("base64"));
  await expect(page.getByRole("heading", { name: "Learning reviewer" })).toBeVisible();
  const readyMs = Math.round(performance.now() - start);
  const choice = page.getByRole("radio", { name: "O‘zbekcha", exact: true });
  await choice.focus();
  await page.keyboard.press("Space");
  await expect(choice).toBeChecked();
  await expect(page.locator("#lesson-cascade .duo > [lang=en]").first()).toBeHidden();
  const demo = page.locator("#lesson-cascade .cascade-demo:visible").first();
  await demo.getByRole("checkbox").check();
  await expect(demo.locator(".specific")).toBeVisible();
  await page.getByRole("radio", { name: "Compare", exact: true }).check();
  await page.getByRole("link", { name: "Course overview" }).click();
  await page.screenshot({ path: join(process.env.QA_RESULTS, "reviewer-visual.png") });
  await page.setViewportSize({ width: 320, height: 640 });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const local = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  assert.deepEqual(
    local.violations.map(({ id }) => id),
    [],
  );
  assert.deepEqual(remote, []);
  await writeFile(
    join(process.env.QA_RESULTS, "reviewer-visual.json"),
    JSON.stringify(
      {
        generationMs: reviewer.generationMs,
        readyMs,
        violations: [],
        remoteRequests: remote.length,
      },
      null,
      2,
    ),
  );
});
