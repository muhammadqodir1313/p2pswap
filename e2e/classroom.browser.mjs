// Classroom ("Guruh", docs/classroom/) on the local Learning emulator stack, through the real UI:
// teacher creates a group → student joins with the code → teacher approves → teacher publishes a
// practical task → student drafts and turns in → teacher returns with a comment → student
// resubmits → teacher accepts → teacher assigns a Learning lesson → the student's verified progress
// shows in the teacher's view without touching XP (phase 3) → announcements, the Classroom inbox,
// rubric grading, the gradebook and Pro CSV, a co-teacher and a scheduled task (phase 4). Flags: VITE_LEARNING_V2 + VITE_CLASSROOM (profiles.mjs "classroom").
import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { chromium, expect } from "@playwright/test";
import { invokeLearning, learningFixture } from "../test/learning-emulator-fixture.mjs";
import { pythonAnswers } from "../functions/lib/learning/expanded/python.js";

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

  // 10. Phase 3: the teacher assigns a Learning lesson (Python, so the view is formative).
  await tp.goto(classUrl);
  await tp.getByRole("button", { name: "Yangi topshiriq" }).click();
  await tp.getByRole("radio", { name: /O‘rganish darsi/ }).check();
  await tp.getByLabel("Kurs").selectOption("python-fundamentals-v1");
  await tp.getByLabel("Dars", { exact: true }).selectOption("py-print");
  await tp.getByLabel("Ko‘rsatma").fill("Darsni oxirigacha bajaring (DEMO).");
  await tp.getByRole("button", { name: "Qoralama sifatida saqlash" }).click();
  await tp.getByRole("button", { name: "E’lon qilish" }).click();
  await expect(tp.getByRole("button", { name: "Qabulni yopish" })).toBeVisible({ timeout: 15000 });
  const lessonUrl = tp.url();
  await expect(tp.getByText("Boshlanmagan").first()).toBeVisible();

  // The student sees the lesson card with a link into the Crafted Journey.
  await sp.goto(lessonUrl);
  const open = sp.getByRole("link", { name: "Darsni ochish" });
  await expect(open).toBeVisible({ timeout: 15000 });
  assert.match(
    await open.getAttribute("href"),
    /\/learn\/courses\/python-fundamentals\/lessons\/py-print\?release=python-fundamentals-v1/,
  );
  await expect(sp.getByText("Boshlanmagan")).toBeVisible();
  await shot(sp, "10-student-lesson");

  // The student passes the lesson's verified check through the real Learning callables.
  const { generation } = (await invokeLearning("getLearningSession", {}, student)).result;
  await invokeLearning(
    "enrollLearningCourse",
    { generation, courseReleaseId: "python-fundamentals-v1" },
    student,
  );
  const { attemptToken } = (
    await invokeLearning(
      "beginVerifiedLearningAttempt",
      {
        generation,
        courseReleaseId: "python-fundamentals-v1",
        activityId: "py-print-check",
        activityVersionId: "py-print-check-v1",
        lessonRevisionId: "py-print-v1",
      },
      student,
    )
  ).result;
  const passed = await invokeLearning(
    "submitVerifiedLearningAttempt",
    { attemptToken, answer: pythonAnswers["py-print"] },
    student,
  );
  assert.equal(passed.result.outcome, "passed");
  // Snapshot the student's Learning and reward data; Classroom reads must not change it.
  const learningPaths = [
    "learning_enrollments",
    "learning_attempts",
    "learning_xp_events",
    "learning_xp_v2_events",
    "learning_gem_events",
  ];
  const snapshot = async () =>
    Promise.all(
      learningPaths.map(async (path) =>
        (await fixture.db.collection(`profiles/${student.uid}/${path}`).get()).docs
          .map((doc) => doc.id + JSON.stringify(doc.data()))
          .sort()
          .join("|"),
      ),
    );
  const before = await snapshot();

  await tp.reload();
  await expect(tp.getByText("Tugatildi (formativ)")).toBeVisible({ timeout: 15000 });
  await expect(tp.getByText("1 / 1 tekshiruv")).toBeVisible();
  await shot(tp, "11-teacher-lesson-progress");
  await sp.reload();
  await expect(sp.getByText("Dars tugatildi. Ustoz buni guruhda ko‘radi.")).toBeVisible({
    timeout: 15000,
  });
  await tp.goto(classUrl);
  await expect(tp.getByRole("definition").first()).toBeVisible({ timeout: 15000 });
  await expect(tp.getByText("1 / 1 o‘quvchi darsni tugatgan")).toBeVisible();
  await shot(tp, "12-teacher-dashboard");
  assert.deepEqual(await snapshot(), before);
  const profile = await fixture.db.doc(`profiles/${student.uid}`).get();
  assert.equal(profile.get("peercoins"), 10);

  // 13. Phase 4: the teacher posts an announcement; the student sees it and an inbox item.
  await tp.goto(classUrl + "?tab=posts");
  await expect(tp.getByRole("heading", { name: "E’lonlar va materiallar" })).toBeVisible({
    timeout: 15000,
  });
  await tp.getByLabel("Matn", { exact: true }).fill("Ertaga dars 10:00 da boshlanadi (DEMO).");
  await tp.getByRole("button", { name: "E’lon qilish", exact: true }).click();
  await expect(tp.locator(".cls-post", { hasText: "Ertaga dars 10:00" })).toBeVisible({
    timeout: 15000,
  });
  await shot(tp, "13-teacher-announcement");
  await sp.goto(classUrl);
  await expect(sp.locator(".cls-post", { hasText: "Ertaga dars 10:00" })).toBeVisible({
    timeout: 15000,
  });
  await sp.getByRole("button", { name: /Bildirishnomalar/ }).click();
  const inbox = sp.getByRole("region", { name: "Bildirishnomalar" });
  await expect(inbox.getByText("Yangi e’lon")).toBeVisible({ timeout: 15000 });
  await shot(sp, "14-student-inbox");

  // 14. A points task with a two-criterion rubric; the student turns in, the teacher grades.
  await tp.goto(classUrl);
  await tp.getByRole("button", { name: "Yangi topshiriq" }).click();
  await tp.getByLabel("Nomi", { exact: true }).fill("Funksiya yozish (baholanadi)");
  await tp.getByLabel("Ko‘rsatma").fill("Ikki sonni qo‘shadigan funksiya yozing (DEMO).");
  await tp.getByRole("radio", { name: /Ball bilan/ }).check();
  await tp.getByRole("button", { name: "Mezon qo‘shish" }).click();
  await tp.getByRole("button", { name: "Mezon qo‘shish" }).click();
  await tp.getByLabel("1-mezon nomi").fill("To‘g‘ri natija");
  await tp.getByLabel("1-mezon bali").fill("6");
  await tp.getByLabel("2-mezon nomi").fill("Kod o‘qilishi");
  await tp.getByLabel("2-mezon bali").fill("4");
  await expect(tp.getByText("Jami: 10 ball")).toBeVisible();
  await shot(tp, "15-teacher-rubric-form");
  await tp.getByRole("button", { name: "Qoralama sifatida saqlash" }).click();
  await tp.getByRole("button", { name: "E’lon qilish", exact: true }).click();
  await expect(tp.getByRole("button", { name: "Qabulni yopish" })).toBeVisible({ timeout: 15000 });
  const gradedUrl = tp.url();
  await sp.goto(gradedUrl);
  await expect(sp.getByText("Baholash: 10 ball")).toBeVisible({ timeout: 15000 });
  await sp.getByLabel("Python kodi").fill("def qosh(a, b):\n    return a + b");
  await sp.getByRole("button", { name: "Topshirish", exact: true }).click();
  await expect(sp.getByRole("button", { name: "Qaytarib olish" })).toBeVisible({ timeout: 15000 });
  await tp.reload();
  await tp.getByRole("button", { name: "Ishni ko‘rish" }).click();
  await expect(tp.getByRole("heading", { name: "Aziza" })).toBeVisible({ timeout: 15000 });
  const accept = tp.getByRole("button", { name: "Baholab qabul qilish" });
  await expect(accept).toBeDisabled();
  await tp.getByLabel("To‘g‘ri natija").fill("5");
  await tp.getByLabel("Kod o‘qilishi").fill("4");
  await accept.click();
  await expect(tp.locator(".cls-grade")).toContainText("9", { timeout: 15000 });
  await shot(tp, "16-teacher-graded");
  await sp.reload();
  await expect(sp.locator(".cls-grade")).toContainText("Baho: 9 / 10 ball", { timeout: 15000 });
  await expect(sp.locator(".cls-grade")).toContainText("To‘g‘ri natija");
  await shot(sp, "17-student-grade");

  // 15. Gradebook; CSV is Pro only, then works for a Pro teacher with names only.
  await tp.goto(classUrl + "?tab=gradebook");
  const book = tp.getByRole("region", { name: "Baholar jurnali" });
  await expect(book).toBeVisible({ timeout: 15000 });
  await expect(book.getByText("9 / 10")).toBeVisible();
  await tp.getByRole("button", { name: /CSV yuklab olish/ }).click();
  await expect(tp.getByText("CSV eksport faqat Pro tarifida mavjud.")).toBeVisible({
    timeout: 15000,
  });
  await shot(tp, "18-teacher-gradebook");
  await fixture.db.doc(`profiles/${teacher.uid}`).update({ plan: "pro" });
  const [download] = await Promise.all([
    tp.waitForEvent("download"),
    tp.getByRole("button", { name: /CSV yuklab olish/ }).click(),
  ]);
  const csvPath = join(output, "gradebook.csv");
  await download.saveAs(csvPath);
  const csvText = await readFile(csvPath, "utf8");
  assert.match(csvText, /Aziza/);
  assert.match(csvText, /Funksiya yozish \(baholanadi\) \(ball \/ 10\)/);
  assert.doesNotMatch(csvText, /@/);
  await fixture.db.doc(`profiles/${teacher.uid}`).update({ plan: "free" });

  // 16. Co-teacher: the owner invites, an approved adult teacher joins with the invite code.
  const helper = await fixture.learner({ profile: { first_name: "Yordamchi", last_name: "DEMO" } });
  await fixture.db.doc(`classroom_teachers/${helper.uid}`).set({
    schemaVersion: 1,
    status: "eligible",
    source: "admin",
    grantedBy: "synthetic-admin",
    ownedGroups: 0,
  });
  await tp.goto(classUrl + "?tab=settings");
  await tp.getByRole("button", { name: "Yordamchi ustozni taklif qilish" }).click();
  const inviteBox = tp.getByRole("region", { name: "Yordamchi ustoz taklif kodi" });
  await expect(inviteBox).toBeVisible({ timeout: 15000 });
  const inviteCode = (await inviteBox.locator("strong").textContent()).trim();
  assert.notEqual(inviteCode, code);
  await shot(tp, "19-owner-invite");
  const hp = await session(helper);
  await hp.goto(origin + "/groups/join?code=" + inviteCode);
  await hp.getByRole("button", { name: "Davom etish" }).click();
  await expect(hp.getByText(/Bu yordamchi ustoz taklif kodi/)).toBeVisible({ timeout: 15000 });
  await hp.getByLabel("Tug‘ilgan yilingiz").fill("1985");
  await hp.getByLabel("Tushundim va roziman").check();
  await hp.getByRole("button", { name: "Yordamchi ustoz bo‘lib qo‘shilish" }).click();
  await expect(hp.getByRole("tab", { name: "Tekshirish" })).toBeVisible({ timeout: 15000 });
  await hp.goto(classUrl + "?tab=gradebook");
  await expect(hp.getByRole("region", { name: "Baholar jurnali" })).toBeVisible({
    timeout: 15000,
  });
  await shot(hp, "20-coteacher-gradebook");
  await tp.goto(classUrl + "?tab=settings");
  await expect(tp.locator(".cls-people", { hasText: "yordamchi ustoz" })).toBeVisible({
    timeout: 15000,
  });

  // 17. Scheduled publish: the task stays hidden from the student until its time.
  await tp.goto(classUrl);
  await tp.getByRole("button", { name: "Yangi topshiriq" }).click();
  await tp.getByLabel("Nomi", { exact: true }).fill("Ertangi mashq (rejalashtirilgan)");
  await tp.getByRole("button", { name: "Qoralama sifatida saqlash" }).click();
  await tp.getByRole("button", { name: "Rejalashtirish" }).click();
  await expect(tp.getByText(/Rejalashtirilgan:/)).toBeVisible({ timeout: 15000 });
  await shot(tp, "21-teacher-scheduled");
  await sp.goto(classUrl);
  await expect(sp.getByRole("link", { name: /Funksiya yozish/ })).toBeVisible({ timeout: 15000 });
  await expect(sp.getByText("Ertangi mashq (rejalashtirilgan)")).toHaveCount(0);
  const after = await fixture.db.doc(`profiles/${student.uid}`).get();
  assert.equal(after.get("peercoins"), 10);

  assert.deepEqual(errors, []);
});
