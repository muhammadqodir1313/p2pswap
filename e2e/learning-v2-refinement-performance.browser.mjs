import { test } from "node:test";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium, expect } from "@playwright/test";
import { learningFixture, invokeLearning } from "../test/learning-emulator-fixture.mjs";
import { pilot } from "../functions/lib/learning/v2-pilot.js";

const origin = "http://127.0.0.1:3000";
const view = { width: 1440, height: 900 };

test("measure matched V2 route readiness with five fresh and ten repeated page sets", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  await fixture.db.doc("learning_v2_releases/" + pilot.id).set({
    schemaVersion: 2,
    digest: pilot.digest,
    status: "published",
  });
  const learner = await fixture.learner({ xpV2: true });
  const session = await invokeLearning("getLearningSession", {}, learner);
  const enrollment = await invokeLearning(
    "enrollLearningV2",
    {
      generation: session.result.generation,
    },
    learner,
  );
  expect(enrollment.result.enrolled).toBe(true);
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    chromiumSandbox: true,
  });
  t.after(() => browser.close());
  const rows = [];
  const record = async (page, set, sample, route, checks) => {
    const start = performance.now();
    await page.goto(origin + route, { waitUntil: "domcontentloaded" });
    const seen = await Promise.all(
      checks.map(async ([metric, selector]) => {
        await expect(page.locator(selector).first()).toBeVisible({ timeout: 12000 });
        return { set, sample, metric, ms: Math.round(performance.now() - start) };
      }),
    );
    rows.push(...seen);
  };
  const measure = async (page, set, index) => {
    await record(page, set, index, "/learn/catalog", [
      ["catalog-heading", "#lv2-catalog-title"],
      ["catalog-confirmed-xp", '[data-lv2-balance="0"]'],
    ]);
    await record(page, set, index, "/learn/courses/" + pilot.course.id, [
      ["course-heading", ".lv2 h1"],
    ]);
    await record(page, set, index, "/learn/paths/" + pilot.track.id, [
      ["journey-semantic", ".lv2 h1"],
    ]);
    await record(
      page,
      set,
      index,
      "/learn/courses/" +
        pilot.course.id +
        "/lessons/cascade?release=" +
        pilot.id +
        (process.env.VITE_LEARNING_V2_REFINEMENT === "false" ? "" : "&edition=web-layout-study-r2"),
      [
        ["workspace-shell", ".lv2 h1"],
        ["theory-first-content", ".lv2 h2[tabindex]"],
      ],
    );
  };
  for (let index = 1; index <= 5; index++) {
    const context = await browser.newContext({ viewport: view, reducedMotion: "reduce" });
    try {
      await context.addInitScript(() => localStorage.setItem("i18nextLng", "en"));
      const page = await context.newPage();
      await page.goto(origin + "/login");
      await page.locator("#email").fill(learner.email);
      await page.locator("#password").fill(learner.password);
      await page.locator('form button[type="submit"]').click();
      await expect(page).toHaveURL(/dashboard/);
      await measure(page, "fresh-context", index);
      for (let warm = 1; warm <= 2; warm++)
        await measure(page, "reused-context", 2 * (index - 1) + warm);
    } finally {
      await context.close();
    }
  }
  const body =
    [
      "set,sample,metric,ms",
      ...rows.map(({ set, sample, metric, ms }) => [set, sample, metric, ms].join(",")),
    ].join("\n") + "\n";
  await writeFile(join(process.env.QA_RESULTS, "learning-v2-refinement-performance.csv"), body);
});
