import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import { chromium, expect } from "@playwright/test";
import { pilot } from "../functions/lib/learning/v2-pilot.js";
import { invokeLearning, learningFixture } from "../test/learning-emulator-fixture.mjs";

const root = "http://127.0.0.1:3000";

test("V2 uses WebGL for the real learner graph and retains outline navigation", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  await fixture.db.doc("learning_v2_releases/" + pilot.id).set({
    schemaVersion: 2,
    digest: pilot.digest,
    status: "published",
  });
  const owner = await fixture.learner({ xpV2: true });
  const { result } = await invokeLearning("getLearningSession", {}, owner);
  assert.ok(
    (
      await invokeLearning(
        "enrollLearningV2",
        {
          generation: result.generation,
        },
        owner,
      )
    ).result?.enrolled,
  );
  const browser = await chromium.launch({
    channel: "chrome",
    headless: false,
    chromiumSandbox: true,
  });
  t.after(() => browser.close());
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await context.addInitScript(() => localStorage.setItem("i18nextLng", "en"));
  const page = await context.newPage();
  await page.goto(root + "/login");
  await page.locator("#email").fill(owner.email);
  await page.locator("#password").fill(owner.password);
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/dashboard/);
  const map = page.locator(".lv2-map");
  const nodes = map.locator(".lv2-map-step");
  const canvas = page.locator(".lv2-journey-scene");
  const ready = () => expect(map).toHaveAttribute("data-renderer", "webgl", { timeout: 20000 });
  const start = performance.now();
  await page.goto(root + "/learn/paths/" + pilot.track.id);
  await expect(nodes.first()).toBeVisible();
  const semanticMs = Math.round(performance.now() - start);
  await ready();
  await expect(map.locator("[data-journey-visual][data-webgl]").first()).toBeVisible();
  const firstFrameMs = Math.round(performance.now() - start);
  await expect(map).toContainText("Locked · Requires");
  const total = await nodes.count();
  assert.ok(total >= 7);
  await page.screenshot({ path: join(process.env.QA_RESULTS, "journey-v2-3d.png") });
  const frames = Number(await canvas.getAttribute("data-frames"));
  const stats = await canvas.evaluate((element) => ({
    frames: element.dataset.frames,
    drawCalls: element.dataset.drawCalls,
    activeSlots: element.dataset.activeSlots,
  }));
  await delay(600);
  const idleFrames = Number(await canvas.getAttribute("data-frames")) - frames;
  assert.ok(Number.isInteger(idleFrames) && idleFrames >= 0 && idleFrames <= 3);
  await page.getByRole("button", { name: "Outline view" }).click();
  await expect(map).toHaveAttribute("data-renderer", "css");
  await expect(canvas).toHaveCount(0);
  await expect(nodes).toHaveCount(total);
  await nodes.first().focus();
  await expect(nodes.first()).toBeFocused();
  await expect(page.getByRole("link", { name: "Open lesson" })).toBeVisible();
  await page.screenshot({ path: join(process.env.QA_RESULTS, "journey-v2-outline.png") });
  await page.getByRole("button", { name: "Outline view" }).click();
  await ready();
  const warmSamples = [];
  for (let sample = 1; sample <= 5; sample++) {
    const routeStart = performance.now();
    await page.reload();
    await expect(nodes.first()).toBeVisible();
    const semantic = Math.round(performance.now() - routeStart);
    await ready();
    await expect(map.locator("[data-journey-visual][data-webgl]").first()).toBeVisible();
    warmSamples.push({
      sample,
      semanticMs: semantic,
      firstFrameMs: Math.round(performance.now() - routeStart),
    });
  }
  await canvas.dispatchEvent("webglcontextlost");
  await expect(map).toHaveAttribute("data-renderer-reason", "context-lost");
  await expect(nodes).toHaveCount(total);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(canvas).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 740 });
  await expect(nodes.first()).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() => innerWidth === 390 && document.documentElement.scrollWidth <= innerWidth),
    )
    .toBe(true);
  await writeFile(
    join(process.env.QA_RESULTS, "journey-v2-webgl.json"),
    JSON.stringify(
      {
        semanticMs,
        firstFrameMs,
        nodeCount: total,
        idleFrames,
        warmSamples,
        ...stats,
      },
      null,
      2,
    ),
  );
});
