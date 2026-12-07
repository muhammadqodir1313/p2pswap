import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import AxeBuilder from "@axe-core/playwright";
import { chromium, expect } from "@playwright/test";
import { cppAnswers } from "../functions/lib/learning/expanded/cpp.js";
import { invokeLearning, learningFixture } from "../test/learning-emulator-fixture.mjs";

const origin = "http://127.0.0.1:3000";
const pathUrl = (id = "cpp", search = "") =>
  origin + "/learn/paths/" + id + "-foundations" + search;
const cppRelease = "cpp-fundamentals-v2";
const firstTitle = "Dastur nima qiladi?";
const paths = [
  ["cpp", 20, "02-cpp-light"],
  ["python", 20, "04-python"],
  ["web", 20, "05-web"],
  ["design", 15, "06-design"],
  ["sql", 15, "07-sql"],
  ["marketing", 15, "08-marketing"],
];

async function login(page, user) {
  await page.goto(origin + "/login");
  await page.locator("#email").fill(user.email);
  await page.locator("#password").fill(user.password);
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/dashboard/);
}

async function verify(actor, release, id, answer, revision = id + "-v1") {
  const { generation } = (await invokeLearning("getLearningSession", {}, actor)).result;
  const activityId = release === cppRelease ? id + "-check" : id;
  const issue = () =>
    invokeLearning(
      "beginVerifiedLearningAttempt",
      {
        generation,
        courseReleaseId: release,
        activityId,
        activityVersionId: activityId + "-v1",
        lessonRevisionId: revision,
      },
      actor,
    );
  let ticket = await issue();
  if (ticket.error?.details?.reason === "quota") {
    // Cross the next fixed-window boundary without changing the attempt policy.
    await delay(60_600 - (Date.now() % 60_000));
    ticket = await issue();
  }
  assert.ok(
    ticket.result,
    `${activityId}: ${ticket.error?.status} / ${ticket.error?.details?.reason}`,
  );
  const { attemptToken } = ticket.result;
  assert.equal(
    (await invokeLearning("submitVerifiedLearningAttempt", { attemptToken, answer }, actor)).result
      .outcome,
    "passed",
  );
}

