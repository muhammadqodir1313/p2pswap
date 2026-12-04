import assert from "node:assert/strict";
import { test } from "node:test";
import AxeBuilder from "@axe-core/playwright";
import { chromium, expect } from "@playwright/test";
import { learningFixture } from "../test/learning-emulator-fixture.mjs";

const origin = "http://127.0.0.1:3000";
const lesson = "/learn/courses/cpp-expenses/lessons/calculate-expense";
const course = "/learn/courses/cpp-expenses";

async function browserFixture(t) {
  const fixture = await learningFixture();
  const browser = await chromium.launch();
  t.after(async () => {
    await browser.close();
    await fixture.close();
  });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  const outside = [];
  await context.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (
      ["127.0.0.1", "localhost"].includes(url.hostname) ||
      ["data:", "blob:"].includes(url.protocol)
    )
      return route.continue();
    outside.push(url.origin);
    return route.abort();
  });
  return { ...fixture, context, outside, page: await context.newPage() };
}

async function login(page, actor) {
  await page.goto(origin + "/login");
  await page.locator("#email").fill(actor.email);
  await page.locator("#password").fill(actor.password);
  await page.getByRole("button", { name: "Kirish", exact: true }).click();
  await expect(page).toHaveURL(/dashboard/);
}

async function logout(page) {
  await page.evaluate(async () => {
    const { auth } = await import("/src/lib/firebase.ts");
    await auth.signOut();
  });
  await expect(page).toHaveURL(/login/);
}

test("verified progress persists across reload and resume, stays distinct from practice, and resets", async (t) => {
  const { page, context, learner, db, outside } = await browserFixture(t);
  const actor = await learner();
  await login(page, actor);
  await page.goto(origin + course);
  await page.getByRole("button", { name: "Kursga yozilish" }).click();
  await expect(page.getByText("0 / 2 ta majburiy topshiriq tasdiqlandi.")).toBeVisible();
  await page.getByRole("link", { name: "Davom etish", exact: true }).click();
  await expect(page).toHaveURL(/release=cpp-expenses-v2.*#verified-basket-total/);
  const panel = page.getByRole("region", { name: "Tekshiriladigan topshiriqlar" });
  await expect(page.getByText("0 / 2 ta majburiy topshiriq tasdiqlandi.")).toBeVisible();
  await expect(page.getByText(/mashq/i).first()).toBeVisible();
  const stored = db.doc(`profiles/${actor.uid}/learning_enrollments/cpp-expenses-v2`);
  const practice = page.getByRole("region", { name: "Jami xarajatni hisoblang", exact: true });
  await practice.getByRole("textbox").fill("18000");
  await practice.getByRole("textbox").press("Enter");
  await expect(practice.getByRole("status")).toContainText("To‘g‘ri javob");
  assert.deepEqual((await stored.get()).get("verifiedActivityIds"), []);

  const dropped = async (route) => {
    await route.fetch();
    await route.abort("failed");
  };
  await context.route("**/submitVerifiedLearningAttempt", dropped, { times: 1 });
  const basket = panel.locator("#verified-basket-total");
  await basket.getByRole("radio", { name: "Narxni miqdorga ko‘paytirish" }).focus();
  await page.keyboard.press("Space");
  await basket.getByRole("button", { name: "Javobni tekshirtirish" }).click();
  await expect(basket.getByRole("button", { name: "Qayta yuborish" })).toBeEnabled();
  await basket.getByRole("button", { name: "Qayta yuborish" }).click();
  await expect(panel.getByText("1 / 2 ta majburiy topshiriq tasdiqlandi.")).toBeVisible();
  assert.equal(
    (await stored.collection("results").doc("basket-total").get()).get("attemptCount"),
    1,
  );

  await page.goto(origin + "/learn");
  const summary = page.getByRole("region", { name: "O‘rganish natijalarim" });
  await summary.getByRole("link", { name: "Davom etish", exact: true }).first().click();
  await expect(page).toHaveURL(/release=cpp-expenses-v2.*#verified-ticket-output/);
  await page.reload();
  const output = panel.locator("#verified-ticket-output");
  await output.getByRole("textbox", { name: "Chiqarilgan son" }).fill("42000");
  await output.getByRole("button", { name: "Javobni tekshirtirish" }).click();
  await expect(panel.getByText("Kurs yakunlandi.")).toBeVisible();
  await expect(panel.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(panel).toBeVisible();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth > innerWidth))
      .toBe(false);
    const audit = await new AxeBuilder({ page })
      .include(".learning-verified")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    assert.deepEqual(
      audit.violations.map(({ id }) => id),
      [],
    );
  }

  const publication = db.doc("learning_releases/cpp-expenses-v2");
  try {
    await publication.update({ status: "archived" });
    await page.reload();
    await expect(panel.getByText("Arxivdagi kurs nashri.")).toBeVisible();
    await expect(panel.getByText("Kurs yakunlandi.")).toBeVisible();
    await publication.update({ status: "withdrawn" });
    await page.reload();
    await expect(panel.getByText(/Bu nashr yopilgan/)).toBeVisible();
    await expect(panel.getByText("Kurs yakunlandi.")).toBeVisible();
    for (const control of await panel
      .getByRole("button", { name: "Javobni tekshirtirish" })
      .all()) {
      await expect(control).toBeDisabled();
    }
  } finally {
    await publication.update({ status: "published" });
  }

  await page.goto(origin + "/learn");
  await summary.getByRole("button", { name: "O‘rganish natijalarini o‘chirish" }).click();
  await summary.getByRole("button", { name: "O‘chirishni tasdiqlash" }).click();
  const resume = summary.getByRole("button", { name: "O‘chirishni davom ettirish" });
  for (let n = 0; n < 4; n++) {
    await expect(summary.getByText(/o‘chirildi|davom etmoqda/).last()).toBeVisible();
    if (!(await resume.isVisible())) break;
    await resume.click();
  }
  await expect(summary.getByText("O‘rganish natijalari o‘chirildi.")).toBeVisible();
  await expect(summary.getByText("Hali hech bir kursga yozilmagansiz.")).toBeVisible();
  assert.equal((await stored.get()).exists, false);
  assert.deepEqual(outside, []);
});

