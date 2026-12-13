import { test, expect, type Page, type BrowserContext } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { writeFile } from "node:fs/promises";
import { isolatedContext, register, adminAuth, store, profile, password } from "./fixtures";

function monitor(context: BrowserContext) {
  const errors: string[] = [];
  context.on("page", (page) => {
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("response", (r) => {
      if (r.status() >= 500) errors.push(`${r.status()} ${new URL(r.url()).pathname}`);
    });
  });
  return errors;
}
async function scan(page: Page, label: string) {
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  return {
    label,
    violations: result.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      description: v.description,
      nodes: v.nodes.map((n) => ({ target: n.target, summary: n.failureSummary })),
    })),
  };
}

test("QA F01/F02: public responsive screens and accessible password reveal", async ({
  browser,
}) => {
  const context = await isolatedContext(browser),
    errors = monitor(context),
    page = await context.newPage();
  const findings = [];
  try {
    for (const route of ["/", "/login", "/signup"]) {
      await page.goto(route);
      await page.getByRole("heading", { level: 1 }).waitFor();
      for (const width of [360, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.waitForTimeout(750);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          route + width,
        ).toBe(true);
        findings.push(await scan(page, route + width));
      }
    }
    await writeFile("e2e/artifacts/qa/public-axe.json", JSON.stringify(findings, null, 2));
    expect(
      findings.flatMap((f) => f.violations),
      "Public WCAG violations",
    ).toEqual([]);
    for (const route of ["/login", "/signup"]) {
      await page.goto(route);
      const email = page.getByLabel("Elektron pochta", { exact: true });
      await email.fill("");
      await email.evaluate((input: HTMLInputElement) => input.reportValidity());
      expect(await email.evaluate((input: HTMLInputElement) => input.validationMessage)).toContain(
        "to‘ldiring",
      );
      await email.fill("not-an-email");
      await email.evaluate((input: HTMLInputElement) => input.reportValidity());
      expect(await email.evaluate((input: HTMLInputElement) => input.validationMessage)).toContain(
        "to‘g‘ri kiriting",
      );
      const field = page.getByLabel(route === "/login" ? "Parol" : "Parol (kamida 6 ta belgi)", {
        exact: true,
      });
      await field.fill("Visible-local-example");
      await page.getByRole("button", { name: "Parolni ko‘rsatish", exact: true }).click();
      await expect(field).toHaveAttribute("type", "text");
      await page.getByRole("button", { name: "Parolni yashirish", exact: true }).click();
      await expect(field).toHaveAttribute("type", "password");
      await expect(field).toHaveValue("Visible-local-example");
    }
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("QA F02/F07-E1: synthesized mobile touch, keyboard, dialog focus and history", async ({
  browser,
}) => {
  const context = await isolatedContext(browser, {
    viewport: { width: 360, height: 800 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 1,
  });
  const errors = monitor(context),
    page = await context.newPage();
  try {
    await page.goto("/signup");
    await page.getByLabel("Ism", { exact: true }).tap();
    await page.getByLabel("Ism", { exact: true }).fill("Mobil");
    await page.getByLabel("Familiya", { exact: true }).fill("Sinov");
    await page
      .getByLabel("Elektron pochta", { exact: true })
      .fill(`qa-touch-${Date.now()}@peerswap.test`);
    await page.getByLabel("Parol (kamida 6 ta belgi)", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Parolni ko‘rsatish", exact: true }).tap();
    await page.getByRole("button", { name: "Parolni yashirish", exact: true }).tap();
    await page.getByRole("button", { name: "Ro‘yxatdan o‘tish", exact: true }).tap();
    await page
      .getByRole("heading", { name: "Qaysi ko‘nikmalaringizni boshqalarga o‘rgata olasiz?" })
      .waitFor();
    await page.getByRole("button", { name: "Hozircha o‘tkazib yuborish", exact: true }).tap();
    await expect(page).toHaveURL(/\/dashboard$/);
    const profileLink = page
      .getByRole("navigation")
      .getByRole("link", { name: "Profil", exact: true });
    const rect = await profileLink.boundingBox();
    expect(rect!.x + rect!.width).toBeLessThanOrEqual(360);
    await profileLink.tap();
    await expect(page).toHaveURL(/\/profile$/);
    await page.getByRole("navigation").getByRole("link", { name: "Kalendar", exact: true }).tap();
    const trigger = page.getByRole("button", { name: "Slot qo‘shish", exact: true });
    await trigger.tap();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    for (let i = 0; i < 7; i++) {
      await page.keyboard.press("Tab");
      expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    await expect(trigger).toBeFocused();
    await page.goBack();
    await expect(page).toHaveURL(/\/profile$/);
    await page.goForward();
    await expect(page).toHaveURL(/\/calendar$/);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    await page.getByRole("heading", { name: "Kalendar", exact: true }).waitFor();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("QA F04/F05/F09: application routes, long names, accessibility and mobile navigation", async ({
  browser,
}) => {
  const context = await isolatedContext(browser),
    errors = monitor(context),
    page = await context.newPage();
  const findings = [];
  try {
    const uid = await register(page, "Dilshod", `qa-visual-${Date.now()}@peerswap.test`);
    await store
      .collection("profiles")
      .doc(uid)
      .update({
        first_name: "Dilshodbek-Muhammadali O‘rganuvchi",
        last_name: "Sinov",
        teach: ["React", "Uzoq ko‘nikma nomi va tushuntirish"],
        learn: ["Figma"],
        learningLanguages: ["English"],
      });
    await adminAuth.setCustomUserClaims(uid, { admin: true });
    await store.collection("admins").doc(uid).set({ fixture: true });
    await page.reload();
    await page.evaluate(async () => {
      const path = "/src/lib/firebase.ts";
      const f = await import(path);
      await f.auth.currentUser?.getIdToken(true);
    });
    await page.reload();
    for (const route of [
      "dashboard",
      "profile",
      "matches",
      "calendar",
      "sessions",
      "subscription",
      "admin",
    ]) {
      await page.goto("/" + route);
      await page.getByRole("heading", { level: 1 }).first().waitFor();
      await expect(page).toHaveURL(new RegExp(`/${route}$`));
      for (const width of [360, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 1000 });
        await page.waitForTimeout(300);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          route + width,
        ).toBe(true);
        if (width === 390 || width === 1440) findings.push(await scan(page, route + width));
      }
      await page.screenshot({ path: `e2e/artifacts/qa/${route}-desktop.png`, fullPage: true });
      await page.setViewportSize({ width: 390, height: 844 });
      await page.screenshot({ path: `e2e/artifacts/qa/${route}-mobile.png`, fullPage: true });
    }
    await writeFile("e2e/artifacts/qa/app-axe.json", JSON.stringify(findings, null, 2));
    expect(
      findings.flatMap((f) => f.violations),
      "App WCAG violations",
    ).toEqual([]);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("QA F05-E6: duplicate transport retries create one request and consume one quota", async ({
  browser,
}) => {
  const context = await isolatedContext(browser),
    errors = monitor(context),
    page = await context.newPage();
  try {
    const uid = await register(page, "So‘rov", `qa-idempotent-${Date.now()}@peerswap.test`);
    const partner = await adminAuth.createUser({ email: `qa-partner-${Date.now()}@peerswap.test` });
    await store
      .collection("profiles")
      .doc(partner.uid)
      .set({
        id: partner.uid,
        first_name: `So‘rov hamkori ${uid.slice(0, 8)}`,
        last_name: "Sinov",
        teach: ["Python"],
        learn: ["React"],
        plan: "free",
        peercoins: 10,
        weekly_lessons_used: 0,
        is_active: true,
        is_demo: false,
      });
    await page.goto("/matches");
    await page
      .getByPlaceholder(/Ko‘nikma, texnologiya yoki mavzu qidiring/)
      .fill(`So‘rov hamkori ${uid.slice(0, 8)}`);
    const card = page.getByRole("article").filter({
      has: page.getByRole("heading", {
        name: `So‘rov hamkori ${uid.slice(0, 8)} Sinov`,
        exact: true,
      }),
    });
    await card.getByRole("button", { name: /Almashinuv so‘rov/ }).dblclick();
    await expect(
      card.getByRole("button", { name: "So‘rov yuborilgan", exact: true }),
    ).toBeDisabled();
    expect(
      (await store.collection("swap_sessions").where("requester_id", "==", uid).get()).size,
    ).toBe(1);
    const ids = await page.evaluate(async (partnerId) => {
      const path = "/src/lib/functions.ts";
      const f = await import(path);
      const requestId = crypto.randomUUID();
      const result = await Promise.all([
        f.callCreateSwapRequest({ partnerId, requestId }),
        f.callCreateSwapRequest({ partnerId, requestId }),
      ]);
      return result.map((r) => r.sessionId);
    }, partner.uid);
    expect(new Set(ids).size).toBe(1);
    expect((await profile(uid)).weekly_lessons_used).toBe(2);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("QA F06-N4: chat offline recovery, dialog name, Escape and focus restoration", async ({
  browser,
}) => {
  const context = await isolatedContext(browser),
    errors = monitor(context),
    page = await context.newPage();
  try {
    const uid = await register(page, "Suhbat", `qa-chat-${Date.now()}@peerswap.test`);
    const partner = await adminAuth.createUser({
      email: `qa-chat-partner-${Date.now()}@peerswap.test`,
    });
    await store
      .collection("profiles")
      .doc(partner.uid)
      .set({
        id: partner.uid,
        first_name: "Hamkor",
        last_name: "Sinov",
        teach: ["Python"],
        learn: [],
        plan: "free",
        peercoins: 10,
        weekly_lessons_used: 0,
        is_active: true,
      });
    const id = `sess_qa_${Date.now()}`;
    await store.collection("swap_sessions").doc(id).set({
      id,
      requester_id: uid,
      partner_id: partner.uid,
      requester_teaches: "React",
      partner_teaches: "Python",
      status: "accepted",
      created_at: new Date().toISOString(),
      requester_confirmed: false,
      partner_confirmed: false,
    });
    await page.goto("/sessions");
    const trigger = page.getByRole("button", { name: "Suhbat", exact: true }).first();
    await trigger.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toHaveAccessibleName(/Suhbat/);
    await page.getByText("Hozircha xabarlar yo‘q", { exact: true }).waitFor();
    await page.waitForTimeout(400);
    const result = await scan(page, "chat-dialog");
    await writeFile("e2e/artifacts/qa/chat-axe.json", JSON.stringify(result, null, 2));
    expect(result.violations).toEqual([]);
    const input = page.getByPlaceholder("Xabar yozing (masalan, qulay vaqtingizni ayting)…");
    const injectedStart = errors.length;
    const failedRequests: { resource: string; error: string | undefined }[] = [];
    context.on("requestfailed", (request) => {
      const url = new URL(request.url());
      failedRequests.push({
        resource: url.origin + url.pathname,
        error: request.failure()?.errorText,
      });
    });
    await context.setOffline(true);
    await input.fill("Aloqa qaytganda yuboraman");
    await input.press("Enter");
    await expect(page.getByText(/Internet aloqasi yo‘q/)).toBeVisible({ timeout: 5000 });
    await expect(input).toHaveValue("Aloqa qaytganda yuboraman");
    await expect(page.getByRole("button", { name: "Yuborish", exact: true })).toBeEnabled();
    await context.setOffline(false);
    await input.press("Enter");
    await expect(page.getByText("Aloqa qaytganda yuboraman", { exact: true })).toBeVisible();
    const retryIds = await page.evaluate(async (sessionId) => {
      const path = "/src/lib/session-room.ts",
        room = await import(path),
        fPath = "/src/lib/firebase.ts",
        f = await import(fPath);
      const messageId = crypto.randomUUID();
      const message = {
        sessionId,
        senderId: f.auth.currentUser!.uid,
        senderName: "Sinov",
        text: "Takroriy yuborish sinovi",
        messageId,
      };
      return await Promise.all([
        room.sendSessionChatMessage(sessionId, message),
        room.sendSessionChatMessage(sessionId, message),
      ]);
    }, id);
    expect(new Set(retryIds).size).toBe(1);
    expect(
      (await store.collection("swap_sessions").doc(id).collection("messages").get()).size,
    ).toBe(2);
    await page.waitForTimeout(1000);
    const injectedErrors = errors.splice(injectedStart);
    await writeFile(
      "e2e/artifacts/qa/expected-network-errors.json",
      JSON.stringify(
        {
          reason: "Deliberate offline mode and concurrent Firestore transaction retries",
          errors: injectedErrors,
          failedRequests,
        },
        null,
        2,
      ),
    );
    // Only this deliberate failure window permits browser disconnect diagnostics
    // and Firestore optimistic-transaction conflicts. Exceptions/5xx still fail.
    expect(
      injectedErrors.filter(
        (message) =>
          !/^Failed to load resource: (net::ERR_INTERNET_DISCONNECTED|net::ERR_BLOCKED_BY_CLIENT(?:\.Inspector)?|the server responded with a status of 409 \(Conflict\))$/.test(
            message,
          ),
      ),
    ).toEqual([]);
    await page.clock.setFixedTime(new Date("2026-11-05T19:30:00Z"));
    await page.getByRole("button", { name: "Vaqt taklif qilish", exact: true }).click();
    await page.getByRole("button", { name: "Bugun", exact: true }).click();
    await expect(page.getByLabel("Dars kuni", { exact: true })).toHaveValue("2026-11-06");
    const drawerScan = await scan(page, "chat-proposal");
    await writeFile("e2e/artifacts/qa/chat-proposal-axe.json", JSON.stringify(drawerScan, null, 2));
    expect(drawerScan.violations).toEqual([]);
    await page.clock.setFixedTime(new Date());
    await page.keyboard.press("Escape");
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    await expect(trigger).toBeFocused();
    expect(errors).toEqual([]);
  } finally {
    await context.setOffline(false);
    await context.close();
  }
});

test("QA F05: search, sort and mutual/category filters combine correctly", async ({ browser }) => {
  const context = await isolatedContext(browser),
    errors = monitor(context),
    page = await context.newPage();
  try {
    const stamp = Date.now(),
      prefix = `QA-${stamp}`;
    const uid = await register(page, "Qidiruv", `qa-filters-${stamp}@peerswap.test`);
    await store
      .collection("profiles")
      .doc(uid)
      .update({ teach: ["React"], learn: ["Figma"] });
    for (const [name, teach, learn] of [
      ["Zebo", ["Figma"], ["React"]],
      ["Anvar", ["Rust"], ["Python"]],
    ] as const) {
      const u = await adminAuth.createUser({
        email: `qa-filters-${name.toLowerCase()}-${stamp}@peerswap.test`,
      });
      await store
        .collection("profiles")
        .doc(u.uid)
        .set({
          id: u.uid,
          first_name: `${prefix} ${name}`,
          last_name: "Sinov",
          teach: [...teach],
          learn: [...learn],
          is_active: true,
          plan: "free",
          peercoins: 10,
          weekly_lessons_used: 0,
        });
    }
    await page.goto("/matches");
    await page.reload();
    const search = page.getByPlaceholder(/Ko‘nikma, texnologiya yoki mavzu qidiring/);
    await search.fill(prefix);
    await expect(page.getByRole("article")).toHaveCount(2);
    await page.getByRole("combobox", { name: "Hamkorlarni tartiblash" }).click();
    await page.getByRole("option", { name: "Ism bo‘yicha (A-Z)", exact: true }).click();
    await expect(page.getByRole("article").first()).toContainText(`${prefix} Anvar`);
    await page.getByRole("button", { name: "O‘zaro moslar", exact: true }).click();
    await expect(page.getByRole("article")).toHaveCount(1);
    await expect(page.getByRole("article").first()).toContainText(`${prefix} Zebo`);
    await page.getByRole("button", { name: "Backend va API", exact: true }).click();
    await expect(page.getByText("Mos hamkorlar topilmadi", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Filtrlarni tozalash", exact: true }).first().click();
    await expect(search).toHaveValue("");
    expect(await page.getByRole("article").count()).toBeGreaterThan(1);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("QA F07-N2: personal calendar is private after switching accounts in the same browser", async ({
  browser,
}) => {
  const context = await isolatedContext(browser),
    errors = monitor(context),
    page = await context.newPage();
  try {
    const uid = await register(page, "Shaxsiy", `qa-private-owner-${Date.now()}@peerswap.test`);
    const id = `slot_qa_private_${Date.now()}`,
      start = new Date();
    start.setHours(18, 0, 0, 0);
    await store
      .collection("calendar_slots")
      .doc(id)
      .set({
        id,
        owner_id: uid,
        partner_id: null,
        kind: "personal",
        status: "open",
        skill: "Maxfiy shaxsiy reja",
        description: "Faqat egasi uchun",
        peerpoint_cost: 0,
        starts_at: start.toISOString(),
        ends_at: new Date(start.getTime() + 1800000).toISOString(),
        owner_done: false,
        partner_done: false,
      });
    await page.goto("/calendar");
    await expect(page.getByRole("button").filter({ hasText: "Maxfiy shaxsiy reja" })).toBeVisible();
    await page.getByRole("button", { name: "Chiqish", exact: true }).click();
    await expect(page).toHaveURL(/\/(?:login)?$/);
    await register(page, "Boshqa", `qa-private-other-${Date.now()}@peerswap.test`);
    await page.goto("/calendar");
    await page.getByRole("heading", { name: "Kalendar", exact: true }).waitFor();
    await expect(page.getByRole("button").filter({ hasText: "Maxfiy shaxsiy reja" })).toHaveCount(
      0,
    );
    const result = await page.evaluate(async (id) => {
      const fPath = "/src/lib/firebase.ts";
      const f = await import(fPath);
      const sdkUrl = performance
        .getEntriesByType("resource")
        .map((e) => e.name)
        .find((n) => n.includes("firebase_firestore.js?"));
      if (!sdkUrl) throw Error("SDK not loaded");
      const sdk = await import(sdkUrl);
      try {
        await sdk.getDoc(sdk.doc(f.db, "calendar_slots", id));
        return "allowed";
      } catch (error) {
        return (error as { code: string }).code;
      }
    }, id);
    expect(result).toBe("permission-denied");
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("QA F04-E6: long uninterrupted names and skills stay inside narrow layouts", async ({
  browser,
}) => {
  const context = await isolatedContext(browser),
    errors = monitor(context),
    page = await context.newPage();
  try {
    const uid = await register(page, "Uzun", `qa-long-${Date.now()}@peerswap.test`),
      name = "Muhammadali".repeat(8);
    await store
      .collection("profiles")
      .doc(uid)
      .update({ first_name: name, teach: ["A".repeat(80)], learn: ["B".repeat(80)] });
    for (const route of ["profile", "dashboard"]) {
      await page.goto("/" + route);
      await page.reload();
      await page.getByRole("heading", { level: 1 }).filter({ hasText: name }).waitFor();
      for (const width of [360, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          route + width,
        ).toBe(true);
      }
    }
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("QA F03: both onboarding steps pass accessibility scans and preserve valid selections on skip", async ({
  browser,
}) => {
  const context = await isolatedContext(browser),
    errors = monitor(context),
    page = await context.newPage();
  try {
    await page.goto("/signup");
    await page.getByLabel("Ism", { exact: true }).waitFor();
    expect(
      await page.evaluate(async () => {
        const path = "/src/lib/firebase.ts",
          f = await import(path);
        return f.app.options.projectId;
      }),
    ).toBe("demo-peerswap");
    await page.getByLabel("Ism", { exact: true }).fill("So‘rovnoma");
    await page.getByLabel("Familiya", { exact: true }).fill("QA");
    await page
      .getByLabel("Elektron pochta", { exact: true })
      .fill(`qa-wizard-axe-${Date.now()}@peerswap.test`);
    await page.getByLabel("Parol (kamida 6 ta belgi)", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Ro‘yxatdan o‘tish", exact: true }).click();
    await page
      .getByRole("heading", { name: "Qaysi ko‘nikmalaringizni boshqalarga o‘rgata olasiz?" })
      .waitFor();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(400);
    const first = await scan(page, "onboarding-step-1");
    await page.getByRole("button", { name: "React", exact: true }).click();
    await page.getByRole("button", { name: "Davom etish", exact: true }).click();
    await page.getByRole("heading", { name: "Nimalarni o‘rganmoqchisiz?" }).waitFor();
    await page.waitForTimeout(400);
    const second = await scan(page, "onboarding-step-2");
    await writeFile(
      "e2e/artifacts/qa/onboarding-axe.json",
      JSON.stringify([first, second], null, 2),
    );
    expect([...first.violations, ...second.violations]).toEqual([]);
    await page.getByRole("button", { name: "Python", exact: true }).click();
    await page.screenshot({
      path: "e2e/artifacts/qa/review-onboarding-mobile.png",
      fullPage: true,
    });
    await page.getByRole("button", { name: "Hozircha o‘tkazib yuborish", exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("QA F04: adding a skill must not erase unsaved profile text", async ({ browser }) => {
  const context = await isolatedContext(browser),
    errors = monitor(context),
    page = await context.newPage();
  try {
    const uid = await register(page, "Qoralama", `qa-draft-${Date.now()}@peerswap.test`);
    await page.goto("/profile");
    const bio = page.getByLabel("O‘zingiz haqingizda", { exact: true }),
      first = page.getByLabel("Ism", { exact: true });
    await bio.fill("Saqlanmagan muhim qoralama");
    await first.fill("Tahrirlangan");
    const skill = page.getByPlaceholder("Masalan: Python, Figma, Ingliz tili…");
    await skill.fill("QA Draft");
    await skill.press("Enter");
    await page
      .getByRole("button", { name: "QA Draft ko‘nikmasini olib tashlash", exact: true })
      .waitFor();
    await expect(bio).toHaveValue("Saqlanmagan muhim qoralama");
    await expect(first).toHaveValue("Tahrirlangan");
    const offlineStart = errors.length;
    await context.setOffline(true);
    await page.getByRole("button", { name: "O‘zgarishlarni saqlash", exact: true }).click();
    await expect(page.getByText(/Profil saqlanmadi. Qoralamangiz/)).toBeVisible();
    await expect(bio).toHaveValue("Saqlanmagan muhim qoralama");
    await expect(
      page.getByRole("button", { name: "O‘zgarishlarni saqlash", exact: true }),
    ).toBeEnabled();
    await context.setOffline(false);
    await page.getByRole("button", { name: "O‘zgarishlarni saqlash", exact: true }).click();
    await expect.poll(async () => (await profile(uid)).bio).toBe("Saqlanmagan muhim qoralama");
    await page.waitForTimeout(500);
    const offlineErrors = errors.splice(offlineStart);
    await writeFile(
      "e2e/artifacts/qa/expected-profile-offline-errors.json",
      JSON.stringify(
        { reason: "Deliberate offline profile save and recovery", errors: offlineErrors },
        null,
        2,
      ),
    );
    expect(
      offlineErrors.filter(
        (message) =>
          !/^Failed to load resource: net::ERR_(INTERNET_DISCONNECTED|BLOCKED_BY_CLIENT(?:\.Inspector)?)$/.test(
            message,
          ),
      ),
    ).toEqual([]);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("QA F10: missing or failed Web Animations never breaks profile editing", async ({
  browser,
}) => {
  for (const mode of ["missing", "throws"] as const) {
    const context = await isolatedContext(browser),
      errors = monitor(context),
      page = await context.newPage();
    try {
      await context.addInitScript((mode) => {
        Object.defineProperty(Element.prototype, "animate", {
          configurable: true,
          writable: true,
          value:
            mode === "missing"
              ? undefined
              : () => {
                  throw new Error("Simulated animation initialization failure");
                },
        });
      }, mode);
      await register(page, "Statik", `qa-static-${mode}-${Date.now()}@peerswap.test`);
      await page.goto("/profile");
      const skill = page.getByPlaceholder("Masalan: Python, Figma, Ingliz tili…");
      await skill.fill("QA Static");
      await skill.press("Enter");
      await expect(
        page.getByRole("button", { name: "QA Static ko‘nikmasini olib tashlash", exact: true }),
      ).toBeVisible();
      await page
        .getByRole("button", { name: "QA Static ko‘nikmasini olib tashlash", exact: true })
        .click();
      await expect(
        page.getByRole("button", { name: "QA Static ko‘nikmasini olib tashlash", exact: true }),
      ).toHaveCount(0);
      await expect(
        page.getByRole("heading", { name: "Sahifa yuklanmadi", exact: true }),
      ).toHaveCount(0);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  }
});
