import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import AxeBuilder from "@axe-core/playwright";
import { chromium, expect } from "@playwright/test";
import { learningFixture, invokeLearning } from "../test/learning-emulator-fixture.mjs";
import { cppAnswers } from "../functions/lib/learning/expanded/cpp.js";
import { webAnswers } from "../functions/lib/learning/expanded/web.js";
import { sqlAnswers } from "../functions/lib/learning/expanded/sql.js";
import { designAnswers } from "../functions/lib/learning/expanded/design.js";
import { marketingAnswers } from "../functions/lib/learning/expanded/marketing.js";

const root = "http://127.0.0.1:3000";
const curricula = [
  ["cpp", "C++ Fundamentals", 20],
  ["python", "Python Fundamentals", 20],
  ["web", "HTML & CSS Fundamentals", 20],
  ["design", "Interface Design Fundamentals", 15],
  ["sql", "SQL Fundamentals", 15],
  ["marketing", "Digital Marketing Fundamentals", 15],
];
const path = (id) => root + "/learn/paths/" + id + "-foundations";
const lesson = (course, id) => root + "/learn/courses/" + course + "/lessons/" + id;
const draft = (page) =>
  page.getByRole("dialog").getByRole("textbox", { name: "Introduction", exact: true });

async function signIn(page, user) {
  await page.goto(root + "/login");
  await page.locator("#email").fill(user.email);
  await page.locator("#password").fill(user.password);
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/dashboard/);
  await expect(page.locator(".peer-app")).toBeVisible({ timeout: 14000 });
}

async function start(page) {
  const panel = page.getByRole("region", { name: "Verified checks" });
  await panel.getByRole("button", { name: "Start learning", exact: true }).click();
  await panel.getByRole("link", { name: "Continue learning", exact: true }).click();
}

async function submit(page, id, answer, outcome = "passed") {
  const question = page.locator("#verified-" + id + "-check");
  await question.getByRole("radio").nth(["a", "b", "c"].indexOf(answer)).check();
  await question.getByRole("button", { name: "Check answer", exact: true }).click();
  await expect(question.getByRole("status")).toContainText(
    outcome === "passed" ? "Result verified." : "Compare each choice",
  );
}

async function seededHistory(fixture, user) {
  const release = "cpp-fundamentals-v1";
  const ref = fixture.db.doc("learning_releases/" + release);
  assert.equal((await ref.get()).get("status"), "archived");
  await ref.update({ status: "published" });
  try {
    const { generation } = (await invokeLearning("getLearningSession", {}, user)).result;
    assert.ok(
      (await invokeLearning("enrollLearningCourse", { generation, courseReleaseId: release }, user))
        .result,
    );
    for (const [id, lessonId, answer] of [
      ["stock-remaining", "stock-count-v1", "16"],
      ["restock-boundary", "stock-warning-v1", "at-or-below"],
    ]) {
      const { attemptToken } = (
        await invokeLearning(
          "beginVerifiedLearningAttempt",
          {
            generation,
            courseReleaseId: release,
            activityId: id,
            activityVersionId: id + "-v1",
            lessonRevisionId: lessonId,
          },
          user,
        )
      ).result;
      assert.equal(
        (await invokeLearning("submitVerifiedLearningAttempt", { attemptToken, answer }, user))
          .result.outcome,
        "passed",
      );
    }
  } finally {
    await ref.update({ status: "archived" });
  }
}

