import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { chromium, expect } from "@playwright/test";
import { learningFixture } from "../test/learning-emulator-fixture.mjs";

const origin = "http://127.0.0.1:3000";
const programming = "/learn/paths/cpp-foundations";
const design = "/learn/paths/design-foundations";
const ports = new Set(["3000", "9197", "8187", "5187"]);

async function login(page, actor) {
  await page.goto(origin + "/login");
  await page.locator("#email").fill(actor.email);
  await page.locator("#password").fill(actor.password);
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/dashboard/);
}

async function check(page, id, answer) {
  const form = page.locator("#verified-" + id);
  for (const label of Array.isArray(answer) ? answer : [answer]) {
    if (typeof label === "number") await form.getByRole("textbox").fill(String(label));
    else await form.getByLabel(label, { exact: true }).check();
  }
  await form.getByRole("button", { name: "Check answer", exact: true }).click();
  return form;
}

test("Hybrid Learning links authenticated catalog, verified progress, and consent-based peer discovery", async (t) => {
  assert.ok(process.env.QA_RESULTS, "Run in the qualified loopback host harness.");
  const evidence = join(process.env.QA_RESULTS, "screenshots");
  await mkdir(evidence, { recursive: true });
  const known = await learningFixture();
  t.after(known.close);
  const browser = await chromium.launch({
    channel: "chrome",
    chromiumSandbox: true,
    headless: true,
  });
  t.after(() => browser.close());
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  const outward = [];
  await context.route("**/*", (route) => {
    const u = new URL(route.request().url());
    if (
      (u.hostname === "127.0.0.1" && ports.has(u.port)) ||
      ["data:", "blob:"].includes(u.protocol)
    )
      return route.continue();
    outward.push(u.origin);
    return route.abort();
  });
  await context.addInitScript(() => {
    if (!localStorage.getItem("i18nextLng")) localStorage.setItem("i18nextLng", "en");
  });
  const page = await context.newPage();
  const apiResponse = new Set();
  page.on("response", (response) => {
    const u = new URL(response.url());
    if (
      u.hostname === "127.0.0.1" &&
      [8187, 9197, 5187].includes(Number(u.port)) &&
      response.ok()
    ) {
      apiResponse.add(u.origin);
      if (u.port === "5187") apiResponse.add(u.pathname);
    }
  });
  const student = await known.learner({ profile: { first_name: "Workshop Learner" } });
  const second = await known.learner({ profile: { first_name: "Separate Learner" } });
  const peer = await known.learner({
    profile: { first_name: "Booking Mentor", teach: ["UI/UX Design"] },
  });
  const blocked = await known.learner({
    profile: { first_name: "Excluded Mentor", teach: ["UI/UX Design"] },
  });
  await known.db
    .doc("profiles/" + student.uid + "/chat_blocks/" + blocked.uid)
    .set({ blocked: true });
  const countBefore = (await known.db.collection("chat_requests").count().get()).data().count;
  const balances = () =>
    Promise.all(
      [student, second, peer].map(async ({ uid }) =>
        (await known.db.doc("profiles/" + uid).get()).get("peercoins"),
      ),
    );
  const before = await balances();

  await login(page, student);
  await expect(page.locator(".peer-app")).toHaveAttribute("data-peer-theme", "app-light");
  await page.getByRole("link", { name: "Open Learning", exact: true }).click();
  await page.getByRole("link", { name: "Browse learning paths", exact: true }).click();
  const paths = page.getByRole("region", { name: "Learning paths", exact: true });
  await expect(paths.getByRole("link", { name: "C++ Fundamentals" })).toBeVisible();
  await expect(paths.getByRole("link", { name: "Interface Design Fundamentals" })).toBeVisible();
  await expect(paths.getByText("Not started").first()).toBeVisible();
  await page.screenshot({ path: join(evidence, "01-catalog.png") });
  await page.getByRole("searchbox").fill("C++ fundamentals");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(paths.getByRole("link", { name: "Interface Design Fundamentals" })).toHaveCount(0);
  await paths.getByRole("link", { name: "C++ Fundamentals" }).click();
  await expect(page).toHaveURL(new RegExp(programming));
  await expect(page.getByRole("link", { name: "Decide when to restock" })).toBeVisible();
  await page.screenshot({ path: join(evidence, "02-curriculum.png") });
  await page.getByRole("button", { name: "Start learning", exact: true }).click();
  await page.getByRole("link", { name: "Continue learning", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Count the remaining stock" })).toBeVisible();
  await expect(page.locator(".learning-reading code")).toContainText("int remaining");
  await expect(page.locator(".learning-reading .learning-syntax-symbol").first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Copy code", exact: true }).first()).toBeEnabled();
  const practice = page.getByRole("region", { name: "Trace the calculation" });
  await practice.getByRole("textbox").fill("10");
  await practice.getByRole("textbox").press("Enter");
  await expect(practice.getByRole("status")).toContainText("Ten gloves remain.");
  const attempt = await check(page, "stock-remaining", 34);
  await expect(attempt.getByRole("status")).toContainText("Subtract issued");
  await page.screenshot({ path: join(evidence, "03-lesson-practice.png"), fullPage: true });
  await check(page, "stock-remaining", 16);
  await expect(page.getByText("Lesson complete.", { exact: true })).toBeVisible();
  const stored = known.db.doc(
    "profiles/" + student.uid + "/learning_enrollments/cpp-fundamentals-v1",
  );
  assert.deepEqual((await stored.get()).get("verifiedActivityIds"), ["stock-remaining"]);
  assert.equal(
    (await stored.collection("results").doc("stock-remaining").get()).get("attemptCount"),
    2,
  );

  await page.goto(origin + "/dashboard");
  await page.reload();
  await page.getByRole("link", { name: "Continue learning", exact: true }).click();
  await expect(page).toHaveURL(/stock-warning.*#verified-restock-boundary/);
  await check(page, "restock-boundary", "remaining <= 4");
  await expect(page.getByText("Course complete.", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Back to curriculum", exact: true }).click();
  await expect(page.getByText("2 / 2 lessons completed · 100%", { exact: true })).toBeVisible();

  await page.goto(origin + design);
  await page.getByRole("button", { name: "Start learning", exact: true }).click();
  await page.getByRole("link", { name: "Continue learning", exact: true }).click();
  await expect(page.getByRole("table", { name: "Compare two action layouts" })).toBeVisible();
  const sketch = page.getByRole("region", { name: "Review your sketch" });
  await sketch.getByRole("button", { name: "Mark as done" }).click();
  await expect(sketch.getByRole("status")).toContainText("Marked as done");
  await expect(page.getByText("0 / 2 required checks passed.", { exact: true })).toBeVisible();
  await check(page, "booking-hierarchy", "Book room");
  await expect(page.getByText("Lesson complete.", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Next lesson", exact: true }).click();
  await check(page, "slot-recovery", [
    "Keep the room and date",
    "Explain beside the time field and ask for another slot",
  ]);
  await expect(page.getByText("Course complete.", { exact: true })).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => {
    localStorage.setItem("peerswap:ui-theme", "dark");
    window.dispatchEvent(new Event("peerswap:theme-change"));
  });
  await expect(page.locator(".peer-app")).toHaveAttribute("data-peer-theme", "app-dark");
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.getByRole("link", { name: "Find a peer · UI/UX Design", exact: true }).click();
  await expect(page).toHaveURL(/matches\?skill=interface-design/);
  await expect(page.getByRole("textbox", { name: "Skill", exact: true })).toHaveValue(
    "UI/UX Design",
  );
  const mentor = page.getByRole("article").filter({ hasText: "Booking Mentor" });
  await expect(mentor).toBeVisible();
  await expect(page.getByRole("article").filter({ hasText: "Excluded Mentor" })).toHaveCount(0);
  await page.screenshot({ path: join(evidence, "04-peer-assistance.png") });
  await mentor.getByRole("link", { name: "View profile" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Booking Mentor");
  const consent = page.getByRole("main").getByRole("link", { name: "Start a chat", exact: true });
  await expect(consent).toHaveAttribute("href", "/chats?peer=" + peer.uid);
  await consent.click();
  await expect(page.getByRole("button", { name: "Send request", exact: true })).toBeVisible();
  assert.equal(
    (await known.db.collection("chat_requests").count().get()).data().count,
    countBefore,
  );
  assert.deepEqual(await balances(), before);

  await page.evaluate(async () => (await import("/src/lib/firebase.ts")).auth.signOut());
  await expect(page).toHaveURL(/login/);
  await login(page, second);
  await page.goto(origin + programming);
  await expect(page.getByText("0 / 2 lessons completed · 0%", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Continue learning", exact: true })).toHaveCount(0);
  assert.equal((await stored.get()).get("status"), "completed");
  await page.evaluate(async () =>
    (await import("/src/lib/i18n/index.tsx")).i18n.changeLanguage("uz"),
  );
  await expect(
    page.getByRole("heading", { name: "C++ asoslari", exact: true, level: 1 }),
  ).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Mobil navigatsiya" })).toBeVisible();
  await page.getByRole("link", { name: "Zaxirani hisoblash" }).click();
  await expect(page.getByText("Qolgan 13 ta qo‘lqopni chiqarish", { exact: false })).toBeVisible();
  await page.goto(origin + programming);
  await page.getByRole("link", { name: /Hamkor topish · C\+\+/ }).click();
  await expect(page).toHaveURL(/matches\?skill=cpp/);
  await expect(page.getByRole("heading", { name: /mos hamkor topilmadi/i })).toBeVisible();
  for (const route of ["sessions", "subscription"]) {
    await page.goto(origin + "/" + route);
    await expect(
      page.getByRole("heading", { name: "Bu bo‘lim hozircha mavjud emas" }),
    ).toBeVisible();
  }
  for (const port of [8187, 9197, 5187]) assert.ok(apiResponse.has("http://127.0.0.1:" + port));
  for (const callable of [
    "getLearningSession",
    "enrollLearningCourse",
    "beginVerifiedLearningAttempt",
    "submitVerifiedLearningAttempt",
  ]) {
    assert.ok(apiResponse.has("/demo-peerswap-chat-ui/us-central1/" + callable), callable);
  }
  assert.deepEqual(outward, []);
});
