import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import { expect as baseExpect } from "@playwright/test";
const expect = baseExpect.configure({ timeout: 20000 });
import { demoConfig } from "../scripts/demo-config.mjs";
import { prepareDemo } from "../scripts/demo-prepare.mjs";
import { checkDemo } from "../scripts/demo-check.mjs";
import { credentials, demoBrowser, readBackend } from "../scripts/demo-tools.mjs";
import { backupDemo } from "../scripts/demo-backup.mjs";
import { demoPeople, demoName } from "../scripts/demo-fixtures.mjs";
test("Demo Day two isolated users complete the externally blocked local journey", async (t) => {
  const config = demoConfig(),
    artifact = process.env.DEMO_ARTIFACT || "e2e/artifacts/demoday-identity-update";
  await mkdir(artifact, { recursive: true });
  await writeFile(
    artifact + "/certification.json",
    JSON.stringify({ status: "IN_PROGRESS", project: config.project }),
  );
  t.after(async () => {
    const report = JSON.parse(await readFile(artifact + "/certification.json", "utf8"));
    if (report.status !== "PASS") {
      report.status = "PARTIAL";
      await writeFile(artifact + "/certification.json", JSON.stringify(report, null, 2));
    }
  });
  await prepareDemo(config);
  assert.equal(await checkDemo(config), "clean");
  const state = await credentials(config),
    backend = await readBackend(config),
    session = await demoBrowser(config);
  const contexts = [session.page.context(), await session.context()],
    pages = [session.page, await contexts[1].newPage()];
  const errors = [];
  for (const p of pages) p.on("pageerror", (e) => errors.push(e.message));
  const users = await Promise.all(state.users.map((p) => backend.auth.getUserByEmail(p.email)));
  const financial = async () =>
    Promise.all(
      users.map(async (u) => {
        const p = (await backend.db.doc("profiles/" + u.uid).get()).data();
        return { peercoins: p.peercoins, weekly: p.weekly_lessons_used, plan: p.plan };
      }),
    );
  const before = await financial();
  try {
    await mkdir(artifact, { recursive: true });
    for (let i = 0; i < 2; i++) {
      await pages[i].goto(config.base + "/login");
      await pages[i].locator("#email").fill(state.users[i].email);
      await pages[i].locator("#password").fill(state.users[i].password);
      await pages[i].getByRole("button", { name: "Kirish", exact: true }).click();
      await expect(pages[i]).toHaveURL(/dashboard/);
    }
    const [A, B] = pages;
    await A.getByRole("textbox").first().fill("React");
    await A.getByLabel("Muloqot tili", { exact: true }).selectOption("O'zbekcha");
    await A.getByLabel("Ko‘nikma darajasi", { exact: true }).selectOption("advanced");
    const card = A.getByRole("article").filter({ hasText: demoName(demoPeople[1]) });
    await expect(card).toBeVisible();
    await A.screenshot({ path: artifact + "/01-discover.png", fullPage: true });
    await card.getByRole("link", { name: "Profilni ko‘rish" }).click();
    await expect(A.getByRole("heading", { level: 1 })).toHaveText(demoName(demoPeople[1]));
    await A.screenshot({ path: artifact + "/02-partner.png", fullPage: true });
    await A.getByRole("link", { name: "Chat qilish", exact: true }).click();
    const intro =
      "Salom! Men React o‘rganmoqchiman. Sizga SQL bo‘yicha yordam bera olaman. Tajriba almashamizmi?";
    await A.getByLabel("Tanishtiruv xabari", { exact: true }).fill(intro);
    await A.screenshot({ path: artifact + "/03-request.png", fullPage: true });
    await A.getByRole("button", { name: "So‘rov yuborish", exact: true }).click();
    await expect(A.getByText("Javob kutilmoqda", { exact: false }).first()).toBeVisible();
    await B.goto(config.base + "/chats?tab=notifications");
    await expect(B.getByText(intro, { exact: true })).toBeVisible();
    await B.screenshot({ path: artifact + "/04-notification.png", fullPage: true });
    await B.getByRole("button", { name: "Qabul qilish", exact: true }).click();
    await expect(B).toHaveURL(/conversation=dm_/);
    const requests = await backend.db.collection("chat_requests").get();
    assert.equal(requests.size, 1);
    const conversation = requests.docs[0].data().conversationId;
    assert.equal(
      (await backend.db.collection("private_conversations/" + conversation + "/messages").get())
        .size,
      1,
    );
    await expect(B.getByRole("log").getByText(intro, { exact: true })).toBeVisible();
    await B.screenshot({ path: artifact + "/05-accepted.png", fullPage: true });
    await expect
      .poll(
        async () =>
          (
            await backend.db.doc("profiles/" + users[1].uid + "/chat_inbox/" + conversation).get()
          ).data().unreadCount,
      )
      .toBe(0);
    await B.getByRole("button", { name: "Chatlar ro‘yxatiga qaytish", exact: true }).click();
    await A.getByRole("button", { name: "Chatga o‘tish", exact: true }).click();
    await expect(A.locator("#chat-message")).toBeEnabled();
    const message = "SQL bo‘yicha yordam bera olaman 👋";
    await A.locator("#chat-message").fill(message);
    await A.locator("#chat-message").press("Enter");
    const row = B.locator(".chat-row").filter({ hasText: message });
    await expect(row.locator(".chat-count")).toHaveText("1");
    await row.click();
    await B.bringToFront();
    await expect(B.getByRole("log").getByText(message, { exact: true })).toHaveCount(1);
    await expect(A.locator(".chat-bubble").filter({ hasText: message })).toContainText("O‘qildi");
    const reply = "Rahmat! React bilan boshlaymiz 😊";
    await expect(B.locator("#chat-message")).toBeEnabled();
    await B.locator("#chat-message").fill(reply);
    await B.locator("#chat-message").press("Enter");
    await expect(A.getByRole("log").getByText(reply, { exact: true })).toHaveCount(1);
    await A.reload();
    await B.reload();
    for (const p of pages)
      await expect(p.getByRole("log").getByText(reply, { exact: true })).toHaveCount(1);
    await A.screenshot({ path: artifact + "/06-realtime.png", fullPage: true });
    assert.deepEqual(await financial(), before);
    assert.equal((await backend.db.collection("point_transactions").limit(1).get()).size, 0);
    assert.deepEqual(session.attempts, []);
    assert.deepEqual(session.external, []);
    assert.deepEqual(errors, []);
    await contexts[0].close();
    await expect(B.locator("#chat-message")).toBeEnabled();
    await writeFile(
      artifact + "/certification.json",
      JSON.stringify(
        {
          status: "BROWSER_FLOW_PASS_PENDING_BACKUP",
          scope: "browser-external-network-blocked; OS offline unverified",
          project: config.project,
          database: config.database,
          independentContexts: 2,
          externalOrigins: session.external,
          financialAttempts: session.attempts,
          financialBefore: before,
          financialAfter: await financial(),
          requestCount: requests.size,
          introductionCount: 1,
          credentialsIncluded: false,
        },
        null,
        2,
      ),
    );
  } finally {
    await session.browser.close();
    await backend.close();
  }
  await backupDemo(config);
  assert.equal(await checkDemo(config), "continuation");
  const report = JSON.parse(await readFile(artifact + "/certification.json", "utf8"));
  report.status = "PASS";
  report.backupVerified = true;
  await writeFile(artifact + "/certification.json", JSON.stringify(report, null, 2));
});