test("same-browser account switches and same-UID re-login discard private UI during late responses", async (t) => {
  const { page, context, learner, outside } = await browserFixture(t);
  const a = await learner();
  const b = await learner();
  await login(page, a);
  await page.goto(origin + course);
  await page.getByRole("button", { name: "Kursga yozilish" }).click();
  await expect(page.getByRole("link", { name: "Davom etish", exact: true })).toBeVisible();
  let unblock;
  const gate = new Promise((resolve) => {
    unblock = resolve;
  });
  let requested;
  const intercepted = new Promise((resolve) => {
    requested = resolve;
  });
  await context.route(
    "**/getLearningSession",
    async (route) => {
      const response = await route.fetch();
      requested();
      await gate;
      await route.fulfill({ response }).catch(() => undefined);
    },
    { times: 1 },
  );
  try {
    await page.goto(origin + "/learn");
    await intercepted;
    await logout(page);
    await login(page, b);
    await page.goto(origin + "/learn");
    await expect(page.getByText("Hali hech bir kursga yozilmagansiz.")).toBeVisible();
    unblock();
    await expect(page.getByRole("link", { name: "Davom etish", exact: true })).toHaveCount(0);
    await logout(page);
    await login(page, a);
    await page.goto(origin + "/learn");
    const history = page.getByRole("region", { name: "O‘rganish natijalarim" });
    await expect(history.getByText("0 / 2 dars yakunlandi · 0%", { exact: true })).toBeVisible();
    await expect(
      history.getByRole("link", { name: "Davom etish", exact: true }).first(),
    ).toHaveAttribute("href", /release=cpp-expenses-v2/);
    const keys = await page.evaluate(() => ({
      storage: [...Object.keys(localStorage), ...Object.keys(sessionStorage)].filter((x) =>
        /learning/i.test(x),
      ),
    }));
    assert.deepEqual(keys.storage, []);
    assert.deepEqual(outside, []);
  } finally {
    unblock();
  }
});

test("unavailable Functions leave the authored lesson and practice available", async (t) => {
  const { page, context, learner, outside } = await browserFixture(t);
  const actor = await learner();
  await login(page, actor);
  await context.route("**/getLearningSession", (route) => route.abort("failed"));
  await page.goto(origin + lesson);
  await expect(page.getByText(/Tekshiriladigan o‘rganish hozir mavjud emas/)).toBeVisible();
  await expect(
    page.getByRole("region", { name: /Bitta mahsulot uchun hisoblash misoli/ }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Kursga yozilish" })).toHaveCount(0);
  assert.deepEqual(outside, []);
});
