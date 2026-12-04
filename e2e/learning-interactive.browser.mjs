import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import AxeBuilder from "@axe-core/playwright";
import { chromium, expect } from "@playwright/test";
import { learningFixture } from "../test/learning-emulator-fixture.mjs";

const app = "http://127.0.0.1:3000";
const courseId = "python-beginner-study";
const journey = app + "/learn/paths/" + courseId;
const lesson = app + "/learn/courses/" + courseId + "/lessons/py-basics";

test("continuous Python journey, resumable formative recovery and disabled execution", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  const learner = await fixture.learner({ xpV2: true });
  const other = await fixture.learner({ xpV2: true });
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    chromiumSandbox: true,
  });
  t.after(() => browser.close());
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await page.addInitScript(() => {
    if (!localStorage.getItem("i18nextLng")) localStorage.setItem("i18nextLng", "en");
    localStorage.setItem("peerswap:learning-feedback-sound", "off");
  });
  const output = join(process.env.QA_RESULTS, "learning-interactive");
  await mkdir(output, { recursive: true });
  const capture = (name) =>
    page.screenshot({ path: join(output, name + ".png"), animations: "disabled" });
  const prohibited = [];
  page.on("request", (request) => {
    if (
      /\/(?:submitLearningV2|submitVerifiedLearningAttempt|enrollLearningV2|markLearningV2)$/.test(
        new URL(request.url()).pathname,
      )
    )
      prohibited.push(request.method());
  });
  async function login(account) {
    await page.goto(app + "/login");
    await page.locator("#email").fill(account.email);
    await page.locator("#password").fill(account.password);
    await page.locator('form button[type="submit"]').click();
    await expect(page).toHaveURL(/dashboard/);
  }
  await login(learner);
  await page.goto(journey);
  await expect(page.locator(".lr-chapters > section")).toHaveCount(5);
  await expect(page.locator(".lr-node")).toHaveCount(20);
  const current = page.getByRole("button", { name: "What Python does · Up next" });
  const polish = process.env.VITE_LEARNING_JOURNEY_POLISH !== "false";
  await expect(current).toHaveAttribute(
    polish ? "aria-current" : "aria-pressed",
    polish ? "step" : "true",
  );
  await capture("journey-desktop");
  await page.locator("#chapter-py-start").evaluate((element) => element.scrollIntoView());
  await capture("journey-first-chapter");
  await page.evaluate(() => window.scrollTo(0, 0));
  for (const width of [320, 360, 390, 430, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      .toBe(true);
    const centers = await page
      .locator(".lr-node")
      .evaluateAll((nodes) => nodes.slice(0, 4).map((node) => node.getBoundingClientRect().top));
    assert.ok(centers.every((top, index) => index === 0 || top > centers[index - 1]));
  }
  await page.setViewportSize({ width: 390, height: 800 });
  await capture("journey-mobile");
  await page.getByRole("combobox", { name: "Module" }).selectOption("py-building");
  await page.getByRole("button", { name: "Go to module" }).press("Enter");
  await expect(page.locator("#chapter-py-building")).toBeFocused();
  await page.getByRole("button", { name: /book loan report · Locked/ }).click();
  await expect(page.getByText(/Practice Functions and lists/)).toBeVisible();
  await expect(
    page.getByRole("link", { name: /^(Open|Start|Continue|Review) lesson$/ }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Outline view" }).press("Enter");
  await expect(page.locator('.lr-map[data-outline="true"]')).toHaveCount(5);
  await current.press("Enter");
  await page.getByRole("link", { name: polish ? "Start lesson" : "Open lesson" }).click();
  await expect(page).toHaveURL(lesson);
  const check = page.getByRole("button", { name: "Check answer" });
  const advance = page.getByRole("button", { name: "Continue", exact: true });
  const first = page.getByLabel("What is printed on the second line?");
  const second = page.getByLabel("What value appears on the first output line?");
  await page.getByRole("button", { name: "Continue to practice" }).click();
  await expect(check).toBeDisabled();
  await first.fill("3");
  await check.click();
  await expect(page.getByText("Review this answer")).toBeVisible();
  await capture("quiz-missed");
  await advance.click();
  await second.fill("2");
  await check.click();
  await advance.click();
  await expect(page.getByText("Review remaining · 2")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Continue to practice" }).click();
  await expect(page.getByText("Review remaining · 2")).toBeVisible();
  await expect(first).toHaveValue("");
  await capture("quiz-resumed");
  await first.fill("8");
  await check.click();
  await advance.click();
  await second.fill("5");
  await check.click();
  await advance.click();
  await page.getByRole("button", { name: "Finish practice" }).click();
  await expect(page.getByText("Practice complete · 0 XP")).toBeVisible();
  await page.getByRole("button", { name: "Open code practice" }).click();
  await expect(page.getByRole("button", { name: "Run Python" })).toBeDisabled();
  await expect(page.getByText(/No code was executed/)).toBeVisible();
  await expect(page.getByText("No run results yet.")).toBeVisible();
  await expect(page.getByText("Expected output from the lesson example")).toBeVisible();
  await page.getByRole("button", { name: "Plain text mode" }).click();
  await page.getByRole("button", { name: "Use dark theme" }).click();
  await page.getByLabel("Interface language").selectOption("uz");
  await expect(page.getByRole("textbox", { name: "Python kod muharriri" })).toBeVisible();
  await capture("code-mobile-dark-uz");
  const axe = await new AxeBuilder({ page })
    .include("[data-rebuild=workspace]")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  assert.deepEqual(
    axe.violations.map(({ id }) => id),
    [],
  );
  await page.getByLabel("Interfeys tili").selectOption("en");
  await page.evaluate(async () => (await import("/src/lib/firebase.ts")).auth.signOut());
  await login(other);
  await page.goto(lesson);
  await page.getByRole("button", { name: "Continue to practice" }).click();
  await expect(page.getByText("Question 1 / 2")).toBeVisible();
  await expect(first).toHaveValue("");
  assert.deepEqual(prohibited, []);
  const samples = ["sample,metric,duration_ms"];
  for (let sample = 1; sample <= 10; sample++) {
    for (const [metric, target, ready] of [
      ["journey_nodes_visible", journey, page.locator(".lr-node").first()],
      ["first_theory_visible", lesson, page.locator("#python-learn + p")],
    ]) {
      const start = performance.now();
      await page.goto(target);
      await expect(ready).toBeVisible();
      samples.push([sample, metric, Math.round(performance.now() - start)].join(","));
    }
  }
  await writeFile(join(output, "performance-samples.csv"), samples.join("\n") + "\n");
  await writeFile(
    join(output, "checks.json"),
    JSON.stringify(
      {
        browser: browser.version(),
        chapters: 5,
        lessons: 20,
        viewports: [320, 360, 390, 430, 768, 1024, 1440, 1920],
        missedAndRecovered: 2,
        accountSwitchReset: true,
        rewardRequests: 0,
        axeViolations: 0,
      },
      null,
      2,
    ),
  );
});
