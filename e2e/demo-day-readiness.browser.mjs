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
test("Demo Day current UI: two isolated users complete the local golden path", async (t) => {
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
  const responsive = [];
  async function setTheme(page, theme) {
    if (
      (await page.locator(".workspace-theme").getAttribute("aria-pressed")) ===
      String(theme === "dark")
    )
      return;
    const original = page.url();
    const hidden = !(await page.locator(".workspace-theme").isVisible());
    // Compact conversations intentionally hide preferences; use the actual list toolbar.
    if (hidden) await page.goto(config.base + "/chats");
    await page.locator(".workspace-theme").click();
    if (hidden) {
      await page.goto(original);
      await expect(page.locator("#chat-message")).toBeEnabled();
    }
  }
  async function inspectLayouts(page, route) {
    for (const width of [390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const theme of ["light", "dark"]) {
        await setTheme(page, theme);
        await expect(page.locator("[data-peer-theme]").first()).toHaveAttribute(
          "data-peer-theme",
          `app-${theme}`,
        );
        await expect
          .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
          .toBe(true);
        await page.screenshot({
          path: `${artifact}/${route}-${width}-${theme}.png`,
          fullPage: true,
        });
        responsive.push({ route, width, theme, overflow: false });
      }
    }
    await page.setViewportSize({ width: 1365, height: 900 });
    await setTheme(page, "light");
  }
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
    // Dashboard is now a real workspace, not the old Discover alias.
    await expect(A.locator(".workspace-dashboard")).toBeVisible();
    await inspectLayouts(A, "dashboard");
    await A.screenshot({ path: artifact + "/00-dashboard.png", fullPage: true });
    await A.goto(config.base + "/profile");
    await expect(A.getByText("SQL", { exact: true }).first()).toBeVisible();
    for (const [placeholder, skill] of [
      ["Masalan: Python, Figma, Ingliz tili…", "HTML Flexbox"],
      ["Masalan: Docker, Prompt Engineering…", "SQL JOIN"],
    ]) {
      const input = A.getByPlaceholder(placeholder, { exact: true });
      await input.fill(skill);
      await input.locator("..").getByRole("button", { name: "Qo‘shish", exact: true }).click();
      await expect(A.locator(".peer-skill-tag").filter({ hasText: skill })).toBeVisible();
    }
    await A.reload();
    for (const skill of ["HTML Flexbox", "SQL JOIN"]) {
      await expect(A.locator(".peer-skill-tag").filter({ hasText: skill })).toBeVisible();
      await A.getByRole("button", {
        name: `${skill} — Ko‘nikmani olib tashlash`,
        exact: true,
      }).click();
      await expect(A.locator(".peer-skill-tag").filter({ hasText: skill })).toHaveCount(0);
    }
    await inspectLayouts(A, "profile");
    await A.screenshot({ path: artifact + "/00-profile.png", fullPage: true });
    await A.goto(config.base + "/matches");
    await A.getByRole("textbox").first().fill("React");
    await A.getByLabel("Muloqot tili", { exact: true }).selectOption("O'zbekcha");
    await A.getByLabel("Ko‘nikma darajasi", { exact: true }).selectOption("advanced");
    const card = A.getByRole("article").filter({ hasText: demoName(demoPeople[1]) });
    await expect(card).toBeVisible();
    await inspectLayouts(A, "discovery");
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
    const pending = (await backend.db.collection("chat_requests").get()).docs[0];
    const consentChecks = await A.evaluate(
      async ({ requestId, peer, intro }) => {
        const api = await import("/src/lib/chat-requests.ts");
        const denied = async (work) => {
          try {
            await work();
            return "UNEXPECTED_SUCCESS";
          } catch (e) {
            return e.code;
          }
        };
        const senderAccept = await denied(() =>
          api.acceptChatRequest(requestId, crypto.randomUUID()),
        );
        const sendBeforeConsent = await denied(() =>
          api.sendPrivateMessage({
            conversationId: "dm_" + "0".repeat(64),
            clientRequestId: crypto.randomUUID(),
            text: "This must not be delivered before consent.",
          }),
        );
        const duplicate = await api.createChatRequest({
          recipientUid: peer,
          introduction: intro,
          clientRequestId: crypto.randomUUID(),
        });
        return { senderAccept, sendBeforeConsent, duplicate: duplicate.requestId };
      },
      { requestId: pending.id, peer: users[1].uid, intro },
    );
    assert.equal(consentChecks.senderAccept, "functions/failed-precondition");
    assert.equal(consentChecks.sendBeforeConsent, "functions/failed-precondition");
    assert.equal(consentChecks.duplicate, pending.id);
    assert.equal((await backend.db.collection("chat_requests").get()).size, 1);
    await writeFile(artifact + "/consent-checks.json", JSON.stringify(consentChecks, null, 2));
    await B.goto(config.base + "/chats?tab=notifications");
    await expect(B.getByText(intro, { exact: true })).toBeVisible();
    await B.screenshot({ path: artifact + "/04-notification.png", fullPage: true });
    await B.getByRole("button", { name: "Qabul qilish", exact: true }).click();
    await expect(B).toHaveURL(/conversation=dm_/);
    const requests = await backend.db.collection("chat_requests").get();
    assert.equal(requests.size, 1);
    const conversation = requests.docs[0].data().conversationId;
    const messages = backend.db.collection(`private_conversations/${conversation}/messages`);
    const first = await messages.get();
    assert.equal(first.size, 1);
    assert.equal(first.docs[0].get("sequence"), 1);
    assert.equal(first.docs[0].get("senderId"), users[0].uid);
    assert.equal(first.docs[0].get("text"), intro);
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
    await B.goto(config.base + "/chats");
    await A.goto(config.base + "/chats?conversation=" + conversation);
    await expect(A.locator("#chat-message")).toBeEnabled();
    let sentPayload;
    A.on("request", (r) => {
      if (new URL(r.url()).pathname.endsWith("/sendPrivateMessage"))
        sentPayload = r.postDataJSON()?.data;
    });
    const message = "SQL bo‘yicha yordam bera olaman 👋";
    await A.locator("#chat-message").fill(message);
    await A.locator("#chat-message").press("Enter");
    const row = B.locator(".chat-row").filter({ hasText: message });
    await expect(row.locator(".chat-count")).toHaveText("1");
    await row.click();
    await B.bringToFront();
    await expect(B.getByRole("log").getByText(message, { exact: true })).toHaveCount(1);
    await expect(A.locator(".chat-bubble").filter({ hasText: message })).toContainText("O‘qildi");
    assert.ok(sentPayload?.clientRequestId);
    const retries = await A.evaluate(async (payload) => {
      const { sendPrivateMessage } = await import("/src/lib/chat-requests.ts");
      return Promise.all([sendPrivateMessage(payload), sendPrivateMessage(payload)]);
    }, sentPayload);
    assert.equal(retries[0].messageId, retries[1].messageId);
    assert.equal(
      (await backend.db.collection(`private_conversations/${conversation}/messages`).get()).size,
      2,
    );
    await writeFile(
      artifact + "/duplicate-message-check.json",
      JSON.stringify(
        {
          identicalAcknowledgments: JSON.stringify(retries[0]) === JSON.stringify(retries[1]),
          messageCount: 2,
        },
        null,
        2,
      ),
    );
    const reply = "Rahmat! React bilan boshlaymiz 😊";
    await expect(B.locator("#chat-message")).toBeEnabled();
    await B.locator("#chat-message").fill(reply);
    await B.locator("#chat-message").press("Enter");
    await expect(A.getByRole("log").getByText(reply, { exact: true })).toHaveCount(1);
    await A.reload();
    await B.reload();
    for (const p of pages) {
      for (const text of [intro, message, reply])
        await expect(p.getByRole("log").getByText(text, { exact: true })).toHaveCount(1);
    }
    await inspectLayouts(A, "conversation");
    await A.goto(config.base + "/dashboard");
    await A.getByRole("button", { name: "Chiqish", exact: true }).click();
    await expect(A).toHaveURL(/\/(?:login)?$/);
    assert.equal(
      await A.evaluate(
        async () => (await import("/src/lib/firebase.ts")).auth.currentUser === null,
      ),
      true,
    );
    await A.goto(config.base + "/login");
    await A.locator("#email").fill(state.users[0].email);
    await A.locator("#password").fill(state.users[0].password);
    await A.getByRole("button", { name: "Kirish", exact: true }).click();
    await expect(A).toHaveURL(/dashboard/);
    await A.goto(config.base + "/chats?conversation=" + conversation);
    await expect(A.getByRole("log").getByText(reply, { exact: true })).toHaveCount(1);
    await writeFile(artifact + "/responsive.json", JSON.stringify(responsive, null, 2));
    await A.screenshot({ path: artifact + "/06-realtime.png", fullPage: true });
    await A.getByLabel("Suhbat bo‘yicha amallar", { exact: true }).click();
    await A.getByRole("button", { name: "Bloklash", exact: true }).click();
    await expect(A.getByText("Hamkor bloklangan.", { exact: true })).toBeVisible();
    await expect(A.locator("#chat-message")).toBeDisabled();
    const rejected = B.waitForResponse((response) =>
      new URL(response.url()).pathname.endsWith("/sendPrivateMessage"),
    );
    const deniedText = "Blokdan keyin bu xabar yuborilmasligi kerak.";
    await B.locator("#chat-message").fill(deniedText);
    await B.locator("#chat-message").press("Enter");
    assert.equal((await (await rejected).json()).error?.status, "FAILED_PRECONDITION");
    await expect(
      B.getByRole("alert").filter({ hasText: "Bu amal hozir mumkin emas" }),
    ).toBeVisible();
    await expect(A.getByRole("log").getByText(deniedText, { exact: true })).toHaveCount(0);
    assert.equal((await messages.get()).size, 3);
    await A.screenshot({ path: artifact + "/07-block.png", fullPage: true });
    await A.getByRole("button", { name: "Blokdan chiqarish", exact: true }).click();
    await expect(A.locator("#chat-message")).toBeEnabled();
    await B.reload();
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
          persistedMessageCount: 3,
          blockedSendStatus: "FAILED_PRECONDITION",
          deniedMessagePersisted: false,
          credentialsIncluded: false,
        },
        null,
        2,
      ),
    );
  } catch (error) {
    await writeFile(
      artifact + "/failure.json",
      JSON.stringify(
        { message: error.message, urls: pages.map((p) => p.url()), responsive },
        null,
        2,
      ),
    );
    for (let i = 0; i < pages.length; i++)
      await pages[i]
        .screenshot({ path: `${artifact}/failure-${i}.png`, fullPage: true })
        .catch(() => {});
    throw error;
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