test("verified Learning Journey renders every path, remains title-free and keeps previews read-only", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  const learner = await fixture.learner({ profile: { first_name: "Journey Learner" } });
  const other = await fixture.learner({ profile: { first_name: "Another Learner" } });
  const ineligible = await fixture.learner({ capability: false });
  await fixture.learner({
    profile: {
      first_name: "Journey Design Peer",
      teach: ["UI/UX Dizayn"],
      spokenLanguages: ["English"],
    },
  });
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
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  const evidence = join(process.env.QA_RESULTS, "screenshots");
  await mkdir(evidence, { recursive: true });
  const shot = (name) => page.screenshot({ path: join(evidence, name + ".png") });
  const diagnostic = {};
  const lessonBodies = new Set();
  page.on("request", (request) => {
    const { pathname } = new URL(request.url());
    if (/\/content\/expanded\/(cpp|python|web|design|sql|marketing)\.ts$/.test(pathname)) {
      lessonBodies.add(pathname);
    }
  });
  const map = page.getByRole("region", { name: "O‘quv yo‘li", exact: true });
  const nodes = map.locator(".journey-node");
  const header = page.locator(".journey-header");
  const first = map.getByRole("button", { name: new RegExp(firstTitle.replace("?", "\\?")) });
  const preview = page.getByRole("dialog", { name: firstTitle });
  const audit = async (selector) => {
    const result = await new AxeBuilder({ page })
      .include(selector)
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    assert.deepEqual(
      result.violations.map(({ id, nodes }) => ({
        id,
        targets: nodes.map(({ target }) => target),
      })),
      [],
    );
  };
  const theme = async (dark) => {
    await page.evaluate(
      (mode) => {
        localStorage.setItem("peerswap:ui-theme", mode);
        window.dispatchEvent(new Event("peerswap:theme-change"));
      },
      dark ? "dark" : "light",
    );
    await expect(page.locator(".peer-app")).toHaveAttribute(
      "data-peer-theme",
      dark ? "app-dark" : "app-light",
    );
  };
  const noHorizontalOverflow = () =>
    page.evaluate(
      () =>
        document.documentElement.scrollWidth <= innerWidth &&
        document.body.scrollWidth <= innerWidth,
    );

  await login(page, learner);
  for (const [id, count, name] of paths) {
    const loaded = performance.now();
    await page.goto(pathUrl(id));
    await expect(nodes).toHaveCount(count);
    diagnostic[id + "MapDomMs"] = Math.round(performance.now() - loaded);
    await expect(map.locator(".journey-module")).toHaveCount(5);
    await expect(
      header.getByRole("link", { name: "O‘rganishni boshlash", exact: true }),
    ).toBeVisible();
    diagnostic[id + "JourneyReadyMs"] = Math.round(performance.now() - loaded);
    assert.ok(
      await nodes.evaluateAll((elements) =>
        elements.every(
          (element) =>
            element.textContent.trim() === "" &&
            element.getAttribute("aria-label").match(/^\d+-dars, /),
        ),
      ),
    );
    assert.ok(await noHorizontalOverflow());
    await shot(name);
    if (id === "design") {
      await page.getByRole("link", { name: "Hamkor topish · UI/UX Design" }).click();
      const { pathname, searchParams } = new URL(page.url());
      assert.equal(pathname, "/matches");
      assert.equal(searchParams.get("from"), "design-foundations");
      assert.ok(searchParams.has("skill"));
      await expect(page.getByRole("link", { name: "O‘rganishga qaytish" })).toBeVisible();
      await shot("17-find-peer");
      await page.getByRole("link", { name: "O‘rganishga qaytish" }).click();
      await expect(nodes).toHaveCount(count);
    }
  }
  assert.equal(lessonBodies.size, 0, "The path map must not load lesson bodies.");
  const warmStart = performance.now();
  await page.goto(pathUrl());
  await expect(nodes).toHaveCount(20);
  diagnostic.cppWarmMapDomMs = Math.round(performance.now() - warmStart);
  await expect(first).toBeVisible();
  await expect(map.getByText(firstTitle, { exact: true })).toHaveCount(0);
  await expect(map.getByRole("heading", { name: "Dasturlashni boshlash" })).toBeVisible();
  await audit(".journey");
  await shot("16-context-sidebar");
  await theme(true);
  await shot("03-cpp-dark");
  await audit(".journey");
  await theme(false);
  await first.focus();
  await page.keyboard.press("Enter");
  await expect(preview).toBeVisible();
  await expect(preview.getByText(/Taxminiy vaqt/)).toBeVisible();
  await expect(preview.getByText("Majburiy topshiriq")).toBeVisible();
  await shot("09-desktop-preview");
  assert.ok([...lessonBodies].some((pathname) => pathname.endsWith("/cpp.ts")));
  await audit(".journey-preview");
  assert.ok(
    (await fixture.db.collection("profiles/" + learner.uid + "/learning_enrollments").get()).empty,
  );
  await page.keyboard.press("Escape");
  await expect(preview).toHaveCount(0);
  await expect(first).toBeFocused();
  await header.getByRole("button", { name: "Keyingi darsni topish" }).click();
  await expect(first).toBeFocused();
  await page.getByRole("button", { name: "Yo‘ldagi kurslar", exact: true }).click();
  await expect(
    page.locator(".learning-outline").getByRole("link", { name: firstTitle }),
  ).toBeVisible();
  await expect(map).toHaveCount(0);
  await shot("13-curriculum");
  await page.getByRole("button", { name: "O‘quv yo‘li", exact: true }).click();
  await expect(first).toBeVisible();

  for (const width of [320, 390, 768, 1024, 1440, 1728]) {
    await page.setViewportSize({ width, height: width === 320 ? 460 : 844 });
    assert.ok(await noHorizontalOverflow(), width + " has horizontal overflow");
    await expect
      .poll(
        async () => {
          const rect = await nodes.last().boundingBox();
          return Boolean(rect && rect.width >= 44 && rect.height >= 44);
        },
        { message: width + " has small node targets" },
      )
      .toBe(true);
    await nodes.last().focus();
    await nodes.last().scrollIntoViewIfNeeded();
    await expect(nodes.last()).toBeInViewport();
    if (width < 1024) {
      const dock = page.locator(".peer-bottom-nav");
      await expect(dock).toBeVisible();
      assert.ok(
        await nodes.last().evaluate((node) => {
          const dock = document.querySelector(".peer-bottom-nav");
          return node.getBoundingClientRect().bottom <= dock.getBoundingClientRect().top;
        }),
        width + " has overlap with the dock",
      );
    }
    await page.evaluate(() => window.scrollTo(0, 0));
  }
  await page.setViewportSize({ width: 390, height: 744 });
  await expect(page.locator(".peer-bottom-nav")).toBeVisible();
  await shot("10-mobile-light");
  await map.locator(".journey-module").first().scrollIntoViewIfNeeded();
  await shot("23-mobile-flow");
  await page.evaluate(() => window.scrollTo(0, 0));
  await theme(true);
  await shot("11-mobile-dark");
  await first.click();
  await expect(preview).toHaveClass(/journey-preview-sheet/);
  await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { bottom: 34, bottomMax: 34 } });
  await expect(preview).toHaveCSS("padding-bottom", "51px");
  await shot("12-mobile-preview");
  await audit(".journey-preview");
  await theme(false);
  await expect(preview).toBeVisible();
  await expect(preview).toHaveAttribute("data-peer-theme", "app-light");
  await page.keyboard.press("Escape");
  await expect(first).toBeFocused();
  await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { bottom: 0, bottomMax: 0 } });
  await page.setViewportSize({ width: 1440, height: 900 });
  // Model 200% reflow with the corresponding layout viewport and pixel ratio.
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: 720,
    height: 450,
    deviceScaleFactor: 2,
    mobile: false,
  });
  await expect.poll(() => page.evaluate(() => [innerWidth, devicePixelRatio])).toEqual([720, 2]);
  assert.ok(await noHorizontalOverflow());
  await nodes.last().scrollIntoViewIfNeeded();
  await expect(nodes.last()).toBeInViewport();
  await cdp.send("Emulation.clearDeviceMetricsOverride");
  await page.setViewportSize({ width: 390, height: 420 });
  await page.goto(origin + "/learn/courses/cpp-fundamentals/lessons/cpp-output");
  const input = page
    .getByRole("region", { name: "Chiqishni oldindan ayting" })
    .getByRole("textbox");
  await input.focus();
  await input.scrollIntoViewIfNeeded();
  await expect(input).toBeFocused();
  await expect
    .poll(() =>
      input.evaluate((field) => {
        const dock = document.querySelector(".peer-bottom-nav").getBoundingClientRect();
        const rect = field.getBoundingClientRect();
        return rect.top >= 0 && rect.bottom <= Math.min(dock.top, innerHeight);
      }),
    )
    .toBe(true);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(pathUrl());
  await expect(page.getByRole("button", { name: "O‘quv yo‘li", exact: true })).toBeVisible();
  await shot("18-uzbek");
  await expect(first).toBeVisible();

  await header.getByRole("link", { name: "O‘rganishni boshlash", exact: true }).click();
  await expect(page).toHaveURL(/release=cpp-fundamentals-v2/);
  await page
    .getByRole("region", { name: "Tekshiriladigan topshiriqlar" })
    .getByRole("button", { name: "O‘rganishni boshlash", exact: true })
    .click();
  await expect(page.getByRole("button", { name: "Javobni tekshirish", exact: true })).toBeVisible();
  const answerForm = page.locator("#verified-cpp-programming-check");
  assert.ok(await answerForm.count());
  const outOfOrder = Object.keys(cppAnswers)[1];
  assert.notEqual(outOfOrder, "cpp-programming");
  await verify(learner, cppRelease, outOfOrder, cppAnswers[outOfOrder]);
  await page.getByRole("link", { name: "O‘quv yo‘liga qaytish" }).click();
  await expect(first).toHaveAttribute("aria-current", "step");
  await expect(map.locator('.journey-node[data-state-kind="verified"]')).toHaveCount(1);
  await expect(map.locator('.journey-connector[data-verified="true"]')).toHaveCount(0);
  await expect(header).toContainText("20 ta darsdan 1 tasi tasdiqlangan");
  await shot("14-verified-progress");
  await page.reload();
  await expect(header.getByRole("link", { name: "O‘rganishni davom ettirish" })).toHaveAttribute(
    "href",
    /cpp-programming.*release=cpp-fundamentals-v2/,
  );
  await shot("15-resume");
  await map.locator('.journey-node[data-state-kind="verified"]').click();
  await expect(
    page
      .getByRole("dialog")
      .getByRole("link", { name: /^Darsni (takrorlash|ko‘rib chiqish|qayta ko‘rish)$/ }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  const firstModule = Object.keys(cppAnswers)
    .slice(0, 4)
    .filter((id) => id !== outOfOrder);
  for (const id of firstModule) await verify(learner, cppRelease, id, cppAnswers[id]);
  await page.reload();
  await expect(map.getByText("Modul yakunlandi", { exact: true })).toHaveCount(1);
  await shot("20-complete-module");

  const sessionEndpoint = "**/demo-peerswap-chat-ui/us-central1/getLearningSession";
  await page.route(sessionEndpoint, (route) => route.abort());
  await page.reload();
  await expect(header.getByText("O‘rganish natijalarini yuklab bo‘lmadi.")).toBeVisible();
  await expect(map.locator('.journey-node[data-state-kind="verified"]')).toHaveCount(0);
  await expect(map.locator(".journey-node[data-recommended]")).toHaveCount(0);
  await page.unroute(sessionEndpoint);
  await header.getByRole("button", { name: "Qayta urinib ko‘rish" }).click();
  await expect(header).toContainText("20 ta darsdan 4 tasi tasdiqlangan");
  await header.getByRole("link", { name: "O‘rganishni davom ettirish" }).click();
  await expect(page).toHaveURL(/cpp-input.*release=cpp-fundamentals-v2.*#verified-cpp-input-check/);
  await page.getByRole("link", { name: "O‘quv yo‘liga qaytish" }).click();
  for (const id of Object.keys(cppAnswers).slice(4)) {
    await verify(learner, cppRelease, id, cppAnswers[id]);
  }
  await page.reload();
  await expect(header).toContainText("20 ta darsdan 20 tasi tasdiqlangan");
  await expect(
    header.getByRole("link", { name: /^Darsni (takrorlash|ko‘rib chiqish|qayta ko‘rish)$/ }),
  ).toBeVisible();
  await expect(map.getByText("Modul yakunlandi", { exact: true })).toHaveCount(5);
  await shot("21-complete-path");

  await page.locator(".peer-sidebar").getByRole("button", { name: "Chiqish" }).click();
  await expect(page).toHaveURL(/login/);
  await login(page, other);
  await page.goto(pathUrl());
  await expect(header).toContainText("20 ta darsdan 0 tasi tasdiqlangan");
  await expect(map.locator('.journey-node[data-state-kind="verified"]')).toHaveCount(0);

  const legacy = "cpp-fundamentals-v1";
  const oldRelease = fixture.db.doc("learning_releases/" + legacy);
  const { generation } = (await invokeLearning("getLearningSession", {}, other)).result;
  assert.equal((await oldRelease.get()).get("status"), "archived");
  await oldRelease.update({ status: "published" });
  try {
    assert.ok(
      (await invokeLearning("enrollLearningCourse", { generation, courseReleaseId: legacy }, other))
        .result,
    );
    await verify(other, legacy, "stock-remaining", "16", "stock-count-v1");
    await verify(other, legacy, "restock-boundary", "at-or-below", "stock-warning-v1");
  } finally {
    await oldRelease.update({ status: "archived" });
  }
  await page.goto(pathUrl("cpp", "?release=cpp-foundations-v1"));
  await expect(header).toContainText("2 ta darsdan 2 tasi tasdiqlangan");
  await expect(
    header.getByRole("link", { name: /^Darsni (takrorlash|ko‘rib chiqish|qayta ko‘rish)$/ }),
  ).toHaveAttribute("href", /release=cpp-fundamentals-v1/);
  await expect(nodes).toHaveCount(2);
  await shot("22-archived-review");

  await page.goto(origin + "/learn");
  await page.getByRole("button", { name: "O‘rganish natijalarini o‘chirish", exact: true }).click();
  await page.getByRole("button", { name: "O‘chirishni tasdiqlash", exact: true }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "O‘rganish natijalari o‘chirildi." }),
  ).toBeVisible();
  await page.goto(pathUrl("cpp", "?release=cpp-foundations-v1"));
  await expect(header).toContainText("2 ta darsdan 0 tasi tasdiqlangan");
  await page.locator(".peer-sidebar").getByRole("button", { name: "Chiqish" }).click();
  await expect(page).toHaveURL(/login/);
  await login(page, ineligible);
  await page.goto(pathUrl());
  await expect(
    page.getByText("Bu hisob uchun tekshiriladigan o‘rganish yoqilmagan."),
  ).toBeVisible();
  await expect(page.locator(".learning-outline a")).toHaveCount(20);
  await expect(map).toHaveCount(0);
  await writeFile(
    join(process.env.QA_RESULTS, "journey-local-timings.json"),
    JSON.stringify(diagnostic, null, 2),
  );
});
