import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { after, test } from "node:test";
import AxeBuilder from "@axe-core/playwright";
import { chromium, expect } from "@playwright/test";

const project = "demo-peerswap-chat-ui";
assert.equal(process.env.GCLOUD_PROJECT, project);
assert.equal(process.env.FIRESTORE_EMULATOR_HOST, "127.0.0.1:8187");
assert.equal(process.env.FIREBASE_AUTH_EMULATOR_HOST, "127.0.0.1:9197");

const require = createRequire(new URL("../functions/package.json", import.meta.url));
const { initializeApp, deleteApp } = require("firebase-admin/app");
const admin = initializeApp({ projectId: project }, "learning-foundation");
const auth = require("firebase-admin/auth").getAuth(admin);
const db = require("firebase-admin/firestore").getFirestore(admin);
after(async () => {
  await db.terminate();
  await deleteApp(admin);
});
const enabled = "http://127.0.0.1:3000";
const disabled = "http://127.0.0.1:3001";
const cpp = "/learn/courses/cpp-expenses";
const design = "/learn/courses/calculator-design";
const cppLesson = cpp + "/lessons/calculate-expense";
const designLesson = design + "/lessons/primary-action";
const courseName = "C++ da xarajatni hisoblash";
const designName = "Hisoblagich interfeysini loyihalash";
const notAllowed =
  /PHASE2_PRIVATE_ASSESSMENT_SENTINEL|PHASE3_PRIVATE_EVALUATOR_SENTINEL|answerKey|hiddenTests/;
const originalCode = (page) =>
  page.getByRole("region", { name: /Bitta mahsulot uchun hisoblash misoli/ });

async function learner(status = "completed") {
  const email = `learning-${randomUUID()}@example.test`;
  const password = randomUUID();
  const { uid } = await auth.createUser({ email, password });
  await db.doc(`profiles/${uid}`).set({
    id: uid,
    first_name: "Dilnoza",
    last_name: "Sinov",
    bio: "Mahalliy sinov profili.",
    teach: ["Dizayn"],
    learn: ["C++"],
    is_active: true,
    is_demo: false,
    plan: "free",
    peercoins: 10,
    onboarding_status: status,
  });
  return { email, password };
}

async function signIn(page, origin, account, landing = /dashboard/) {
  await page.goto(origin + "/login");
  await page.locator("#email").fill(account.email);
  await page.locator("#password").fill(account.password);
  await page.getByRole("button", { name: "Kirish", exact: true }).click();
  await expect(page).toHaveURL(landing);
}

