// Course Lab, lesson bites, hint ladder and gem spending on the local Learning emulator stack.
// Flags: VITE_LEARNING_V2, VITE_LEARNING_XP, VITE_LEARNING_COURSE_LAB,
// VITE_LEARNING_LESSON_MECHANICS and VITE_LEARNING_GEMS (see scripts/learning-demo/profiles.mjs).
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { chromium, expect } from "@playwright/test";
import { learningFixture } from "../test/learning-emulator-fixture.mjs";
import { pilot } from "../functions/lib/learning/v2-pilot.js";

const origin = "http://127.0.0.1:3000";
const functionsBase = "http://127.0.0.1:5187/demo-peerswap-chat-ui/us-central1/";
const lesson =
  origin +
  "/learn/courses/web-layout-v2-pilot/lessons/cascade?release=web-layout-v2-pilot-r1&edition=web-layout-study-r2";
const hintButton = /^Ko‘rsatmani ochish · 5 gem$/;

async function call(method, data, actor) {
  const response = await fetch(functionsBase + method, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${actor.idToken}` },
    body: JSON.stringify({ data }),
  });
  return response.json();
}
const balance = async (actor) => (await call("getLearningGems", {}, actor)).result.gems;

/** Walks a lesson workspace forward (bites, guided step, retry) until the knowledge check shows. */
async function reachCheck(page, touch = false) {
  const option = page.locator('input[value="type"]');
  const steps = [
    page.locator(".lv2-reading .lm-bites > button.lv2-button"),
    page.getByRole("button", { name: "Mashqqa o‘tish" }),
    page.getByRole("button", { name: "Bilim tekshiruviga o‘tish" }),
    page.getByRole("button", { name: "Qayta urinish", exact: true }),
  ];
  await expect(steps.reduce((any, step) => any.or(step), option).first()).toBeVisible({
    timeout: 30000,
  });
  for (let round = 0; round < 12 && !(await option.isVisible()); round++) {
    for (const step of steps)
      if (await step.isVisible()) {
        await (touch ? step.tap() : step.click());
        break;
      }
    await page.waitForTimeout(300);
  }
  await expect(option).toBeVisible();
}

test("Course Lab, lesson bites, hint ladder and gem spending", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  // Synthetic publication of the pilot release, as in learning-v2.browser.mjs.
  await fixture.db.doc("learning_v2_releases/" + pilot.id).set({
    schemaVersion: 2,
    digest: pilot.digest,
    status: "published",
  });
  const learner = await fixture.learner({ xpV2: true });
  const summary = fixture.db.doc(`profiles/${learner.uid}/learning_gem_summary/current`);
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    chromiumSandbox: true,
  });
  t.after(() => browser.close());
  const output = join(process.env.QA_RESULTS, "learning-mechanics");
  await mkdir(output, { recursive: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  const shot = (name, target = page) => target.screenshot({ path: join(output, name + ".png") });

  await page.goto(origin + "/login");
  await page.locator("#email").fill(learner.email);
  await page.locator("#password").fill(learner.password);
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/dashboard/);

  // 1. Course Lab DEMO self-check: device-only, never calls a Function.
  await page.goto(origin + "/learn/catalog");
  const lab = page.locator(".lm-course-lab");
  await expect(lab).toBeVisible({ timeout: 30000 });
  await expect(lab.getByRole("heading", { level: 2 })).toContainText("DEMO");
  const card = lab.locator("article").first();
  await card.locator("summary", { hasText: "Namuna dars" }).click();
  const bites = card.locator(".lm-bites");
  const dots = bites.locator(".lm-bite-dots > li");
  const parts = await dots.count();
  assert.ok(parts >= 2, "Sample lesson has several bites");
  for (let shown = 1; shown < parts; shown++) {
    await expect(bites.locator(".lm-bite")).toHaveCount(shown);
    await bites.getByRole("button", { name: `Davom etish · ${shown}/${parts}` }).click();
    await expect(bites.locator(".lm-bite").last()).toBeFocused();
  }
  await expect(bites.locator(".lm-bite-dots > li[data-done]")).toHaveCount(parts);
  const calls = [];
  const watch = (request) => request.url().startsWith(functionsBase) && calls.push(request.url());
  page.on("request", watch);
  const form = card.locator("form.lv2-assessment");
  await expect(form).toContainText("0 XP · 0 gem");
  const options = form.locator(".lv2-answer");
  let verified = false;
  for (let index = 0; index < (await options.count()) && !verified; index++) {
    await options.nth(index).locator("input").check();
    await form.locator('button[type="submit"]').click();
    const feedback = form.locator(".lv2-feedback");
    await expect(feedback).toBeVisible();
    if ((await feedback.getAttribute("data-kind")) === "error") {
      await expect(feedback).toContainText("Hali emas. Qayta urinish bepul.");
      await expect(form.getByRole("button", { name: "Qayta tekshirish" })).toBeVisible();
    } else {
      await expect(feedback).toHaveAttribute("data-kind", "success");
      for (const radio of await form.getByRole("radio").all()) await expect(radio).toBeDisabled();
      verified = true;
    }
  }
  assert.ok(verified, "One sample option is correct");
  await page.waitForTimeout(500);
  page.off("request", watch);
  assert.deepEqual(calls, [], "Course Lab self-check stays on the device");
  await shot("01-course-lab");

  // 2. Lesson bites in the pilot workspace.
  const [overview] = await Promise.all([
    page.waitForResponse((response) => response.url() === functionsBase + "getLearningV2"),
    page.goto(origin + "/learn/courses/web-layout-v2-pilot"),
  ]);
  assert.ok(overview.ok(), "getLearningV2 " + overview.status() + " " + (await overview.text()));
  await page.getByRole("button", { name: "Kursni boshlash" }).click();
  await expect(page.getByRole("link", { name: "O‘quv yo‘lini ochish" })).toBeVisible();
  await page.goto(lesson);
  const reading = page.locator(".lv2-reading .lm-bites");
  await expect(reading).toBeVisible({ timeout: 30000 });
  const total = await reading.locator(".lm-bite-dots > li").count();
  assert.ok(total >= 2, "Theory is split into bites");
  await expect(page.getByRole("button", { name: "Mashqqa o‘tish" })).toHaveCount(0);
  await reading.getByRole("button", { name: `Davom etish · 1/${total}` }).click();
  // A refresh starts the reading again from the first bite (view state, not progress).
  await page.reload();
  await expect(reading.locator(".lm-bite")).toHaveCount(1, { timeout: 30000 });
  for (let shown = 1; shown < total; shown++)
    await reading.getByRole("button", { name: `Davom etish · ${shown}/${total}` }).click();
  await shot("02-bites-done");
  await page.getByRole("button", { name: "Mashqqa o‘tish" }).click();
  await page.getByRole("button", { name: "Bilim tekshiruviga o‘tish" }).click();

  // 3. Hint ladder after a failed verified attempt; insufficient gems keeps tier 1 free.
  const fail = async () => {
    await page.locator('input[value="type"]').check();
    await page.getByRole("button", { name: "Javobni tekshirish", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Javobni tuzating" })).toBeVisible();
  };
  const ladder = page.getByRole("region", { name: "Yordam" });
  await expect(ladder).toHaveCount(0);
  await fail();
  await expect(ladder).toBeVisible();
  await expect(ladder).toContainText("1. Ko‘p uchraydigan xatolar · bepul");
  assert.equal(await balance(learner), 0);
  await ladder.getByRole("button", { name: hintButton }).click();
  await expect(ladder.getByRole("status")).toHaveText("Gem yetarli emas. 1-bosqich bepul qoladi.");
  await expect(ladder.getByRole("button", { name: hintButton })).toBeVisible();
  assert.equal(await balance(learner), 0, "A refused spend changes nothing");
  await shot("03-insufficient", ladder);

  // 4. Successful spend: synthetic balance of 12, the hint costs 5.
  await summary.set({ gems: 12, sequence: 0 });
  await ladder.getByRole("button", { name: hintButton }).click();
  await expect(ladder.getByRole("button", { name: hintButton })).toHaveCount(0);
  await expect(ladder.locator(".lm-rung[data-open]")).toHaveCount(2);
  assert.equal(await balance(learner), 7);
  await shot("04-hint-open", ladder);

  // 5. Persistence: after a refresh the hint stays open and is not charged again.
  // The workspace resumes at the learner's current activity, so walk forward to the check.
  await page.reload();
  await reachCheck(page);
  await fail();
  await expect(ladder.locator(".lm-rung[data-open]")).toHaveCount(2);
  await expect(ladder.getByRole("button", { name: hintButton })).toHaveCount(0);
  assert.equal(await balance(learner), 7, "A refresh never charges again");

  // 6. Repeated and concurrent spending through the server (backend-authoritative balance).
  const id = randomUUID();
  const replay = await Promise.all([
    call("spendLearningGems", { kind: "hint", requestId: id }, learner),
    call("spendLearningGems", { kind: "hint", requestId: id }, learner),
  ]);
  assert.deepEqual(
    replay.map(({ result }) => result.spent).sort(),
    [0, 5],
    "One request id is charged once",
  );
  assert.equal(await balance(learner), 2);
  await summary.set({ gems: 5, sequence: 2 });
  const race = await Promise.all(
    [0, 1, 2].map(() =>
      call("spendLearningGems", { kind: "hint", requestId: randomUUID() }, learner),
    ),
  );
  assert.equal(
    race.filter((body) => body.result?.spent === 5).length,
    1,
    "Only one spend fits 5 gems",
  );
  assert.ok(
    race.every((body) => body.result || body.error?.details?.reason === "insufficient_gems"),
    JSON.stringify(race),
  );
  assert.equal(await balance(learner), 0);
  const forged = await call(
    "spendLearningGems",
    { kind: "points", requestId: randomUUID() },
    learner,
  );
  assert.equal(forged.error?.details?.reason, "kind");

  // 7. Mobile lesson interaction at 390 px.
  const phone = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const mobile = await phone.newPage();
  mobile.on("pageerror", (error) => errors.push(String(error)));
  // A fresh synthetic learner, so the reading starts at the first bite.
  const second = await fixture.learner({ xpV2: true });
  await mobile.goto(origin + "/login");
  await mobile.locator("#email").fill(second.email);
  await mobile.locator("#password").fill(second.password);
  await mobile.locator('form button[type="submit"]').tap();
  await expect(mobile).toHaveURL(/dashboard/);
  await Promise.all([
    mobile.waitForResponse((response) => response.url() === functionsBase + "getLearningV2"),
    mobile.goto(origin + "/learn/courses/web-layout-v2-pilot"),
  ]);
  await mobile.getByRole("button", { name: "Kursni boshlash" }).tap();
  await expect(mobile.getByRole("link", { name: "O‘quv yo‘lini ochish" })).toBeVisible();
  await mobile.goto(lesson);
  const small = mobile.locator(".lv2-reading .lm-bites");
  await expect(small).toBeVisible({ timeout: 30000 });
  for (let shown = 1; shown < total; shown++) {
    const next = small.getByRole("button", { name: `Davom etish · ${shown}/${total}` });
    const box = await next.boundingBox();
    assert.ok(box.height >= 44, "Continue is a 44 px touch target");
    await next.tap();
  }
  await reachCheck(mobile, true);
  await mobile.locator('input[value="type"]').check();
  await mobile.getByRole("button", { name: "Javobni tekshirish", exact: true }).tap();
  const mobileLadder = mobile.getByRole("region", { name: "Yordam" });
  await expect(mobileLadder).toBeVisible();
  // The fresh learner has 0 gems, so tier 2 stays locked and tier 1 stays free.
  await mobileLadder.getByRole("button", { name: hintButton }).tap();
  await expect(mobileLadder.getByRole("status")).toHaveText(
    "Gem yetarli emas. 1-bosqich bepul qoladi.",
  );
  assert.equal(
    await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    true,
    "No horizontal overflow at 390 px",
  );
  await shot("05-mobile-ladder", mobile);
  await phone.close();
  assert.deepEqual(errors, []);
});