test("authenticated six-path Learning journey, pinned history, responsive practice and consent", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  const learner = await fixture.learner({ profile: { first_name: "Expansion Learner" } });
  const next = await fixture.learner({ profile: { first_name: "Separate Learner" } });
  const mentor = await fixture.learner({
    profile: {
      first_name: "Design Mentor",
      teach: ["UI/UX Dizayn"],
      spokenLanguages: ["English"],
      offeredLevels: { "UI/UX Dizayn": "advanced" },
    },
  });
  const blocked = await fixture.learner({
    profile: { first_name: "Blocked Mentor", teach: ["UI/UX Design"] },
  });
  await fixture.db
    .doc("profiles/" + learner.uid + "/chat_blocks/" + blocked.uid)
    .set({ blocked: true });
  const requests = () =>
    fixture.db
      .collection("chat_requests")
      .count()
      .get()
      .then((snapshot) => snapshot.data().count);
  const points = () =>
    fixture.db
      .doc("profiles/" + learner.uid)
      .get()
      .then((snapshot) => snapshot.get("peercoins"));
  const startingRequests = await requests();
  const startingPoints = await points();
  const evidence = join(process.env.QA_RESULTS, "screenshots");
  await mkdir(evidence, { recursive: true });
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
  await context.addInitScript(() => {
    if (!localStorage.getItem("i18nextLng")) localStorage.setItem("i18nextLng", "en");
  });
  const page = await context.newPage();
  const hits = new Set();
  page.on("response", (response) => {
    const url = new URL(response.url());
    if (url.hostname === "127.0.0.1" && response.ok()) hits.add(url.port);
  });
  const timing = {};
  const screenshot = (name, fullPage = false) =>
    page.screenshot({ path: join(evidence, name + ".png"), fullPage });

  await signIn(page, learner);
  await page.goto(root + "/learn");
  await expect(page.getByRole("heading", { name: "My Learning", exact: true })).toBeVisible({
    timeout: 14000,
  });
  await expect(page.getByText("You haven’t started any courses yet.")).toBeVisible();
  await seededHistory(fixture, learner);
  const catalogStarted = performance.now();
  await page.getByRole("link", { name: "Browse learning paths", exact: true }).click();
  const paths = page.getByRole("region", { name: "Learning paths" });
  for (const [id, label, count] of curricula) {
    await expect(paths.getByRole("link", { name: label, exact: true })).toBeVisible();
    const item = paths
      .locator("li.learning-course")
      .filter({ has: page.getByRole("link", { name: label, exact: true }) });
    await expect(item.getByText(count + " lessons", { exact: true })).toBeVisible();
    await expect(item.getByText("5 modules", { exact: true })).toBeVisible();
    await expect(item.getByText("Uzbek and English", { exact: true })).toBeVisible();
  }
  timing.catalogReadyMs = Math.round(performance.now() - catalogStarted);
  await screenshot("02-expanded-catalog", true);
  await page.getByLabel("Category").selectOption("design");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(paths.getByRole("link", { name: "C++ Fundamentals", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Clear filters", exact: true }).click();
  await page.getByRole("searchbox").fill("Python Fundamentals");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(paths.getByRole("link", { name: "Python Fundamentals", exact: true })).toBeVisible();
  await expect(paths.getByRole("link", { name: "C++ Fundamentals", exact: true })).toHaveCount(0);
  for (const [id, label, count] of curricula) {
    await page.goto(path(id));
    await expect(page.getByRole("heading", { level: 1, name: label })).toBeVisible();
    await expect(page.locator(".learning-outline button[aria-expanded]")).toHaveCount(5);
    await expect(page.locator(".learning-outline a")).toHaveCount(count);
  }

  const pathStarted = performance.now();
  await page.goto(path("cpp"));
  await expect(page.locator(".learning-outline a")).toHaveCount(20);
  timing.curriculumReadyMs = Math.round(performance.now() - pathStarted);
  await screenshot("03-curriculum", true);
  await start(page);
  const answer = cppAnswers["cpp-programming"];
  await submit(page, "cpp-programming", answer === "a" ? "b" : "a", "wrong");
  await screenshot("05-incorrect-feedback", true);
  const saveStarted = performance.now();
  await submit(page, "cpp-programming", answer);
  await expect(page.getByText("Lesson complete.", { exact: true })).toBeVisible();
  timing.verifiedProgressMs = Math.round(performance.now() - saveStarted);
  await page.reload();
  await expect(page.getByText("Lesson complete.", { exact: true })).toBeVisible();
  await page.goto(root + "/dashboard");
  await page.getByRole("link", { name: "Continue learning", exact: true }).click();
  await expect(page).toHaveURL(/cpp-structure.*release=cpp-fundamentals-v2/);
  const lessonStarted = performance.now();
  await page.goto(lesson("cpp-fundamentals", "cpp-output"));
  await expect(page.locator(".learning-reading code").first()).toBeVisible();
  timing.lessonReadyMs = Math.round(performance.now() - lessonStarted);
  const prediction = page.getByRole("region", { name: "Predict the output" });
  await prediction.getByRole("textbox").fill("11");
  await prediction.getByRole("button", { name: "Check answer", exact: true }).click();
  await expect(prediction.getByRole("status")).toContainText("Incorrect");
  await prediction.getByRole("button", { name: "Reset exercise" }).click();
  await expect(prediction.getByRole("textbox")).toBeEmpty();
  await prediction.getByRole("textbox").fill("12");
  const practiceStarted = performance.now();
  await prediction.getByRole("button", { name: "Check answer", exact: true }).click();
  await expect(prediction.getByRole("status")).toContainText("Correct");
  timing.practiceFeedbackMs = Math.round(performance.now() - practiceStarted);
  await screenshot("04-programming-workspace", true);

  await page.goto(path("web"));
  await start(page);
  await page.goto(lesson("web-fundamentals", "web-document"));
  const order = page.getByRole("region", { name: "Put the document structure in order" });
  await order.getByRole("button", { name: "Check answer", exact: true }).click();
  await expect(order.getByRole("status")).toContainText("Incorrect");
  const move = order.getByRole("button", { name: "Move down · body · page content" });
  await move.focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("Space");
  await order.getByRole("button", { name: "Check answer", exact: true }).click();
  await expect(order.getByRole("status")).toContainText("Correct");
  assert.equal(await page.locator(".learning-reading iframe, .learning-reading script").count(), 0);
  await submit(page, "web-document", webAnswers["web-document"]);

  await page.goto(path("sql"));
  await start(page);
  await page.goto(lesson("sql-fundamentals", "sql-select"));
  const select = page.getByRole("region", { name: "Identify the selected columns" });
  await select.getByRole("checkbox", { name: "copies", exact: true }).check();
  await select.getByRole("checkbox", { name: "title", exact: true }).check();
  await select.getByRole("button", { name: "Check answer", exact: true }).click();
  await expect(select.getByRole("status")).toContainText("Correct");
  await submit(page, "sql-select", sqlAnswers["sql-select"]);

  await page.goto(path("design"));
  await start(page);
  await expect(page.getByRole("table")).toBeVisible();
  await submit(page, "design-ui-ux", designAnswers["design-ui-ux"]);
  await screenshot("06-interface-design", true);
  await page.getByRole("link", { name: "Find a peer · UI/UX Design", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Skill", exact: true })).toHaveValue(
    "UI/UX Design",
  );
  const card = page.getByRole("article").filter({ hasText: "Design Mentor" });
  await expect(card).toBeVisible();
  await expect(page.getByRole("article").filter({ hasText: "Blocked Mentor" })).toHaveCount(0);
  await screenshot("08-hybrid-assistance", true);
  await card.getByRole("link", { name: "View profile" }).click();
  await page.getByRole("main").getByRole("link", { name: "Start a chat" }).click();
  await expect(draft(page)).toHaveValue("");
  await page.getByRole("button", { name: "Use a Learning introduction" }).click();
  await expect(draft(page)).toHaveValue(/UI\/UX Design/);
  await expect(draft(page)).toBeFocused();
  await draft(page).fill("Can we discuss visual hierarchy?");
  await expect(draft(page)).toHaveValue("Can we discuss visual hierarchy?");
  assert.equal(await requests(), startingRequests);
  assert.equal(await points(), startingPoints);
  await page.goto(root + "/matches?skill=sql&from=sql-foundations");
  await expect(page.getByRole("heading", { name: "No matching partners" })).toBeVisible();
  await page.getByRole("link", { name: "Return to Learning" }).click();
  await expect(page).toHaveURL(/learn\/paths\/sql-foundations/);

  await page.goto(path("marketing"));
  await start(page);
  await page.goto(lesson("marketing-fundamentals", "marketing-conversion-rate"));
  const rate = page.getByRole("region", { name: "Calculate the conversion rate" });
  await rate.getByRole("textbox").fill("5");
  await rate.getByRole("button", { name: "Check answer", exact: true }).click();
  await expect(rate.getByRole("status")).toContainText("Correct");
  await submit(page, "marketing-conversion-rate", marketingAnswers["marketing-conversion-rate"]);
  await page.goto(lesson("marketing-fundamentals", "marketing-strategy"));
  const checklist = page.getByRole("region", { name: "Review your campaign plan" });
  await expect(checklist.getByRole("button", { name: "Mark as done" })).toBeDisabled();
  for (const item of await checklist.getByRole("checkbox").all()) await item.check();
  await checklist.getByRole("button", { name: "Mark as done" }).click();
  await expect(page.getByText("Marked as done", { exact: true })).toBeVisible();
  await expect(page.getByText("Lesson complete.", { exact: true })).toHaveCount(0);

  await page.goto(root + "/learn");
  await expect(page.getByRole("region", { name: "In progress", exact: true })).toBeVisible();
  const historical = page.getByRole("region", { name: "Completed paths" });
  await expect(
    historical.getByText("2 / 2 lessons completed · 100%", { exact: true }),
  ).toBeVisible();
  await screenshot("01-my-learning", true);
  await historical.getByRole("link", { name: "Review path" }).click();
  await expect(page).toHaveURL(/cpp-foundations\?release=cpp-foundations-v1/);
  await expect(page.locator(".learning-outline a")).toHaveCount(2);
  await page.goto(path("cpp"));
  await expect(page.getByText("1 / 20 lessons completed · 5%", { exact: true })).toBeVisible();

  await page.goto(lesson("cpp-fundamentals", "cpp-output"));
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => {
    localStorage.setItem("peerswap:ui-theme", "dark");
    window.dispatchEvent(new Event("peerswap:theme-change"));
  });
  await expect(page.locator(".peer-app")).toHaveAttribute("data-peer-theme", "app-dark");
  const mobile = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(mobile).toBeVisible();
  const trigger = page.getByRole("button", { name: "Curriculum", exact: true });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Curriculum" });
  await expect(dialog.locator('a[aria-current="page"]')).toContainText(
    "Displaying text and numbers",
  );
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await mobile.getByRole("button", { name: /^More/ }).click();
  await expect(
    page.getByRole("dialog").getByRole("link", { name: "Learn", exact: true }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await screenshot("07-mobile-workspace", true);
  await page.setViewportSize({ width: 390, height: 420 });
  const numberInput = page.getByRole("region", { name: "Predict the output" }).getByRole("textbox");
  await numberInput.focus();
  await numberInput.scrollIntoViewIfNeeded();
  await expect(numberInput).toBeFocused();
  await expect
    .poll(() =>
      numberInput.evaluate((field) => {
        const dock = document.querySelector(".peer-bottom-nav")?.getBoundingClientRect();
        const bottom = dock && dock.top > 0 && dock.top < innerHeight ? dock.top : innerHeight;
        const input = field.getBoundingClientRect();
        return input.top >= 0 && input.bottom <= bottom;
      }),
    )
    .toBe(true);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.setViewportSize({ width: 390, height: 844 });
  const axe = await new AxeBuilder({ page })
    .include(".learning")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  assert.deepEqual(
    axe.violations.map((entry) => entry.id),
    [],
  );
  await page.evaluate(async () =>
    (await import("/src/lib/i18n/index.tsx")).i18n.changeLanguage("uz"),
  );
  await expect(
    page.getByRole("heading", { level: 1, name: "Matn va sonni chiqarish" }),
  ).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Mobil navigatsiya" })).toBeVisible();

  // The representative mobile lesson already checks the dark sheet, code and exercise.
  // Sweep the other Learning surfaces in the same signed-in browser.
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const [url, selector] of [
    [root + "/learn", ".learning-dashboard-group"],
    [root + "/learn/catalog", ".learning-course-list"],
    [path("cpp"), ".learning-outline"],
    [lesson("interface-fundamentals", "design-ui-ux"), ".learning-comparison"],
    [lesson("marketing-fundamentals", "marketing-strategy"), ".learning-review-step"],
    [root + "/matches?skill=interface-design&from=design-foundations", ".workspace-partner-grid"],
  ]) {
    await page.goto(url);
    await expect(page.locator(".peer-app")).toHaveAttribute("data-peer-theme", "app-dark");
    await expect(page.locator(selector).first()).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(1440);
  }

  await page.evaluate(async () => (await import("/src/lib/firebase.ts")).auth.signOut());
  await expect(page).toHaveURL(/login/);
  await signIn(page, next);
  await page.goto(root + "/learn");
  await expect(
    page.getByText("Hali hech bir kursga yozilmagansiz.", { exact: true }),
  ).toBeVisible();
  const enrollments = fixture.db.collection("profiles/" + learner.uid + "/learning_enrollments");
  assert.equal((await enrollments.doc("cpp-fundamentals-v1").get()).get("status"), "completed");
  assert.deepEqual(
    (await enrollments.doc("cpp-fundamentals-v2").get()).get("verifiedActivityIds"),
    ["cpp-programming-check"],
  );
  assert.equal(await requests(), startingRequests);
  assert.equal(await points(), startingPoints);
  for (const port of ["8187", "9197", "5187"])
    assert.ok(hits.has(port), "Missing browser SDK traffic to " + port);
  await writeFile(
    join(process.env.QA_RESULTS, "learning-local-timings.json"),
    JSON.stringify(timing, null, 2) + "\n",
  );
});
