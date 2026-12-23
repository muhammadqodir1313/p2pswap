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
import { networksAnswers } from "../functions/lib/learning/expanded/networks.js";
import { cyberAnswers } from "../functions/lib/learning/expanded/cyber.js";
import { dsaAnswers } from "../functions/lib/learning/expanded/dsa.js";
import { promptAnswers } from "../functions/lib/learning/expanded/prompt.js";
import { pmAnswers } from "../functions/lib/learning/expanded/pm.js";
import { physicsAnswers } from "../functions/lib/learning/expanded/physics.js";
import { chemistryAnswers } from "../functions/lib/learning/expanded/chemistry.js";

const root = "http://127.0.0.1:3000";
const curricula = [
  ["cpp", "C++ asoslari", 20],
  ["python", "Python asoslari", 20],
  ["web", "HTML va CSS asoslari", 20],
  ["design", "Interfeys dizayni asoslari", 15],
  ["sql", "SQL asoslari", 15],
  ["marketing", "Raqamli marketing asoslari", 15],
  ["networks", "Kompyuter tarmoqlari asoslari", 20],
  ["dsa", "Ma’lumotlar tuzilmalari va algoritmlar", 15],
  ["prompt", "Prompt muhandisligi asoslari", 15],
  ["pm", "Loyiha boshqaruvi asoslari", 15],
  ["physics", "Fizika asoslari", 15],
  ["chemistry", "Kimyo asoslari", 15],
];
const path = (id) => root + "/learn/paths/" + id + "-foundations";
const lesson = (course, id) => root + "/learn/courses/" + course + "/lessons/" + id;
const draft = (page) =>
  page.getByRole("dialog").getByRole("textbox", { name: "Tanishtiruv xabari", exact: true });

async function signIn(page, user) {
  await page.goto(root + "/login");
  await page.locator("#email").fill(user.email);
  await page.locator("#password").fill(user.password);
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/dashboard/);
  await expect(page.locator(".peer-app")).toBeVisible({ timeout: 14000 });
}

async function start(page) {
  const panel = page.getByRole("region", { name: "Tekshiriladigan topshiriqlar" });
  await panel.getByRole("button", { name: "O‘rganishni boshlash", exact: true }).click();
  await panel.getByRole("link", { name: "Davom etish", exact: true }).click();
}

