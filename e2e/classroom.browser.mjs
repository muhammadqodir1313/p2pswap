// Classroom ("Guruh", docs/classroom/) on the local Learning emulator stack, through the real UI:
// teacher creates a group → student joins with the code → teacher approves → teacher publishes a
// practical task → student drafts and turns in → teacher returns with a comment → student
// resubmits → teacher accepts. Flags: VITE_LEARNING_V2 + VITE_CLASSROOM (profiles.mjs "classroom").
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { chromium, expect } from "@playwright/test";
import { learningFixture } from "../test/learning-emulator-fixture.mjs";

const origin = "http://127.0.0.1:3000";

test("Guruh: create, join by code, assign, turn in, return, resubmit, accept", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  // Synthetic accounts only. The teacher is approved the way an admin would (D1).
  const teacher = await fixture.learner({ profile: { first_name: "Ustoz", last_name: "DEMO" } });
  const student = await fixture.learner({ profile: { first_name: "Aziza", last_name: "DEMO" } });
  await fixture.db.doc(`classroom_teachers/${teacher.uid}`).set({
    schemaVersion: 1,
    status: "eligible",
    source: "admin",
    grantedBy: "synthetic-admin",
    ownedGroups: 0,
  });

  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    chromiumSandbox: true,
  });
  t.after(() => browser.close());
  const output = join(process.env.QA_RESULTS, "classroom");
  await mkdir(output, { recursive: true });
  const errors = [];
  async function session(actor, viewport = { width: 1440, height: 900 }) {
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();
    page.on("pageerror", (error) => errors.push(String(error)));
    await page.goto(origin + "/login");
    await page.locator("#email").fill(actor.email);
    await page.locator("#password").fill(actor.password);
    await page.locator('form button[type="submit"]').click();
    await expect(page).toHaveURL(/dashboard/, { timeout: 30000 });
    return page;
  }
  const shot = (page, name) =>
    page.screenshot({ path: join(output, name + ".png"), fullPage: true });

  // 1. Teacher creates a group from the navigation entry.
  const tp = await session(teacher);
  await tp.getByRole("link", { name: "Guruhlar" }).first().click();
  await expect(tp.getByRole("heading", { level: 1, name: "Guruhlar" })).toBeVisible({
    timeout: 30000,
  });
  await expect(tp.getByText("Hali hech qanday guruhingiz yo‘q")).toBeVisible();
  await tp.getByRole("button", { name: "Yangi guruh" }).click();
  await tp.getByLabel("Guruh nomi").fill("Python amaliyot 1-guruh (DEMO)");
  await tp.getByLabel("Fan").fill("Python");
  await tp.getByLabel("Daraja").selectOption("university");
  await tp.getByRole("button", { name: "Guruhni yaratish" }).click();
  // The server asks for the teacher's birth year once (D1 + 18+).
  await expect(tp.getByLabel("Tug‘ilgan yilingiz")).toBeVisible({ timeout: 15000 });
  await tp.getByLabel("Tug‘ilgan yilingiz").fill("1990");
  await tp.getByRole("button", { name: "Guruhni yaratish" }).click();
  const codeBox = tp.getByRole("region", { name: "Guruh kodi" });
  await expect(codeBox).toBeVisible({ timeout: 15000 });
  const code = (await codeBox.locator("strong").textContent()).trim();
  assert.match(code, /^[A-HJKMNP-Z2-9]{8}$/);
  const classUrl = tp.url().replace(/\?.*$/, "");
  await shot(tp, "01-teacher-code");

  // 2. Student joins with the code (lower case, with a dash), declares 16+ and consents.
  const sp = await session(student);
  await sp.goto(origin + "/groups/join");
  await sp.getByLabel("Guruh kodi").fill(code.slice(0, 4).toLowerCase() + "-" + code.slice(4));
  await sp.getByRole("button", { name: "Davom etish" }).click();
  await expect(sp.getByRole("heading", { name: "Python amaliyot 1-guruh (DEMO)" })).toBeVisible();
  await expect(sp.getByText("Ustoz: Ustoz")).toBeVisible();
  await sp.getByLabel("Tug‘ilgan yilingiz").fill("2004");
  const joinButton = sp.getByRole("button", { name: "Guruhga qo‘shilish" }).last();
  await expect(joinButton).toBeDisabled();
  await sp.getByLabel("Tushundim va roziman").check();
  await shot(sp, "02-student-join-consent");
  await joinButton.click();
  await expect(sp.getByText("Ustoz sizni tasdiqlashini kuting.")).toBeVisible({ timeout: 15000 });

  // 3. Teacher approves the pending student.
  await tp.goto(classUrl + "?tab=students");
  await expect(tp.getByRole("tab", { name: /O‘quvchilar \(1\)/ })).toBeVisible({ timeout: 15000 });
  await tp.getByRole("button", { name: "Tasdiqlash" }).click();
  await expect(tp.getByText("Faol", { exact: true })).toBeVisible({ timeout: 15000 });
  await shot(tp, "03-teacher-roster");

  // 4. Teacher creates and publishes a practical task.
  await tp.getByRole("tab", { name: "Topshiriqlar" }).click();
  await tp.getByRole("button", { name: "Yangi topshiriq" }).click();
  await tp.getByLabel("Nomi").fill("Ro‘yxat yig‘indisi");
  await tp
    .getByLabel("Ko‘rsatma")
    .fill("1. sonlar ro‘yxatini yarating.\n2. Yig‘indisini chiqaring.");
  await tp.getByLabel("Boshlang‘ich kod (ixtiyoriy)").fill("sonlar = []\n");
  await tp.getByRole("button", { name: "Qoralama sifatida saqlash" }).click();
  await expect(tp.getByText("Qoralama: o‘quvchilar hali ko‘rmaydi")).toBeVisible({
    timeout: 15000,
  });
  await tp.getByRole("button", { name: "E’lon qilish" }).click();
  await expect(tp.getByRole("button", { name: "Qabulni yopish" })).toBeVisible({ timeout: 15000 });
  const taskUrl = tp.url();
  await shot(tp, "04-teacher-task");

  // 5. Student opens the task, writes code (draft autosaves), turns it in.
  await sp.goto(classUrl);
  await expect(sp.getByRole("heading", { name: /Bajarilishi kerak/ })).toBeVisible({
    timeout: 15000,
  });
  await sp.getByRole("link", { name: /Ro‘yxat yig‘indisi/ }).click();
  const editor = sp.getByLabel("Python kodi");
  await expect(editor).toHaveValue("sonlar = []\n", { timeout: 15000 });
  await editor.fill("sonlar = [1, 2, 3]\nprint(sum(sonlar))");
  await expect(sp.getByText(/Qoralama saqlandi/)).toBeVisible({ timeout: 15000 });
  await shot(sp, "05-student-editor");
  await sp.getByRole("button", { name: "Topshirish", exact: true }).click();
  await expect(sp.getByRole("button", { name: "Qaytarib olish" })).toBeVisible({ timeout: 15000 });

  // 6. Teacher reviews from the queue and returns the work with a comment.
  await tp.goto(classUrl + "?tab=review");
  await tp.getByRole("link", { name: "Tekshirish", exact: true }).click();
  await expect(tp.getByRole("heading", { name: "Aziza" })).toBeVisible({ timeout: 15000 });
  await expect(
    tp.locator("figure.cls-code", { hasText: "Python kodi" }).locator("pre"),
  ).toContainText("print(sum(sonlar))");
  const returnButton = tp.getByRole("button", { name: "Qayta ishlashga qaytarish" });
  await expect(returnButton).toBeDisabled();
  await tp.getByLabel("Izoh o‘quvchiga").fill("Bo‘sh ro‘yxat uchun ham tekshiring.");
  await returnButton.click();
  await expect(tp.locator(".cls-thread li", { hasText: "Bo‘sh ro‘yxat" })).toBeVisible({
    timeout: 15000,
  });
  await expect(
    tp.getByRole("region", { name: "Aziza" }).getByText("Qaytarildi", { exact: true }),
  ).toBeVisible();
  await shot(tp, "06-teacher-review");

  // 7. Student sees the feedback, can no longer unsubmit the reviewed version, resubmits.
  await sp.reload();
  await expect(sp.getByText(/Ustoz ishni qayta ishlashga qaytardi/)).toBeVisible({
    timeout: 15000,
  });
  await expect(sp.getByText("Bo‘sh ro‘yxat uchun ham tekshiring.")).toBeVisible();
  await sp.getByLabel("Python kodi").fill("sonlar = []\nprint(sum(sonlar) if sonlar else 0)");
  await sp.getByRole("button", { name: "Qayta topshirish" }).click();
  await expect(sp.getByText("Topshirildi", { exact: true })).toBeVisible({ timeout: 15000 });
  await shot(sp, "07-student-resubmitted");

  // 8. Teacher accepts the second attempt.
  await tp.goto(taskUrl);
  await tp.getByRole("button", { name: "Ishni ko‘rish" }).click();
  await expect(tp.getByText(/2-urinish/)).toBeVisible({ timeout: 15000 });
  await tp.getByRole("button", { name: "Qabul qilish" }).click();
  await expect(tp.getByText("Qabul qilindi").first()).toBeVisible({ timeout: 15000 });
  await sp.goto(classUrl);
  await expect(sp.getByRole("heading", { name: /Qabul qilingan/ })).toBeVisible({ timeout: 15000 });
  await shot(sp, "08-student-accepted");

  // 9. Mobile layout of the student task list.
  const mobile = await session(student, { width: 390, height: 844 });
  await mobile.goto(classUrl);
  await expect(mobile.getByRole("heading", { name: /Qabul qilingan/ })).toBeVisible({
    timeout: 15000,
  });
  await shot(mobile, "09-student-mobile");

  // No XP, gems or PeerPoints moved; Classroom documents stay closed to the client SDK.
  for (const actor of [teacher, student]) {
    const profile = await fixture.db.doc(`profiles/${actor.uid}`).get();
    assert.equal(profile.get("peercoins"), 10);
    const xp = await fixture.db.collection(`profiles/${actor.uid}/learning_xp_v2_events`).get();
    const gems = await fixture.db.collection(`profiles/${actor.uid}/learning_gem_events`).get();
    assert.equal(xp.size + gems.size, 0);
  }
  assert.deepEqual(errors, []);
});