async function guardedBrowser(run) {
  const browser = await chromium.launch();
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const errors = [];
  await context.route("**/*", (route) => {
    const { hostname } = new URL(route.request().url());
    return hostname === "127.0.0.1" || hostname === "localhost" ? route.continue() : route.abort();
  });
  const page = await context.newPage();
  page.on("pageerror", (error) => errors.push(error.message));
  try {
    await run(page);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}

test("learning catalog, independent courses, path, and both lessons render in the app", async () => {
  await guardedBrowser(async (page) => {
    await signIn(page, enabled, await learner());
    await expect(page.getByRole("main").getByRole("link", { name: "O‘rganish" })).toBeVisible();
    await page.getByRole("main").getByRole("link", { name: "O‘rganish" }).click();
    await expect(page.getByRole("heading", { name: "O‘rganish", exact: true })).toBeFocused();
    await page.getByRole("link", { name: /Oddiy xarajat hisoblagichi/ }).click();
    await expect(page.getByRole("heading", { name: "Oddiy xarajat hisoblagichi" })).toBeVisible();
    await expect(
      page
        .getByRole("main")
        .getByRole("listitem")
        .filter({ has: page.getByRole("heading", { level: 3 }) }),
    ).toHaveCount(2);
    await page.getByRole("link", { name: courseName, exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name: courseName })).toBeVisible();
    await page.getByRole("link", { name: "Darsni ochish" }).click();
    await expect(originalCode(page)).toContainText("int jami = narx * soni;");
    await expect(page.getByRole("heading", { name: "Amaliy topshiriq" })).toBeVisible();
    assert.doesNotMatch(await page.locator(".learning").innerHTML(), notAllowed);
    await page.getByRole("link", { name: "Kursga qaytish" }).click();
    await page.getByRole("link", { name: "Katalogga qaytish" }).click();

    const apply = page.getByRole("button", { name: "Qidirish", exact: true });
    const reset = page.getByRole("button", { name: "Filtrlarni tozalash" });
    await page.getByLabel("Toifa", { exact: true }).selectOption("languages");
    await apply.click();
    await expect(
      page.getByRole("status").filter({ hasText: "Bu toifada hozircha ochiq kurs yo‘q." }),
    ).toBeVisible();
    await reset.click();
    await page.getByLabel("Ko‘nikma", { exact: true }).selectOption("interface-design");
    await page.getByLabel("Daraja", { exact: true }).selectOption("advanced");
    await apply.click();
    await expect(
      page.getByRole("status").filter({ hasText: "Qidiruvga mos kurs topilmadi" }),
    ).toBeVisible();
    await reset.click();
    await page.getByLabel("Kurs qidirish", { exact: true }).fill("c plus plus");
    await page.getByLabel("Kurs qidirish", { exact: true }).press("Enter");
    await expect(page.getByRole("link", { name: courseName })).toBeVisible();
    await expect(page.getByRole("link", { name: designName })).toHaveCount(0);
    await expect(page.getByLabel("Kurs qidirish")).toHaveAttribute("maxlength", "80");
    await reset.click();
    await page.getByRole("link", { name: designName }).click();
    const section = page.getByRole("button", { name: /Ekrandagi amallar tartibi/ });
    await section.focus();
    await page.keyboard.press("Enter");
    await expect(section).toHaveAttribute("aria-expanded", "false");
    await page.keyboard.press("Space");
    await expect(section).toHaveAttribute("aria-expanded", "true");
    await page.getByRole("link", { name: "Darsni ochish" }).click();
    await expect(
      page.getByRole("heading", { name: "Asosiy amalni ajratib ko‘rsatish" }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Amaliy topshiriq" })).toBeVisible();
    await expect(
      page.getByRole("region", { name: "Eskizingizni tekshiring" }).getByRole("textbox"),
    ).toBeVisible();
    await page.goto(enabled + cpp + "/lessons/unknown");
    await expect(page.getByRole("heading", { name: "Bu dars hozircha mavjud emas" })).toBeVisible();
    await page.goto(enabled + "/learn/courses/unknown");
    await expect(page.getByRole("heading", { name: "Bu kurs hozircha mavjud emas" })).toBeVisible();
    await page.goto(enabled + "/learn/paths/unknown");
    await expect(
      page.getByRole("heading", { name: "Bu o‘rganish yo‘li mavjud emas" }),
    ).toBeVisible();
  });
});

test("every learning entry obeys the preview gate, auth, and onboarding", async () => {
  await guardedBrowser(async (page) => {
    const pathSet = ["/learn", "/learn/catalog", "/learn/paths/expense-calculator", cpp, cppLesson];
    const publicHtml = await (await page.request.get(enabled + cppLesson)).text();
    assert.doesNotMatch(publicHtml, /int jami = narx|PHASE2_PRIVATE_ASSESSMENT_SENTINEL/);
    for (const path of pathSet) {
      await page.goto(enabled + path);
      await expect(page).toHaveURL(/\/login$/);
    }
    const pending = await learner("pending");
    await signIn(page, enabled, pending, /onboarding/);
    await page.goto(enabled + cppLesson);
    await expect(page).toHaveURL(/\/onboarding$/);

    await signIn(page, disabled, await learner());
    await expect(page.getByRole("link", { name: "O‘rganish", exact: true })).toHaveCount(0);
    for (const path of pathSet) {
      await page.goto(disabled + path);
      await expect(page).toHaveURL(/\/dashboard$/);
      await expect(page.locator(".learning")).toHaveCount(0);
    }
  });
});

test("lesson loading failure, retry, viewport, keyboard focus and WCAG checks", async () => {
  await guardedBrowser(async (page) => {
    await signIn(page, enabled, await learner());
    const lessonModule = "**/src/features/learning/content/lessons/calculate-expense-v2.ts";
    // An incompatible revision is a candidate release error. No fixture content may render.
    await page.route(lessonModule, (route) =>
      route.fulfill({
        contentType: "text/javascript",
        body: 'export default { schemaVersion: 1, revisionId: "calculate-expense-v2", locales: { uz: [{ id: "bad", version: 1, type: "unsupported", text: "PHASE2_PRIVATE_ASSESSMENT_SENTINEL" }] } };',
      }),
    );
    await page.goto(enabled + cppLesson);
    await expect(page.getByRole("alert").filter({ hasText: "Material yuklanmadi" })).toBeVisible();
    assert.doesNotMatch(await page.locator(".learning").innerHTML(), notAllowed);
    await page.unroute(lessonModule);
    await page.getByRole("button", { name: "Qayta urinib ko‘rish" }).click();
    await expect(originalCode(page)).toBeVisible();

    const artifactDir = process.env.LEARNING_QA_ARTIFACTS;
    if (artifactDir) await mkdir(artifactDir, { recursive: true });
    for (const [width, height] of [
      [390, 844],
      [768, 1024],
      [1440, 900],
    ]) {
      await page.setViewportSize({ width, height });
      for (const [path, title] of [
        ["/learn", "O‘rganish"],
        ["/learn/catalog?category=ai-data", "Kurslar katalogi"],
        [cppLesson, "Narx, miqdor va jami xarajat"],
        [designLesson, "Asosiy amalni ajratib ko‘rsatish"],
      ]) {
        await page.goto(enabled + path);
        await expect(
          page.getByRole("heading", { level: 1, name: title, exact: true }),
        ).toBeFocused();
        if (path === cppLesson) {
          await expect(originalCode(page)).toBeVisible();
          await expect(
            page.getByRole("region", { name: "Dastur natijasini taxmin qiling" }),
          ).toBeVisible();
        }
        if (path === designLesson)
          await expect(page.getByRole("heading", { name: "Amaliy topshiriq" })).toBeVisible();
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        assert.equal(
          await page.locator(".learning").evaluate((node) =>
            node.getAnimations({ subtree: true }).some((animation) => {
              if (animation.playState !== "running") return false;
              return !(
                animation instanceof CSSTransition &&
                /^(color|background-color|border-.*color|opacity)$/.test(
                  animation.transitionProperty,
                )
              );
            }),
          ),
          false,
        );
        const axe = await new AxeBuilder({ page })
          .include(".learning")
          .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
          .analyze();
        assert.deepEqual(
          axe.violations.map((item) => ({
            id: item.id,
            nodes: item.nodes.map((node) => node.target),
          })),
          [],
        );
        if (artifactDir && (path === "/learn" || path === cppLesson)) {
          await page.screenshot({
            path: join(artifactDir, `${path === "/learn" ? "home" : "cpp"}-${width}.png`),
            fullPage: true,
          });
        }
      }
    }
    await page.goto(enabled + cppLesson);
    await expect(page.getByRole("heading", { name: "Narx, miqdor va jami xarajat" })).toBeFocused();
    await expect(originalCode(page)).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("region", { name: /Bitta mahsulot uchun hisoblash misoli/ }),
    ).toBeFocused();
    assert.equal(
      await originalCode(page).evaluate((node) => getComputedStyle(node).outlineStyle),
      "solid",
    );
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole("button", { name: /Ko‘proq|Yana|Boshqa/ }).click();
    await expect(
      page.getByRole("dialog").getByRole("link", { name: "O‘rganish", exact: true }),
    ).toHaveAttribute("aria-current", "page");
  });
});

test("C++ practice distinguishes invalid input, authored feedback, hints and a retry", async () => {
  await guardedBrowser(async (page) => {
    await signIn(page, enabled, await learner());
    await page.goto(enabled + cppLesson);

    const output = page.getByRole("region", {
      name: "Dastur natijasini taxmin qiling",
      exact: true,
    });
    const answer = output.getByRole("textbox");
    const feedback = output.getByRole("status");
    const check = output.getByRole("button", { name: "Javobni tekshirish" });
    await expect(output.getByText("Mustaqil mashq", { exact: true })).toBeVisible();
    await expect(feedback).toBeEmpty();
    await output.getByRole("button", { name: "Yo‘l-yo‘riqni ko‘rish" }).click();
    await expect(output.getByRole("listitem")).toHaveCount(1);
    await expect(feedback).toBeEmpty();
    await output.getByRole("button", { name: "Keyingi yo‘l-yo‘riq" }).press("Enter");
    await expect(output.getByRole("listitem")).toHaveCount(2);
    await expect(output.getByRole("button", { name: "Keyingi yo‘l-yo‘riq" })).toBeDisabled();

    await answer.fill("6500, 26000");
    await answer.press("Enter");
    await expect(answer).toHaveAttribute("aria-invalid", "true");
    await expect(feedback).toContainText("Ikki butun son orasida");
    const feedbackId = await feedback.getAttribute("id");
    const description = await answer.getAttribute("aria-describedby");
    assert.ok(description.split(/\s+/).includes(feedbackId));

    await answer.fill("6500 4");
    await expect(answer).not.toHaveAttribute("aria-invalid", "true");
    await check.press("Enter");
    await expect(feedback).toContainText("Javob noto‘g‘ri");
    await expect(check).toBeDisabled();
    await output.getByRole("button", { name: "Qayta urinish" }).press("Enter");
    await expect(answer).toBeFocused();
    await expect(answer).toHaveValue("6500 4");
    await expect(output.getByRole("listitem")).toHaveCount(2);
    await answer.fill("6500 26000");
    await answer.press("Enter");
    await expect(feedback).toContainText("To‘g‘ri javob");

    const arithmetic = page.getByRole("region", { name: "Jami xarajatni hisoblang", exact: true });
    await arithmetic.getByRole("textbox").fill("18000");
    await arithmetic.getByRole("textbox").press("Enter");
    await expect(arithmetic.getByRole("status")).toContainText("To‘g‘ri javob");
    const validation = page.getByRole("region", { name: "Miqdorni tekshiring", exact: true });
    await validation.getByRole("combobox").selectOption("ask-correction");
    await validation.getByRole("button", { name: "Javobni tekshirish" }).click();
    await expect(validation.getByRole("status")).toContainText("To‘g‘ri javob");
    assert.doesNotMatch(await page.locator(".learning").innerHTML(), notAllowed);
  });
});

test("design activities support keyboard choice, exact multi-select and account-scoped reflection", async () => {
  await guardedBrowser(async (page) => {
    await signIn(page, enabled, await learner());
    await page.goto(enabled + designLesson);
    const single = page.getByRole("region", { name: "Asosiy amalga nom bering", exact: true });
    const first = single.getByRole("radio", { name: "Davom etish" });
    const second = single.getByRole("radio", { name: "Jami xarajatni hisoblash" });
    await first.press("Space");
    await first.press("ArrowDown");
    await expect(first).not.toBeChecked();
    await expect(second).toBeChecked();
    await expect(second).toBeFocused();
    await single.getByRole("button", { name: "Javobni tekshirish" }).press("Enter");
    await expect(single.getByRole("status")).toContainText("To‘g‘ri javob");

    const multi = page.getByRole("region", { name: "Rangsiz ekranni tekshiring", exact: true });
    const label = multi.getByRole("checkbox", { name: "Tugmada bajariladigan amalni aniq yozish" });
    const position = multi.getByRole("checkbox", { name: /Tugmani narx va miqdor/ });
    const check = multi.getByRole("button", { name: "Javobni tekshirish" });
    await position.press("Space");
    await check.press("Enter");
    await expect(multi.getByRole("status")).toContainText("Javob noto‘g‘ri");
    await label.press("Space");
    await check.press("Enter");
    await expect(multi.getByRole("status")).toContainText("To‘g‘ri javob");

    const reflection = page.getByRole("region", { name: "Eskizingizni tekshiring", exact: true });
    const draft = reflection.getByRole("textbox");
    const marker = "PHASE3_LOCAL_REFLECTION_7b41";
    const transfers = [];
    page.on("request", (request) => {
      if (request.url().includes(marker) || request.postData()?.includes(marker)) {
        transfers.push(new URL(request.url()).pathname);
      }
    });
    await expect(reflection.getByText("O‘zingiz belgilaysiz", { exact: true })).toBeVisible();
    await expect(draft).toHaveAttribute("maxlength", "300");
    await draft.fill(marker);
    await reflection.getByRole("button", { name: "Bajardim deb belgilash" }).press("Enter");
    await expect(reflection.getByRole("status")).toContainText("Bajardim deb belgilandi");
    await expect(reflection.getByRole("status")).not.toContainText("To‘g‘ri javob");
    await expect(draft).toHaveValue(marker);
    const persisted = await page.evaluate(
      (marker) =>
        [localStorage, sessionStorage].some((storage) =>
          Object.values(storage).some((value) => String(value).includes(marker)),
        ),
      marker,
    );
    assert.equal(persisted, false);

    await page.getByRole("button", { name: "Chiqish", exact: true }).click();
    await expect(page).toHaveURL(/^http:\/\/127\.0\.0\.1:3000\/(?:login)?$/);
    await page.goto(enabled + designLesson);
    await expect(page).toHaveURL(/\/login$/);
    await signIn(page, enabled, await learner());
    await page.goto(enabled + designLesson);
    await expect(draft).toHaveValue("");
    await expect(reflection.getByRole("status")).toBeEmpty();
    assert.deepEqual(transfers, []);
  });
});
