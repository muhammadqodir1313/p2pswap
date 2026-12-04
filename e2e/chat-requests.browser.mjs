import { mvpNetworkGuard } from "./mvp-network-guard.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
import { readFile } from "node:fs/promises";
import { initializeTestEnvironment } from "@firebase/rules-unit-testing";
import { chromium, expect } from "@playwright/test";
const project = "demo-peerswap-chat-ui";
if (
  process.env.GCLOUD_PROJECT !== project ||
  process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8187" ||
  process.env.FIREBASE_AUTH_EMULATOR_HOST !== "127.0.0.1:9197"
)
  throw Error("Isolated emulators required");
const require = createRequire(new URL("../functions/package.json", import.meta.url));
const { initializeApp, deleteApp } = require("firebase-admin/app");
const app = initializeApp({ projectId: project });
const db = require("firebase-admin/firestore").getFirestore(app);
const auth = require("firebase-admin/auth").getAuth(app);

test("MVP-1C two-account request acceptance, decline, cancellation, blocks and financial isolation", async () => {
  const rules = await initializeTestEnvironment({
    projectId: project,
    firestore: {
      host: "127.0.0.1",
      port: 8187,
      rules: await readFile(new URL("../firestore.rules", import.meta.url), "utf8"),
    },
  });
  const browser = await chromium.launch();
  const contexts = [];
  const errors = [];
  const financialAttempts = [];
  const tag = randomUUID().slice(0, 8);
  async function actor(name) {
    const email = name + tag + "@example.test",
      password = randomUUID();
    const u = await auth.createUser({ email, password });
    const profile = {
      id: u.uid,
      first_name: name,
      last_name: tag,
      bio: "Hamkorlik",
      teach: name === "Sender" ? ["SQL"] : ["React" + tag],
      learn: name === "Sender" ? ["React" + tag] : ["SQL"],
      spokenLanguages: ["English"],
      is_active: true,
      is_demo: false,
      onboarding_status: "completed",
      plan: "free",
      peercoins: 10,
      weekly_lessons_used: 0,
      weekly_points_used: 0,
    };
    await db.doc("profiles/" + u.uid).set(profile);
    return { uid: u.uid, email, password, name };
  }
  async function login(user) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    contexts.push(context);
    await context.route("**/*", mvpNetworkGuard(financialAttempts));
    const page = await context.newPage();
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("http://127.0.0.1:3000/login");
    assert.equal(
      await page.evaluate(
        async () => (await import("/src/lib/firebase.ts")).emulatorSettings?.projectId,
      ),
      project,
    );
    await page.locator("#email").fill(user.email);
    await page.locator("#password").fill(user.password);
    await page.getByRole("button", { name: "Kirish", exact: true }).click();
    await expect(page).toHaveURL(/dashboard/);
    return page;
  }
  const requestFor = async (a, b) =>
    (
      await db
        .collection("chat_requests")
        .where("senderId", "==", a.uid)
        .where("recipientId", "==", b.uid)
        .get()
    ).docs;
  const finance = async (user) => {
    const d = (await db.doc("profiles/" + user.uid).get()).data();
    return [d.peercoins, d.weekly_lessons_used, d.weekly_points_used, d.plan];
  };
  try {
    const [a, b, c, d, e] = await Promise.all(
      ["Sender", "Recipient", "Decline", "Cancel", "Blocked"].map(actor),
    );
    const users = [a, b, c, d, e],
      before = await Promise.all(users.map(finance));
    const pageA = await login(a),
      pageB = await login(b);
    await pageA.getByRole("link", { name: "Hamkor topish", exact: true }).click();
    await expect(pageA).toHaveURL(/\/matches/);
    await pageA.getByRole("textbox", { name: "O‘rgatiladigan ko‘nikma" }).fill("React" + tag);
    const card = pageA.getByRole("article").filter({ hasText: b.name + " " + tag });
    await expect(card.getByRole("link", { name: "Chat qilish", exact: true })).toBeVisible();
    await card.getByRole("link", { name: "Profilni ko‘rish" }).click();
    await expect(pageA).toHaveURL(/partner/);
    await expect(pageA.getByRole("heading", { level: 1 })).toContainText(b.name);
    assert.deepEqual(await Promise.all(users.map(finance)), before);
    await pageA.getByRole("link", { name: "Chat qilish", exact: true }).focus();
    await pageA.keyboard.press("Enter");
    await expect(pageA.getByLabel("Tanishtiruv xabari", { exact: true })).toBeFocused();
    await pageA.keyboard.press("Escape");
    await expect(pageA.getByRole("heading", { name: "Chatlar", exact: true })).toBeFocused();
    await pageA.goto("http://127.0.0.1:3000/partner?user=" + b.uid);
    await pageA.getByRole("link", { name: "Chat qilish", exact: true }).focus();
    await pageA.keyboard.press("Enter");
    const intro = "Salom 👋 Birga o‘rganamiz " + tag;
    await pageA.getByRole("button", { name: "So‘rov yuborish", exact: true }).click();
    await expect(pageA.getByRole("alert")).toBeVisible();
    await pageA.getByLabel("Tanishtiruv xabari", { exact: true }).fill("  " + intro + "  ");
    await pageA.getByRole("button", { name: "So‘rov yuborish", exact: true }).dblclick();
    await expect(pageA.getByText("Kutilmoqda", { exact: false }).first()).toBeVisible();
    await expect.poll(async () => (await requestFor(a, b)).length).toBe(1);
    const initial = (await requestFor(a, b))[0];
    assert.equal(initial.data().introduction, intro);
    assert.deepEqual(await Promise.all(users.map(finance)), before);
    await pageB.goto("http://127.0.0.1:3000/chats?tab=notifications");
    const activeNav = pageB
      .getByRole("navigation", { name: "Asosiy navigatsiya", exact: true })
      .locator("a[aria-current=page]");
    await expect(activeNav).toHaveCount(1);
    await expect(activeNav).toHaveText("Bildirishnomalar");
    await expect(pageB.getByText(intro, { exact: true })).toBeVisible();
    await expect(pageB.getByRole("button", { name: "Qabul qilish", exact: true })).toBeVisible();
    await pageB.goto("http://127.0.0.1:3000/chats?tab=requests");
    await expect(pageB.getByText(intro, { exact: true })).toBeVisible();
    await pageB.getByRole("button", { name: "Qabul qilish", exact: true }).click();
    await expect(pageB).toHaveURL(/conversation=dm_/);
    assert.deepEqual(await Promise.all(users.map(finance)), before);
    const conversation = (await initial.ref.get()).data().conversationId;
    const messages = await db
      .collection("private_conversations/" + conversation + "/messages")
      .get();
    assert.equal(messages.size, 1);
    assert.equal(messages.docs[0].data().text, intro);
    await pageA.getByRole("button", { name: "Chatga o‘tish", exact: true }).click();
    await expect(pageA).toHaveURL(/conversation=dm_/);
    await pageA.reload();
    await pageB.reload();
    await expect(pageA.getByRole("log").getByText(intro, { exact: true })).toBeVisible();
    await expect(pageB.getByRole("log").getByText(intro, { exact: true })).toBeVisible();
    await pageA.goto("http://127.0.0.1:3000/partner?user=" + b.uid);
    await expect(pageA.getByRole("link", { name: "Chatga o‘tish", exact: true })).toBeVisible();
    await expect(pageA.getByRole("link", { name: "Chat qilish", exact: true })).toHaveCount(0);
    for (const [peer, kind] of [
      [c, "decline"],
      [d, "cancel"],
      [e, "block"],
    ]) {
      await pageA.goto("http://127.0.0.1:3000/partner?user=" + peer.uid);
      await pageA.getByRole("link", { name: "Chat qilish", exact: true }).click();
      await pageA
        .getByLabel("Tanishtiruv xabari", { exact: true })
        .fill("Sinov " + kind + " " + tag);
      await pageA.getByRole("button", { name: "So‘rov yuborish", exact: true }).click();
      await expect.poll(async () => (await requestFor(a, peer)).length).toBe(1);
      const ref = (await requestFor(a, peer))[0].ref;
      if (kind === "cancel") {
        await pageA.getByRole("button", { name: "Bekor qilish", exact: true }).click();
        await expect.poll(async () => (await ref.get()).data().status).toBe("cancelled");
        const recipient = await login(peer);
        await recipient.goto("http://127.0.0.1:3000/chats?tab=requests");
        await expect(
          recipient.getByRole("button", { name: "Qabul qilish", exact: true }),
        ).toHaveCount(0);
      } else {
        const recipient = await login(peer);
        await recipient.setViewportSize({ width: 390, height: 844 });
        await recipient.goto("http://127.0.0.1:3000/chats?tab=requests");
        await recipient
          .getByRole("button", { name: kind === "decline" ? "Rad etish" : "Bloklash", exact: true })
          .click();
        await expect
          .poll(async () => (await ref.get()).data().status)
          .toBe(kind === "decline" ? "rejected" : "cancelled");
        if (kind === "block") {
          await recipient.goto("http://127.0.0.1:3000/partner?user=" + a.uid);
          await expect(
            recipient.getByText("Bu profil hozircha mavjud emas.", { exact: true }),
          ).toBeVisible();
          await pageA.goto("http://127.0.0.1:3000/chats?peer=" + peer.uid);
          await pageA.getByLabel("Tanishtiruv xabari", { exact: true }).fill("Qayta sinov");
          await pageA.getByRole("button", { name: "So‘rov yuborish", exact: true }).click();
          await expect(pageA.getByRole("alert")).toBeVisible();
          assert.equal((await ref.get()).data().status, "cancelled");
        }
      }
    }
    assert.deepEqual(await Promise.all(users.map(finance)), before);
    for (const user of users) {
      assert.equal(
        (await db.collection("point_transactions").where("learner_id", "==", user.uid).get()).size,
        0,
      );
      assert.equal(
        (await db.collection("point_transactions").where("teacher_id", "==", user.uid).get()).size,
        0,
      );
      assert.equal(
        (await db.collection("swap_sessions").where("requester_id", "==", user.uid).get()).size,
        0,
      );
    }
    await mkdir("e2e/artifacts/mvp1c", { recursive: true });
    await pageB.screenshot({ path: "e2e/artifacts/mvp1c/conversation.png", fullPage: true });
    assert.deepEqual(financialAttempts, []);
    assert.deepEqual(errors, []);
  } finally {
    for (const c of contexts) await c.close();
    await browser.close();
    await db.terminate();
    await deleteApp(app);
    await rules.cleanup();
  }
});
