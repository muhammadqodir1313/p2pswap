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

test("MVP-1D realtime, previews, read receipts, older inbox pages, mobile and account isolation", async () => {
  const rules = await initializeTestEnvironment({
    projectId: project,
    firestore: {
      host: "127.0.0.1",
      port: 8187,
      rules: await readFile(new URL("../firestore.rules", import.meta.url), "utf8"),
    },
  });
  const browser = await chromium.launch(),
    contexts = [],
    errors = [];
  const financialAttempts = [];
  const tag = randomUUID().slice(0, 8);
  async function actor(name) {
    const email = name + tag + "@example.test",
      password = randomUUID(),
      u = await auth.createUser({ email, password });
    await db.doc("profiles/" + u.uid).set({
      id: u.uid,
      first_name: name,
      last_name: tag,
      teach: ["React"],
      learn: [],
      is_active: true,
      is_demo: false,
      onboarding_status: "completed",
      peercoins: 10,
      weekly_lessons_used: 0,
      weekly_points_used: 0,
      plan: "free",
    });
    return { uid: u.uid, email, password, name };
  }
  async function login(user) {
    const c = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    contexts.push(c);
    await c.route("**/*", mvpNetworkGuard(financialAttempts));
    const p = await c.newPage();
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto("http://127.0.0.1:3000/login");
    assert.equal(
      await p.evaluate(
        async () => (await import("/src/lib/firebase.ts")).emulatorSettings?.projectId,
      ),
      project,
    );
    await p.locator("#email").fill(user.email);
    await p.locator("#password").fill(user.password);
    await p.getByRole("button", { name: "Kirish", exact: true }).click();
    await expect(p).toHaveURL(/dashboard/);
    return p;
  }
  async function create(p, peer) {
    return p.evaluate(
      async (recipientUid) =>
        (await import("/src/lib/chat-requests.ts")).createChatRequest({
          recipientUid,
          introduction: "Salom " + recipientUid.slice(0, 5),
          clientRequestId: crypto.randomUUID(),
        }),
      peer,
    );
  }
  async function accept(p, id) {
    return p.evaluate(
      async (requestId) =>
        (await import("/src/lib/chat-requests.ts")).acceptChatRequest(
          requestId,
          crypto.randomUUID(),
        ),
      id,
    );
  }
  const bubble = (p, text) => p.locator(".chat-log .chat-bubble p").filter({ hasText: text });
  try {
    const [a, b, c] = await Promise.all(["Writer", "Reader", "Other"].map(actor));
    const A = await login(a),
      B = await login(b),
      C = await login(c);
    const first = await create(A, b.uid),
      one = await accept(B, first.requestId);
    const second = await create(A, c.uid),
      two = await accept(C, second.requestId);
    const batch = db.batch();
    const archivedAt = (index) => Date.UTC(2025, 0, 1) - index * 60_000;
    for (let i = 0; i < 51; i++) {
      const peer = "old_" + tag + "_" + String(i).padStart(3, "0"),
        id = "dm_" + String(i).padStart(64, "0");
      batch.set(db.doc("profiles/" + peer), {
        id: peer,
        first_name: "Archive" + i,
        last_name: tag,
        is_active: true,
        is_demo: false,
        teach: [],
        learn: [],
      });
      batch.set(db.doc("profiles/" + a.uid + "/chat_inbox/" + id), {
        conversationId: id,
        peerUid: peer,
        lastMessageAt: require("firebase-admin/firestore").Timestamp.fromMillis(1000000 - i),
        lastMessagePreview: "Archive preview " + i,
        readVersion: 1,
        unreadCount: 0,
      });
    }
    for (let i = 0; i < 51; i++) {
      const requestId = "req_" + tag.padEnd(56, "0") + (1000 + i).toString(16).padStart(8, "0");
      const createdAt = require("firebase-admin/firestore").Timestamp.fromMillis(archivedAt(i));
      batch.set(db.doc("chat_requests/" + requestId), {
        senderId: a.uid,
        recipientId: "old_" + tag + "_" + String(i).padStart(3, "0"),
        status: "cancelled",
        introduction: "Archive request " + i,
        createdAt,
      });
      batch.set(db.doc("profiles/" + a.uid + "/notifications/old_" + i), {
        kind: "chat_request_closed",
        createdAt,
        readAt: createdAt,
      });
    }
    await batch.commit();
    await A.goto("http://127.0.0.1:3000/chats?conversation=" + one.conversationId);
    await expect(A.locator("#chat-message")).toBeEnabled();
    const text = "Jonli salom 👋 " + tag;
    await A.locator("#chat-message").fill(text);
    await A.locator("#chat-message").press("Enter");
    await expect(bubble(A, text)).toHaveCount(1);
    await expect
      .poll(
        async () =>
          (await db.doc("profiles/" + b.uid + "/chat_inbox/" + one.conversationId).get()).data()
            .unreadCount,
      )
      .toBe(2);
    await B.goto("http://127.0.0.1:3000/chats");
    await B.bringToFront();
    const row = B.locator(".chat-row").filter({ hasText: text });
    await expect(row).toBeVisible();
    await expect(row.locator(".chat-count")).toHaveText("2");
    await row.click();
    await expect(bubble(B, text)).toHaveCount(1);
    await expect
      .poll(
        async () =>
          (await db.doc("profiles/" + b.uid + "/chat_inbox/" + one.conversationId).get()).data()
            .unreadCount,
      )
      .toBe(0);
    await expect(A.locator(".chat-bubble").filter({ hasText: text })).toContainText("O‘qildi");
    const reply = "Javob 😀 " + tag;
    await expect(B.locator("#chat-message")).toBeEnabled();
    await B.locator("#chat-message").fill(reply);
    await B.locator("#chat-message").press("Enter");
    await expect(bubble(A, reply)).toHaveCount(1);
    await A.reload();
    await B.reload();
    await expect(bubble(A, text)).toHaveCount(1);
    await expect(bubble(B, reply)).toHaveCount(1);
    const search = A.getByRole("textbox", {
      name: "Yuklangan suhbatlardan hamkor ismini qidirish",
    });
    await search.fill("  READER  ");
    await expect(A.locator(".chat-row")).toHaveCount(1);
    await A.getByRole("button", { name: "Qidiruvni tozalash" }).click();
    const listeners = () =>
      A.evaluate(async () => (await import("/src/lib/subscription-scope.ts")).pagedListenerCount());
    await expect.poll(listeners).toBe(3);
    await A.getByRole("button", { name: "Yana yuklash", exact: true }).click();
    await search.fill("Archive50");
    await expect(A.locator(".chat-row")).toHaveCount(1);
    await expect.poll(listeners).toBe(4);
    await A.getByRole("button", { name: "Qidiruvni tozalash" }).click();
    await A.getByRole("button", { name: "Faqat so‘nggi sahifani ko‘rsatish" }).click();
    await expect.poll(listeners).toBe(3);
    console.log("MVP-1E paginated listeners first/load/compact", 3, 4, 3);
    await A.locator(".chat-row")
      .filter({ hasText: c.name + " " + tag })
      .click();
    await expect(A.locator(".chat-thread-header")).toContainText(c.name + " " + tag);
    await expect(A.locator("#chat-message")).toBeEnabled();
    await A.locator("#chat-message").fill("Saqlangan qoralama");
    await A.locator("#chat-message").dispatchEvent("keydown", { key: "Enter", isComposing: true });
    const hidden = "Boshqa suhbat " + tag;
    await B.locator("#chat-message").fill(hidden);
    await B.locator("#chat-message").press("Enter");
    await expect(bubble(A, hidden)).toHaveCount(0);
    await A.locator(".chat-row")
      .filter({ hasText: b.name + " " + tag })
      .click();
    await expect(A.locator(".chat-thread-header")).toContainText(b.name + " " + tag);
    await expect(bubble(A, hidden)).toHaveCount(1);
    await A.locator(".chat-row")
      .filter({ hasText: c.name + " " + tag })
      .click();
    await expect(A.locator(".chat-thread-header")).toContainText(c.name + " " + tag);
    await expect(A.locator("#chat-message")).toHaveValue("Saqlangan qoralama");
    await A.locator(".chat-row")
      .filter({ hasText: b.name + " " + tag })
      .click();
    await expect(A.locator(".chat-thread-header")).toContainText(b.name + " " + tag);
    let fail = true;
    await A.route("**/sendPrivateMessage", (r) => {
      if (fail) {
        fail = false;
        return r.abort();
      }
      return r.continue();
    });
    await expect(A.locator("#chat-message")).toBeEnabled();
    await A.locator("#chat-message").fill("Offline qoralama");
    await A.context().setOffline(true);
    await expect(A.locator("#chat-message")).toBeDisabled();
    await A.context().setOffline(false);
    await expect(A.locator("#chat-message")).toBeEnabled();
    await expect(A.locator("#chat-message")).toHaveValue("Offline qoralama");
    const retry = "Qayta yuborish " + tag;
    await expect(A.locator("#chat-message")).toBeEnabled();
    await A.locator("#chat-message").fill(retry);
    await A.locator("#chat-message").press("Enter");
    await expect(A.getByRole("alert")).toBeVisible();
    await A.getByRole("button", { name: "Xabar yuborish", exact: true }).click();
    await expect(bubble(B, retry)).toHaveCount(1);
    await B.setViewportSize({ width: 360, height: 800 });
    await B.emulateMedia({ reducedMotion: "reduce" });
    const { default: AxeBuilder } = await import("@axe-core/playwright");
    const accessibility = await new AxeBuilder({ page: B })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    assert.deepEqual(
      accessibility.violations.map((v) => ({ id: v.id, impact: v.impact })),
      [],
    );
    await expect(
      B.getByRole("button", { name: "Chatlar ro‘yxatiga qaytish", exact: true }),
    ).toBeVisible();
    assert.equal(await B.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await mkdir("e2e/artifacts/mvp1e", { recursive: true });
    await A.screenshot({ path: "e2e/artifacts/mvp1e/desktop.png", fullPage: true });
    await B.screenshot({ path: "e2e/artifacts/mvp1e/mobile.png", fullPage: true });
    await B.getByRole("button", { name: "Chatlar ro‘yxatiga qaytish", exact: true }).click();
    await expect(B.locator(".chat-row").first()).toBeVisible();
    await A.goto("http://127.0.0.1:3000/chats");
    await A.getByRole("button", { name: "Chiqish", exact: true }).click();
    await expect
      .poll(() =>
        A.evaluate(async () =>
          (await import("/src/lib/subscription-scope.ts")).pagedListenerCount(),
        ),
      )
      .toBe(0);
    console.log("MVP-1E paginated listeners after logout", 0);
    await A.goto("http://127.0.0.1:3000/login");
    await A.locator("#email").fill(c.email);
    await A.locator("#password").fill(c.password);
    await A.getByRole("button", { name: "Kirish", exact: true }).click();
    await expect(A).toHaveURL(/dashboard/);
    await A.goto("http://127.0.0.1:3000/chats?conversation=" + one.conversationId);
    await expect(A.getByRole("alert")).toContainText("Suhbatni ochib bo‘lmadi");
    await expect(bubble(A, text)).toHaveCount(0);
    for (const u of [a, b, c]) {
      const p = (await db.doc("profiles/" + u.uid).get()).data();
      assert.equal(p.peercoins, 10);
      assert.equal(p.weekly_lessons_used, 0);
      assert.equal(p.weekly_points_used, 0);
      assert.equal(
        (await db.collection("point_transactions").where("teacher_id", "==", u.uid).get()).size,
        0,
      );
      assert.equal(p.plan, "free");
      assert.equal(
        (await db.collection("point_transactions").where("learner_id", "==", u.uid).get()).size,
        0,
      );
    }
    const history = await login(a);
    await history.goto("http://127.0.0.1:3000/chats?tab=requests");
    await expect(history.getByRole("button", { name: "Yana yuklash", exact: true })).toBeVisible();
    await history.getByRole("button", { name: "Yana yuklash", exact: true }).click();
    await expect(history.getByText("Archive request 50", { exact: true })).toBeVisible();
    await history.goto("http://127.0.0.1:3000/chats?tab=notifications");
    const notifications = history.locator(".workspace-notifications > article");
    const moreNotifications = history.getByRole("button", { name: "Yana yuklash", exact: true });
    const lastArchiveTime = await history.evaluate(
      (time) => new Date(time).toLocaleString("uz-UZ"),
      archivedAt(50),
    );
    const lastArchive = notifications.filter({
      has: history.getByText(lastArchiveTime, { exact: true }),
    });
    await expect(notifications).toHaveCount(50);
    await expect(lastArchive).toHaveCount(0);
    const firstPage = await notifications.allTextContents();
    const allRows = (await db.collection(`profiles/${a.uid}/notifications`).get()).size;
    await expect(moreNotifications).toBeVisible();
    await moreNotifications.click();
    await expect(notifications).toHaveCount(allRows);
    await expect(lastArchive).toHaveCount(1);
    await expect(lastArchive).not.toHaveAttribute("data-unread");
    assert.deepEqual((await notifications.allTextContents()).slice(0, 50), firstPage);
    await expect(moreNotifications).toHaveCount(0);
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