async function submit(page, id, answer, outcome = "passed") {
  const question = page.locator("#verified-" + id + "-check");
  await question.getByRole("radio").nth(["a", "b", "c"].indexOf(answer)).check();
  await question.getByRole("button", { name: "Javobni tekshirish", exact: true }).click();
  await expect(question.getByRole("status")).toContainText(
    outcome === "passed" ? "Natija tasdiqlandi." : "Qayta urinishdan avval har bir javobni",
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
  await expect(page.getByRole("heading", { name: "Mening ta’limim", exact: true })).toBeVisible({
    timeout: 14000,
  });
  await expect(page.getByText("Hali hech bir kursga yozilmagansiz.")).toBeVisible();
  await seededHistory(fixture, learner);
  const catalogStarted = performance.now();
  await page.getByRole("link", { name: "Kurslarni ko‘rish", exact: true }).click();
  const paths = page.getByRole("region", { name: "O‘rganish yo‘llari" });
  for (const [id, label, count] of curricula) {
    await expect(paths.getByRole("link", { name: label, exact: true })).toBeVisible();
    const item = paths
      .locator("li.learning-course")
      .filter({ has: page.getByRole("link", { name: label, exact: true }) });
    await expect(item.getByText(count + " dars", { exact: true })).toBeVisible();
    await expect(
      item.getByText((id === "networks" ? 6 : 5) + " bo‘lim", { exact: true }),
    ).toBeVisible();
    await expect(item.getByText("O‘zbekcha va inglizcha", { exact: true })).toBeVisible();
  }
  timing.catalogReadyMs = Math.round(performance.now() - catalogStarted);
  await screenshot("02-expanded-catalog", true);
  await page.getByLabel("Toifa").selectOption("design");
  await page.getByRole("button", { name: "Qidirish", exact: true }).click();
  await expect(paths.getByRole("link", { name: "C++ asoslari", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Filtrlarni tozalash", exact: true }).click();
  await page.getByRole("searchbox").fill("Python asoslari");
  await page.getByRole("button", { name: "Qidirish", exact: true }).click();
  await expect(paths.getByRole("link", { name: "Python asoslari", exact: true })).toBeVisible();
  await expect(paths.getByRole("link", { name: "C++ asoslari", exact: true })).toHaveCount(0);
  for (const [id, label, count] of curricula) {
    await page.goto(path(id));
    await expect(page.getByRole("heading", { level: 1, name: label })).toBeVisible();
    await expect(page.locator(".learning-outline button[aria-expanded]")).toHaveCount(
      id === "networks" ? 6 : 5,
    );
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
  await expect(page.getByText("Dars yakunlandi.", { exact: true })).toBeVisible();
  timing.verifiedProgressMs = Math.round(performance.now() - saveStarted);
  await page.reload();
  await expect(page.getByText("Dars yakunlandi.", { exact: true })).toBeVisible();
  await page.goto(root + "/dashboard");
  await page.getByRole("link", { name: "Davom etish", exact: true }).click();
  await expect(page).toHaveURL(/cpp-structure.*release=cpp-fundamentals-v2/);
  const lessonStarted = performance.now();
  await page.goto(lesson("cpp-fundamentals", "cpp-output"));
  await expect(page.locator(".learning-reading code").first()).toBeVisible();
  timing.lessonReadyMs = Math.round(performance.now() - lessonStarted);
  const prediction = page.getByRole("region", { name: "Chiqishni oldindan ayting" });
  await prediction.getByRole("textbox").fill("11");
  await prediction.getByRole("button", { name: "Javobni tekshirish", exact: true }).click();
  await expect(prediction.getByRole("status")).toContainText(/Noto‘g‘ri javob|Javob noto‘g‘ri/);
  await prediction.getByRole("button", { name: "Mashqni boshidan boshlash" }).click();
  await expect(prediction.getByRole("textbox")).toBeEmpty();
  await prediction.getByRole("textbox").fill("12");
  const practiceStarted = performance.now();
  await prediction.getByRole("button", { name: "Javobni tekshirish", exact: true }).click();
  await expect(prediction.getByRole("status")).toContainText("To‘g‘ri javob");
  timing.practiceFeedbackMs = Math.round(performance.now() - practiceStarted);
  await screenshot("04-programming-workspace", true);

  await page.goto(path("web"));
  await start(page);
  await page.goto(lesson("web-fundamentals", "web-document"));
  const order = page.getByRole("region", { name: "Hujjat tuzilishini tartiblang" });
  await order.getByRole("button", { name: "Javobni tekshirish", exact: true }).click();
  await expect(order.getByRole("status")).toContainText(/Noto‘g‘ri javob|Javob noto‘g‘ri/);
  const move = order.getByRole("button", { name: "Pastga siljitish · body · sahifa mazmuni" });
  await move.focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("Space");
  await order.getByRole("button", { name: "Javobni tekshirish", exact: true }).click();
  await expect(order.getByRole("status")).toContainText("To‘g‘ri javob");
  assert.equal(await page.locator(".learning-reading iframe, .learning-reading script").count(), 0);
  await submit(page, "web-document", webAnswers["web-document"]);

  await page.goto(path("sql"));
  await start(page);
  await page.goto(lesson("sql-fundamentals", "sql-select"));
  const select = page.getByRole("region", { name: "So‘rovga mos ustunlarni ajrating" });
  await select.getByRole("checkbox", { name: "copies · nusxalar", exact: true }).check();
  await select.getByRole("checkbox", { name: "title · nom", exact: true }).check();
  await select.getByRole("button", { name: "Javobni tekshirish", exact: true }).click();
  await expect(select.getByRole("status")).toContainText("To‘g‘ri javob");
  await submit(page, "sql-select", sqlAnswers["sql-select"]);

  await page.goto(path("design"));
  await start(page);
  await expect(page.getByRole("table")).toBeVisible();
  await submit(page, "design-ui-ux", designAnswers["design-ui-ux"]);
  await screenshot("06-interface-design", true);
  await page.getByRole("link", { name: "Hamkor topish · UI/UX Design", exact: true }).click();
  await expect(
    page.getByRole("textbox", { name: "O‘rgatiladigan ko‘nikma", exact: true }),
  ).toHaveValue("UI/UX Design");
  const card = page.getByRole("article").filter({ hasText: "Design Mentor" });
  await expect(card).toBeVisible();
  await expect(page.getByRole("article").filter({ hasText: "Blocked Mentor" })).toHaveCount(0);
  await screenshot("08-hybrid-assistance", true);
  await card.getByRole("link", { name: "Profilni ko‘rish" }).click();
  await page.getByRole("main").getByRole("link", { name: "Chat qilish" }).click();
  await expect(draft(page)).toHaveValue("");
  await page.getByRole("button", { name: "O‘rganish uchun tanishuv matnini qo‘shish" }).click();
  await expect(draft(page)).toHaveValue(/UI\/UX Design/);
  await expect(draft(page)).toBeFocused();
  await draft(page).fill("Can we discuss visual hierarchy?");
  await expect(draft(page)).toHaveValue("Can we discuss visual hierarchy?");
  assert.equal(await requests(), startingRequests);
  assert.equal(await points(), startingPoints);
  await page.goto(root + "/matches?skill=sql&from=sql-foundations");
  await expect(
    page.getByRole("heading", { name: "Yuklangan profillar orasida mos hamkor topilmadi" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "O‘rganishga qaytish" }).click();
  await expect(page).toHaveURL(/learn\/paths\/sql-foundations/);

  await page.goto(path("marketing"));
  await start(page);
  await page.goto(lesson("marketing-fundamentals", "marketing-conversion-rate"));
  const rate = page.getByRole("region", { name: "Konversiyani hisoblang" });
  await rate.getByRole("textbox").fill("5");
  await rate.getByRole("button", { name: "Javobni tekshirish", exact: true }).click();
  await expect(rate.getByRole("status")).toContainText("To‘g‘ri javob");
  await submit(page, "marketing-conversion-rate", marketingAnswers["marketing-conversion-rate"]);
  await page.goto(lesson("marketing-fundamentals", "marketing-strategy"));
  const checklist = page.getByRole("region", { name: "Kampaniya rejasini tekshiring" });
  await expect(checklist.getByRole("button", { name: "Bajardim deb belgilash" })).toBeDisabled();
  for (const item of await checklist.getByRole("checkbox").all()) await item.check();
  await checklist.getByRole("button", { name: "Bajardim deb belgilash" }).click();
  await expect(page.getByText("Bajardim deb belgilandi", { exact: true })).toBeVisible();
  await expect(page.getByText("Dars yakunlandi.", { exact: true })).toHaveCount(0);

  // The server allows issuesPerMinute (12) and attemptsPerDay (20). This test needs more, so it
  // clears the emulator-only counters between courses, whatever minute each attempt falls in.
  const resetLimits = async () => {
    const limits = await fixture.db
      .collection("profiles/" + learner.uid + "/learning_limits")
      .get();
    for (const doc of limits.docs) if (/^(issue|submit)-/.test(doc.id)) await doc.ref.delete();
  };
  await resetLimits();
  // Computer Networks: a concept lesson whose check is verified by the server like the others.
  await page.goto(path("networks"));
  await start(page);
  await page.goto(lesson("networks-fundamentals", "net-ipv4-subnet"));
  await expect(page.getByRole("heading", { name: "IPv4 va tarmoq niqobi" })).toBeVisible();
  const subnet = networksAnswers["net-ipv4-subnet"];
  await submit(page, "net-ipv4-subnet", subnet === "a" ? "b" : "a", "wrong");
  await submit(page, "net-ipv4-subnet", subnet);
  await expect(page.getByText("Dars yakunlandi.", { exact: true })).toBeVisible();

  // Networks v2: the switching and routing module, each lesson linked to its lab task.
  await page.goto(lesson("networks-fundamentals", "net-ospf"));
  await expect(page.getByRole("heading", { name: "OSPF: dinamik marshrutlash" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Laboratoriyani ochish: OSPF/ })).toHaveAttribute(
    "href",
    /\/learn\/lab\/ospf$/,
  );
  const ospf = networksAnswers["net-ospf"];
  await submit(page, "net-ospf", ospf === "a" ? "b" : "a", "wrong");
  await submit(page, "net-ospf", ospf);
  await expect(page.getByText("Dars yakunlandi.", { exact: true })).toBeVisible();
  await screenshot("12-networks-ospf");
  await page.goto(lesson("networks-fundamentals", "net-dhcp-dns"));
  await expect(page.getByRole("link", { name: /Laboratoriyani ochish/ })).toHaveCount(2);

  // Cybersecurity: short steps first, then the published text and a server-verified check.
  const viewport = page.viewportSize();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(path("cyber"));
  await start(page);
  await page.goto(lesson("cyber-fundamentals", "cyber-phishing"));
  const cyberSteps = page.locator(".learning-steps");
  const cyberNext = cyberSteps.getByRole("button", { name: "Davom etish" });
  await expect(cyberSteps.getByRole("progressbar")).toBeVisible();
  await page.waitForTimeout(800);
  await screenshot("09-cyber-steps-390");
  await cyberNext.click();
  await cyberNext.click();
  await cyberSteps.getByRole("button", { name: "Xushmuomalalik" }).click();
  await expect(cyberSteps.getByRole("status")).toContainText("Unchalik emas");
  await cyberSteps.getByRole("button", { name: "Shoshiltirish" }).click();
  await expect(cyberSteps.getByRole("status")).toContainText("To‘g‘ri!");
  await expect(cyberSteps.locator(".ls-choice[data-state=correct] .ls-drawn-check")).toBeVisible();
  await page.waitForTimeout(800);
  await screenshot("10-cyber-quiz-390");
  await cyberNext.click();
  await cyberNext.click();
  await cyberSteps.getByRole("button", { name: "Havolani bosmay, xabar qilish" }).click();
  await cyberSteps.getByRole("button", { name: "Tugatish" }).click();
  await expect(cyberSteps).toContainText("Pastda darsning to‘liq matni");
  await cyberSteps.evaluate((el) =>
    Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)),
  );
  const cyberAxe = await new AxeBuilder({ page })
    .include(".learning-steps")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  assert.deepEqual(
    cyberAxe.violations.map(({ id }) => id),
    [],
  );
  const phishing = cyberAnswers["cyber-phishing"];
  await submit(page, "cyber-phishing", phishing === "a" ? "b" : "a", "wrong");
  await submit(page, "cyber-phishing", phishing);
  await expect(page.getByText("Dars yakunlandi.", { exact: true })).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(lesson("cyber-fundamentals", "cyber-passwords"));
  await expect(page.locator(".learning-steps").getByRole("progressbar")).toBeVisible();
  await page.waitForTimeout(800);
  await screenshot("11-cyber-steps-1440");
  await page.setViewportSize(viewport);

  await resetLimits();
  // Data Structures and Algorithms: a Python-example lesson with a server-verified check.
  await page.goto(path("dsa"));
  await start(page);
  await page.goto(lesson("dsa-fundamentals", "dsa-binary-search"));
  await expect(page.getByRole("heading", { name: "Ikkilik qidiruv" })).toBeVisible();
  const sorted = dsaAnswers["dsa-binary-search"];
  await submit(page, "dsa-binary-search", sorted === "a" ? "b" : "a", "wrong");
  await submit(page, "dsa-binary-search", sorted);
  await expect(page.getByText("Dars yakunlandi.", { exact: true })).toBeVisible();

  // Prompt Engineering: a concept lesson whose check is verified by the server like the others.
  await page.goto(path("prompt"));
  await start(page);
  await page.goto(lesson("prompt-fundamentals", "pe-hallucination"));
  await expect(page.getByRole("heading", { name: "To‘qima javoblar va tekshirish" })).toBeVisible();
  const grounded = promptAnswers["pe-hallucination"];
  await submit(page, "pe-hallucination", grounded === "a" ? "b" : "a", "wrong");
  await submit(page, "pe-hallucination", grounded);
  await expect(page.getByText("Dars yakunlandi.", { exact: true })).toBeVisible();

  // Project Management: a concept course with server-verified checks.
  await page.goto(path("pm"));
  await start(page);
  await page.goto(lesson("pm-fundamentals", "pm-critical-path"));
  await expect(page.getByRole("heading", { name: "Kritik yo‘l" })).toBeVisible();
  const critical = pmAnswers["pm-critical-path"];
  await submit(page, "pm-critical-path", critical === "a" ? "b" : "a", "wrong");
  await submit(page, "pm-critical-path", critical);
  await expect(page.getByText("Dars yakunlandi.", { exact: true })).toBeVisible();

  await resetLimits();
  // Physics and Chemistry: short steps with formulas, then the server-verified check.
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [discipline, course, id, heading, first, wrong, second, answers] of [
    [
      "physics",
      "physics-fundamentals",
      "phys-ohm",
      "Om qonuni",
      2,
      "18 A",
      ["2 A", "Ikki marta kamayadi"],
      physicsAnswers,
    ],
    [
      "chemistry",
      "chemistry-fundamentals",
      "chem-equations",
      "Reaksiya tenglamasi",
      1,
      "Vodorod",
      ["Kislorod", "3"],
      chemistryAnswers,
    ],
  ]) {
    await page.goto(path(discipline));
    await start(page);
    await page.goto(lesson(course, id));
    await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
    const steps = page.locator(".learning-steps");
    const next = steps.getByRole("button", { name: "Davom etish" });
    for (let i = 0; i < first; i++) await next.click();
    await steps.getByRole("button", { name: wrong, exact: true }).click();
    await expect(steps.getByRole("status")).toContainText("Unchalik emas");
    await steps.getByRole("button", { name: second[0], exact: true }).click();
    await expect(steps.getByRole("status")).toContainText("To‘g‘ri!");
    await page.waitForTimeout(800);
    await screenshot("13-" + discipline + "-quiz-390");
    await next.click();
    if (discipline === "chemistry") await next.click();
    await steps.getByRole("button", { name: second[1], exact: true }).click();
    await steps.getByRole("button", { name: "Tugatish" }).click();
    await expect(steps).toContainText("Pastda darsning to‘liq matni");
    await steps.evaluate((el) =>
      Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)),
    );
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    const scienceAxe = await new AxeBuilder({ page })
      .include(".learning-steps")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    assert.deepEqual(
      scienceAxe.violations.map((entry) => entry.id),
      [],
    );
    await submit(page, id, answers[id] === "a" ? "b" : "a", "wrong");
    await submit(page, id, answers[id]);
    await expect(page.getByText("Dars yakunlandi.", { exact: true })).toBeVisible();
  }
  await page.setViewportSize(viewport);

  await page.goto(root + "/learn");
  await expect(
    page.getByRole("region", { name: "Davom etayotgan yo‘llar", exact: true }),
  ).toBeVisible();
  const historical = page.getByRole("region", { name: "Yakunlangan yo‘llar" });
  await expect(historical.getByText("2 / 2 dars yakunlandi · 100%", { exact: true })).toBeVisible();
  await screenshot("01-my-learning", true);
  await historical.getByRole("link", { name: "Yo‘lni qayta ko‘rish" }).click();
  await expect(page).toHaveURL(/cpp-foundations\?release=cpp-foundations-v1/);
  await expect(page.locator(".learning-outline a")).toHaveCount(2);
  await page.goto(path("cpp"));
  await expect(page.getByText("1 / 20 dars yakunlandi · 5%", { exact: true })).toBeVisible();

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
  const mobile = page.getByRole("navigation", { name: "Mobil navigatsiya" });
  await expect(mobile).toBeVisible();
  const trigger = page.getByRole("button", { name: "Darslar rejasi", exact: true });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Darslar rejasi" });
  await expect(dialog.locator('a[aria-current="page"]')).toContainText("Matn va sonni chiqarish");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await mobile.getByRole("button", { name: /^Ko‘proq/ }).click();
  await expect(
    page.getByRole("dialog").getByRole("link", { name: "O‘rganish", exact: true }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await screenshot("07-mobile-workspace", true);
  await page.setViewportSize({ width: 390, height: 420 });
  const numberInput = page
    .getByRole("region", { name: "Chiqishni oldindan ayting" })
    .getByRole("textbox");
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

  // Certificates: completed course, locked below Pro, shown on Pro (founder decision 2026-12-10).
  // Phone width without sideways scroll, plus the print output as a PDF, for visual review.
  const phoneAndPrint = async (target, name) => {
    await target.setViewportSize({ width: 390, height: 844 });
    await target.waitForTimeout(300);
    const overflow = await target.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    assert.ok(overflow <= 0, name + " scrolls sideways at 390px by " + overflow + "px");
    await target.screenshot({
      path: join(process.env.QA_RESULTS, name + "-390.png"),
      fullPage: true,
    });
    await target.setViewportSize({ width: 1440, height: 900 });
    await target.pdf({
      path: join(process.env.QA_RESULTS, name + ".pdf"),
      printBackground: true,
      preferCSSPageSize: true,
    });
  };
  const certificate = root + "/learn/certificates/cpp-fundamentals-v1";
  await page.goto(certificate);
  await expect(
    page.getByRole("heading", { level: 1, name: "Sertifikat Pro tarifida" }),
  ).toBeVisible();
  const learnerProfile = fixture.db.doc("profiles/" + learner.uid);
  const plan = (await learnerProfile.get()).get("plan") ?? "free";
  await learnerProfile.update({ plan: "pro" });
  try {
    await page.goto(certificate);
    await expect(
      page.getByRole("heading", { level: 1, name: "Sertifikat kurs tugatilgani haqida" }),
    ).toBeVisible();
    await expect(page.getByText("C++ asoslari").first()).toBeVisible();
    await expect(page.locator(".learning-certificate")).toContainText(/\d{1,2}-[a-z]+, \d{4}/);
    await page.screenshot({ path: join(process.env.QA_RESULTS, "certificate.png") });
    await phoneAndPrint(page, "certificate");
  } finally {
    await learnerProfile.update({ plan });
  }

  // Resume (founder decisions 2026-12-10): form + profile data, PDF store, opt-in public link.
  await page.goto(root + "/learn/resume");
  await expect(page.getByRole("heading", { level: 1, name: "Rezyume" })).toBeVisible();
  const resumeDoc = page.locator(".resume-document");
  await expect(resumeDoc).toContainText("C++ asoslari");
  // The redesigned form keeps every part but the first collapsed.
  for (const part of ["Tajriba", "PDF rezyume", "Ochiq havola"])
    await page.locator(".resume-section > summary", { hasText: part }).click();
  await page.getByLabel("Lavozim yoki sarlavha").fill("Junior C++ dasturchi");
  await page.getByRole("button", { name: "Qo‘shish" }).first().click();
  await page.getByRole("button", { name: "Saqlash", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Tajriba qatorida" })).toBeVisible();
  await page.getByLabel("Lavozim", { exact: true }).fill("Stajyor");
  await page.getByRole("button", { name: "Saqlash", exact: true }).click();
  await expect(page.getByText("Rezyume saqlandi.")).toBeVisible();
  await page.locator(".resume-drop input").setInputFiles({
    name: "cv.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("%PDF-1.4\n% PeerSwap test resume\n%%EOF\n"),
  });
  await expect(page.getByText("Saqlangan fayl: cv.pdf")).toBeVisible();
  const uploaded = page.locator(".resume-upload[data-state=done]");
  await expect(uploaded).toContainText("PDF saqlandi.");
  await page.waitForTimeout(600);
  await uploaded.screenshot({ path: join(process.env.QA_RESULTS, "resume-upload-done.png") });
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "PDF ni yuklab olish" }).click(),
  ]);
  assert.equal(download.suggestedFilename(), "cv.pdf");
  await page.locator(".resume-drop input").setInputFiles({
    name: "cv.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("not a pdf"),
  });
  await expect(page.getByText("Faqat PDF fayl yuklash mumkin.")).toBeVisible();
  await page.getByLabel("Rezyumeni havola orqali ochiq qilish").click();
  await expect(page.getByText("Ochiq havola yaratildi.")).toBeVisible();
  const publicUrl = await page.locator('a[href*="/resume/"]').getAttribute("href");
  assert.match(publicUrl, /\/resume\/[a-f0-9]{32}$/);
  await page.screenshot({ path: join(process.env.QA_RESULTS, "resume.png"), fullPage: true });
  await phoneAndPrint(page, "resume");
  const stranger = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  try {
    const visitor = await stranger.newPage();
    await visitor.goto(publicUrl);
    await expect(
      visitor.getByRole("heading", { level: 1, name: "Expansion Learner" }),
    ).toBeVisible();
    await expect(visitor.locator(".resume-document")).toContainText("Junior C++ dasturchi");
    await expect(visitor.locator(".resume-document")).toContainText("Stajyor");
    await expect(visitor.getByText("cv.pdf")).toHaveCount(0);
    await visitor.screenshot({ path: join(process.env.QA_RESULTS, "resume-public.png") });
    await phoneAndPrint(visitor, "resume-public");
    await page.getByLabel("Rezyumeni havola orqali ochiq qilish").click();
    await expect(page.getByText("Ochiq havola o‘chirildi.")).toBeVisible();
    await visitor.reload();
    await expect(visitor.getByText("Bu rezyume topilmadi yoki egasi uni yopgan.")).toBeVisible();
  } finally {
    await stranger.close();
  }
  assert.equal((await fixture.db.collection("resume_links").get()).size, 0);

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
