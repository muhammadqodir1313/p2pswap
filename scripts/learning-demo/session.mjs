import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium, expect } from "@playwright/test";
import { learningFixture, invokeLearning } from "../../test/learning-emulator-fixture.mjs";
import { seedVerifiedHistory } from "../../test/learning-xp-fixture.mjs";

const fixture = await learningFixture();
const smoke = process.env.LEARNING_DEMO_MODE === "Smoke";
const v2 = process.env.VITE_LEARNING_V2 === "true";
const root = "http://127.0.0.1:3000";
let browser;
try {
  const learner = await fixture.learner({ profile: { first_name: "Learning Demo" }, xpV2: v2 });
  if (v2) {
    const { pilot } = await import("../../functions/lib/learning/v2-pilot.js");
    await fixture.db.doc("learning_v2_releases/" + pilot.id).create({
      schemaVersion: 2,
      digest: pilot.digest,
      status: "published",
    });
  }
  for (const skill of ["C++", "Python", "HTML & CSS", "UI/UX Dizayn", "SQL", "Raqamli marketing"]) {
    await fixture.learner({
      profile: {
        first_name: "Demo mentor",
        last_name: skill,
        teach: [skill],
        bio: "Synthetic Learning mentor.",
        spokenLanguages: ["English", "O'zbekcha"],
      },
    });
  }
  const session = (await invokeLearning("getLearningSession", {}, learner)).result;
  assert.equal(session?.state, "active");
  const { generation } = session;
  async function seedResult(
    courseReleaseId,
    activityId,
    activityVersionId,
    lessonRevisionId,
    answer,
  ) {
    const enrolled = await invokeLearning(
      "enrollLearningCourse",
      { generation, courseReleaseId },
      learner,
    );
    assert.ok(enrolled.result, "Synthetic enrollment failed.");
    const attempt = await invokeLearning(
      "beginVerifiedLearningAttempt",
      { generation, courseReleaseId, activityId, activityVersionId, lessonRevisionId },
      learner,
    );
    assert.ok(attempt.result?.attemptToken, "Synthetic assessment ticket failed.");
    const result = await invokeLearning(
      "submitVerifiedLearningAttempt",
      { attemptToken: attempt.result.attemptToken, answer },
      learner,
    );
    assert.equal(result.result?.outcome, "passed", "Synthetic verified result failed.");
  }
  const history = fixture.db.doc("learning_releases/cpp-fundamentals-v1");
  const xp = !v2 && process.env.VITE_LEARNING_XP === "true";
  if (xp) {
    await seedVerifiedHistory(fixture, learner, generation, "cpp-fundamentals-v1", {
      "stock-remaining": {},
      "restock-boundary": { attempts: 2 },
    });
  } else {
    await history.update({ status: "published" });
    try {
      await seedResult(
        "cpp-fundamentals-v1",
        "stock-remaining",
        "stock-remaining-v1",
        "stock-count-v1",
        "16",
      );
      await seedResult(
        "cpp-fundamentals-v1",
        "restock-boundary",
        "restock-boundary-v1",
        "stock-warning-v1",
        "at-or-below",
      );
    } finally {
      await history.update({ status: "archived" });
    }
  }
  await seedResult(
    "cpp-fundamentals-v2",
    "cpp-programming-check",
    "cpp-programming-check-v1",
    "cpp-programming-v1",
    (await import("../../functions/lib/learning/expanded/cpp.js")).cppAnswers["cpp-programming"],
  );
  browser = await chromium.launch({
    channel: "chrome",
    headless: smoke && process.env.LEARNING_DEMO_HEADED_SMOKE !== "true",
    chromiumSandbox: true,
  });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    // Reduced motion keeps demo checks stable. LEARNING_DEMO_MOTION=true shows real motion
    // (for example the dashboard entrance) in the visible Demo window only.
    reducedMotion:
      !smoke && process.env.LEARNING_DEMO_MOTION === "true" ? "no-preference" : "reduce",
  });
  const page = await context.newPage();
  await page.goto(root + "/login");
  await page.locator("#email").fill(learner.email);
  await page.locator("#password").fill(learner.password);
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/dashboard/);
  await page.goto(root + (v2 ? "/learn/catalog?legacy=true" : "/learn/catalog"));
  const paths = page.getByRole("region", { name: "O‘rganish yo‘llari" });
  for (const id of ["cpp", "python", "web", "design", "sql", "marketing"]) {
    await expect(
      paths.locator('a[href="/learn/paths/' + id + '-foundations"]').first(),
    ).toBeVisible();
  }
  await page.goto(root + (v2 ? "/learn?legacy=true" : "/learn"));
  await expect(page.getByText("Davom etayotgan yo‘llar", { exact: true })).toBeVisible();
  await expect(page.getByText("Yakunlangan yo‘llar", { exact: true })).toBeVisible();
  console.log("Authenticated Learning catalog, active progress, and completed history verified.");
  if (xp) {
    await expect(
      page.locator('[data-xp-placement="learning"] [data-xp-balance="35"]'),
    ).toBeVisible();
    await page.goto(root + "/profile");
    await expect(
      page.locator('[data-xp-placement="profile"] [data-xp-balance="35"]'),
    ).toBeVisible();
    console.log("Authenticated owner Learning XP and Profile summary verified.");
  }
  if (process.env.VITE_LEARNING_WORKSPACE === "true") {
    await page.goto(
      root + "/learn/courses/cpp-fundamentals/lessons/cpp-output?release=cpp-fundamentals-v2",
    );
    await expect(page.locator(".immersive-workspace")).toBeVisible();
    await expect(page.locator(".immersive-reading h2").first()).toBeVisible();
    if (xp)
      await expect(
        page.locator('[data-xp-placement="workspace"] [data-xp-balance="35"]'),
      ).toBeVisible();
    console.log("Authenticated immersive lesson and pinned theory verified.");
  }
  if (v2 || !smoke) await page.goto(root + "/learn/catalog");
  if (v2) {
    await expect(page.locator("#lv2-catalog-title")).toBeVisible();
    await expect(page.locator('[data-lv2-balance="0"]')).toBeVisible();
    console.log("Authenticated Learning V2 pilot catalog verified.");
  }
  if (!smoke && !page.isClosed()) {
    const stopFile = process.env.LEARNING_DEMO_STOP_FILE;
    const stop = Promise.withResolvers();
    const timer = stopFile
      ? setInterval(() => {
          if (existsSync(stopFile)) stop.resolve();
        }, 250)
      : undefined;
    try {
      const closed = Promise.race([
        new Promise((resolve) => page.once("close", resolve)),
        new Promise((resolve) => browser.once("disconnected", resolve)),
        stop.promise,
      ]);
      if (stopFile) {
        const evidence = process.env.LEARNING_DEMO_EVIDENCE;
        await writeFile(
          join(evidence, "demo-ready.json"),
          JSON.stringify({
            route: new URL(page.url()).pathname,
            browser: "Google Chrome",
            headed: true,
          }) + "\n",
        );
      }
      await closed;
    } finally {
      clearInterval(timer);
    }
  }
} finally {
  await browser?.close().catch(() => undefined);
  await fixture.close();
}
