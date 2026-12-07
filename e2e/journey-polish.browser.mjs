import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import AxeBuilder from "@axe-core/playwright";
import { chromium, expect } from "@playwright/test";
import { learningFixture } from "../test/learning-emulator-fixture.mjs";

const app = "http://127.0.0.1:3000";
const course = app + "/learn/courses/python-beginner-study";
const journey = app + "/learn/paths/python-beginner-study";
const widths = [320, 390, 768, 1024, 1440, 1920];
const baseline = process.env.VITE_LEARNING_JOURNEY_POLISH === "false";
// The crafted layout is on unless VITE_LEARNING_JOURNEY_CRAFTED is "false" (see src/features/learning/preview.ts).
const crafted = !baseline && process.env.VITE_LEARNING_JOURNEY_CRAFTED !== "false";

test("Python Journey preview, chapter identity and responsive interaction", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  const learner = await fixture.learner({ xpV2: true });
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    chromiumSandbox: true,
  });
  t.after(() => browser.close());
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await page.addInitScript(() => {
    localStorage.setItem("peerswap:learning-feedback-sound", "off");
  });
  const output = join(process.env.QA_RESULTS, "journey-polish");
  await mkdir(output, { recursive: true });
  const capture = (name) =>
    page.screenshot({ path: join(output, name + ".png"), animations: "disabled" });
  const node = (id) => page.locator(`button[popovertarget="py-preview-${id}"]`);
  const open = page.locator(".lr-node-preview:popover-open");
  const first = page.getByRole("button", { name: "Python qanday ishlaydi? · Navbatdagi" });
  const chapters = page.locator(".lr-chapters > section");
  const positions = () =>
    page.locator(".lr-node").evaluateAll((nodes) =>
      nodes.map((item) => {
        const { x, y, width, height } = item.getBoundingClientRect();
        return [x + scrollX, y + scrollY, width, height];
      }),
    );
  await page.goto(app + "/login");
  await page.locator("#email").fill(learner.email);
  await page.locator("#password").fill(learner.password);
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/dashboard/);
  await page.goto(journey);
  await expect(chapters).toHaveCount(12);
  await expect(page.locator(".lr-node")).toHaveCount(65);

  await page.locator("#chapter-py-start").evaluate((el) => el.scrollIntoView());
  await capture(baseline ? "before" : "after");
  const startingPositions = await positions();
  if (baseline) {
    await expect(
      page.getByText("Oddiy Python skriptida ko‘rsatmalar tartibini kuzating."),
    ).toBeVisible();
    await page.getByRole("button", { name: /Print va asosiy yozuv qoidalari · Mavjud/ }).click();
    assert.notDeepEqual(await positions(), startingPositions);
    await capture("before-selection");
  } else {
    if (crafted) {
      // Crafted layout: unit banners, the course card and a cue on the current node.
      await expect(page.locator(".lr-unit")).toHaveCount(12);
      await expect(page.locator(".lr-course")).toHaveCount(1);
      await expect(page.locator(".lr-node-cue")).toHaveCount(1);
      await expect(page.locator(".lr-journey-tools")).toHaveCount(0);
    } else {
      await expect(page.locator(".lr-chapter-art")).toHaveCount(12);
    }
    await expect(first).toHaveAttribute("aria-current", "step");
    await first.press("Enter");
    await expect(open).toBeVisible();
    await expect(open.getByRole("heading")).toHaveText("Python qanday ishlaydi?");
    // python-learning-polish: the preview now carries a one-sentence goal and the node status
    // (spec: title, objective, duration, type, status, action), still with no long text.
    await expect(open.locator("p.lr-preview-goal")).toHaveCount(1);
    await expect(open.locator("p")).toHaveCount(2);
    assert.deepEqual(await positions(), startingPositions);
    await capture("compact-preview");
    await page.keyboard.press("Tab");
    await expect(open.getByRole("link", { name: "Darsni boshlash" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(open).toHaveCount(0);
    await expect(first).toBeFocused();
    const firstPrint = node("py-print");
    await first.click();
    await firstPrint.click();
    await expect(open).toHaveAttribute("id", "py-preview-py-print");
    await page.locator("#chapter-py-start").click();
    await expect(open).toHaveCount(0);
    for (const width of widths) {
      await page.setViewportSize({ width, height: 800 });
      await first.scrollIntoViewIfNeeded();
      const before = await positions();
      await first.click();
      await expect(open).toBeVisible();
      const box = await open.boundingBox();
      const trigger = await first.boundingBox();
      assert.ok(box.x >= 0 && box.x + box.width <= width + 1);
      assert.ok(box.y >= 0 && box.y + box.height <= 801);
      // Widened from 225×175 for the goal sentence and status (python-learning-polish).
      assert.ok(box.width <= 280 && box.height <= 260);
      const adjacent =
        width <= 600
          ? box.y >= trigger.y + trigger.height || box.y + box.height <= trigger.y
          : box.x >= trigger.x + trigger.width || box.x + box.width <= trigger.x;
      assert.ok(adjacent, `Preview overlapped its trigger at ${width}px`);
      assert.deepEqual(await positions(), before);
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        true,
      );
      if (width === 390) await capture("mobile-preview");
      await page.keyboard.press("Escape");
    }
    await page.setViewportSize({ width: 390, height: 700 });
    await first.tap();
    await firstPrint.tap();
    await expect(open).toHaveAttribute("id", "py-preview-py-print");
    await page.keyboard.press("Escape");
    await first.evaluate((element) => window.scrollBy(0, element.getBoundingClientRect().top - 8));
    await first.tap();
    await expect(open).toBeVisible();
    assert.ok(
      (await open.boundingBox()).y >=
        (await first.boundingBox()).y + (await first.boundingBox()).height,
    );
    await capture("mobile-edge");
    await page.keyboard.press("Escape");
    await page.setViewportSize({ width: 1440, height: 900 });
    await first.click();
    assert.equal(await open.evaluate((el) => getComputedStyle(el).animationName), "none");
    await capture("reduced-motion");
    await page.keyboard.press("Escape");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await first.click();
    assert.equal(
      await open.evaluate((el) => getComputedStyle(el).animationName),
      "journey-preview-in",
    );
    await page.keyboard.press("Escape");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.getByRole("button", { name: "Qorong‘i mavzu", exact: true }).click();
    await page.locator("#chapter-py-data").evaluate((el) => el.scrollIntoView());
    await capture("chapter-dark");
    const project = node("py-project");
    await project.click();
    // The crafted preview adds the duration after the kind ("Mini-loyiha · 22 daqiqa").
    await expect(open.locator(".lr-preview-kind")).toHaveText(
      crafted ? /^Mini-loyiha · \d+ daqiqa$/ : "Mini-loyiha",
    );
    await expect(open.getByText("Avval Funksiyalar va ro‘yxatlarni mashq qiling.")).toBeVisible();
    await expect(open.getByRole("link")).toHaveCount(0);
    await capture("locked-project-uz");
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Ro‘yxat ko‘rinishi" }).press("Enter");
    await expect(chapters.locator('.lr-map[data-outline="true"]')).toHaveCount(12);
    await expect(first.locator("+ span")).toContainText("Python qanday ishlaydi?");
    await first.press("Enter");
    const axe = await new AxeBuilder({ page })
      .include(".lr-journey")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    assert.deepEqual(
      axe.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) })),
      [],
    );
    await page.goto(course + "/lessons/py-combine");
    await page.getByRole("button", { name: "Mashqqa o‘tish" }).click();
    await page.getByLabel("Nechta qiymat hisoblanadi?").fill("2");
    await page.getByRole("button", { name: "Javobni tekshirish" }).click();
    await page.getByRole("button", { name: "Davom etish", exact: true }).click();
    await page.getByRole("button", { name: "Mashqni yakunlash" }).click();
    await page.goto(journey);
    await expect(node("py-combine")).toHaveAttribute("data-state", "practiced");
    await first.click();
    await expect(open.getByRole("link", { name: "Darsni davom ettirish" })).toBeVisible();
    await node("py-combine").click();
    await expect(open.getByRole("link", { name: "Darsni takrorlash" })).toBeVisible();
    await project.click();
    await expect(open.getByRole("link", { name: "Darsni boshlash" })).toHaveAttribute(
      "href",
      /py-project$/,
    );
    await capture("project-available");
  }
  await page.setViewportSize({ width: 390, height: 800 });
  const times = [];
  for (let index = 0; index < 10; index += 1) {
    const start = performance.now();
    await page.goto(journey);
    await expect(page.locator(".lr-node").first()).toBeVisible();
    times.push(Math.round(performance.now() - start));
  }
  await writeFile(
    join(output, "readiness.json"),
    JSON.stringify(
      { browser: browser.version(), baseline, viewport: [390, 800], samplesMs: times },
      null,
      2,
    ),
  );
});
