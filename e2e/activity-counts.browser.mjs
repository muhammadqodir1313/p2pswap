import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { after, test } from "node:test";
import { chromium, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mvpNetworkGuard } from "./mvp-network-guard.mjs";

const project = "demo-peerswap-chat-activity";
const base = "http://127.0.0.1:3000";
const endpoint = `http://127.0.0.1:5187/${project}/us-central1/getMyActivityCounts`;
const disabled = process.env.QA_ACTIVITY_DISABLED === "true";
assert.equal(process.env.GCLOUD_PROJECT, project);
assert.equal(process.env.FIRESTORE_DATABASE_ID, "(default)");
assert.equal(process.env.FIRESTORE_EMULATOR_HOST, "127.0.0.1:8187");
assert.equal(process.env.FIREBASE_AUTH_EMULATOR_HOST, "127.0.0.1:9197");
assert.ok(!process.env.GOOGLE_APPLICATION_CREDENTIALS);

const require = createRequire(new URL("../functions/package.json", import.meta.url));
const { initializeApp, deleteApp } = require("firebase-admin/app");
const { getFirestore, Timestamp } = require("firebase-admin/firestore");
const app = initializeApp({ projectId: project }, "activity-counts-browser-test");
const db = getFirestore(app);
const auth = require("firebase-admin/auth").getAuth(app);
const artifacts = `e2e/artifacts/activity-counts${disabled ? "-disabled" : ""}`;
const eventually = { timeout: 14000 };
const activity = (page, name) => page.locator(`[data-counter="${name}"]`);
const requests = (page) => activity(page, "actionableIncomingRequests");
const conversations = (page) => activity(page, "unreadConversations");
const dock = (page) => page.locator(".peer-bottom-nav");
const notificationBadge = (page) => page.locator(".peer-mobile-notifications .peer-activity-badge");
const count = (locator, number) =>
  expect(locator).toHaveText(new RegExp(`: ${number}$`), eventually);

after(async () => {
  await db.terminate();
  await deleteApp(app);
});

async function makeActor(name) {
  const email = `activity-${randomUUID()}@example.test`;
  const password = randomUUID();
  const { uid } = await auth.createUser({ email, password });
  await db.doc(`profiles/${uid}`).set({
    id: uid,
    first_name: name,
    last_name: "Sinov",
    teach: ["React"],
    learn: ["SQL"],
    spokenLanguages: ["English"],
    bio: "Synthetic activity fixture",
    is_active: true,
    is_demo: false,
    onboarding_status: "completed",
    plan: "free",
    peercoins: 10,
    weekly_lessons_used: 0,
    weekly_points_used: 0,
  });
  return { uid, email, password };
}

async function signIn(page, actor) {
  await page.goto(base + "/login");
  const actual = await page.evaluate(async () => {
    const firebase = await import("/src/lib/firebase.ts");
    const { functions } = await import("/src/lib/functions.ts");
    const { activityCountsEnabled } = await import("/src/lib/activity-counts.ts");
    return {
      enabled: activityCountsEnabled,
      project: firebase.app.options.projectId,
      authPort: firebase.auth.emulatorConfig?.port,
      firestore: firebase.firestoreEmulatorEndpoint,
      functionUrl: functions._url("getMyActivityCounts"),
    };
  });
  assert.deepEqual(actual, {
    enabled: !disabled,
    project,
    authPort: 9197,
    firestore: "127.0.0.1:8187",
    functionUrl: endpoint,
  });
  await page.locator("#email").fill(actor.email);
  await page.locator("#password").fill(actor.password);
  await page.getByRole("button", { name: "Kirish", exact: true }).click();
  await expect(page).toHaveURL(/dashboard/, eventually);
}

async function sdk(page, method, args) {
  return page.evaluate(
    async ({ method, args }) => {
      const chat = await import("/src/lib/chat-requests.ts");
      return chat[method](...args);
    },
    { method, args },
  );
}

function signal(page) {
  return page.evaluate(() => {
    for (let i = 0; i < 8; i++) window.dispatchEvent(new Event("focus"));
  });
}

test("activity counts use one contained emulator stack and owner-scoped browser state", async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    chromiumSandbox: true,
  });
  const financial = [];
  const errors = [];
  const contexts = [];
  const calls = new Map();
  async function newPage(name, viewport = { width: 1440, height: 900 }) {
    const context = await browser.newContext({ viewport, serviceWorkers: "block" });
    contexts.push(context);
    await context.route("**/*", mvpNetworkGuard(financial));
    const page = await context.newPage();
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("request", (request) => {
      if (request.url() === endpoint) calls.set(name, (calls.get(name) ?? 0) + 1);
    });
    return page;
  }
  try {
    const [a, b, c] = await Promise.all([
      makeActor("Sender"),
      makeActor("Recipient"),
      makeActor("Third"),
    ]);
    const A = await newPage("A");
    if (disabled) {
      await signIn(A, a);
      await expect(A.locator("[data-counter]")).toHaveCount(0);
      await expect(A.getByRole("link", { name: "Hamkor topish", exact: true })).toBeVisible();
      assert.equal(calls.get("A") ?? 0, 0);
      const code = await A.evaluate(async (url) => {
        const { auth } = await import("/src/lib/firebase.ts");
        const result = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${await auth.currentUser.getIdToken()}`,
          },
          body: JSON.stringify({ data: {} }),
        });
        return (await result.json()).error?.status;
      }, endpoint);
      assert.equal(code, "FAILED_PRECONDITION");
      await A.goto(base + "/partner?user=" + b.uid);
      await expect(A.getByRole("link", { name: "Chat qilish", exact: true })).toBeVisible();
      assert.deepEqual(financial, []);
      return;
    }

    const B = await newPage("B", { width: 390, height: 844 });
    let releaseFirst;
    const firstResponse = new Promise((resolve) => {
      releaseFirst = resolve;
    });
    await B.route(
      endpoint,
      async (route) => {
        await firstResponse;
        await route.continue().catch(() => {});
      },
      { times: 1 },
    );
    await signIn(B, b);
    await expect(requests(B)).toHaveAttribute("data-counter-state", "loading", eventually);
    await B.context().setOffline(true);
    await expect(requests(B)).toHaveAttribute("data-counter-state", "offline", eventually);
    releaseFirst();
    await B.context().setOffline(false);
    await count(requests(B), 0);
    await count(conversations(B), 0);
    await expect(notificationBadge(B)).toHaveCount(0);
    await signIn(A, a);
    const intro = "So‘rov " + randomUUID().slice(0, 8);
    await A.goto(base + "/partner?user=" + b.uid);
    await A.getByRole("link", { name: "Chat qilish", exact: true }).click();
    await A.getByLabel("Tanishtiruv xabari", { exact: true }).fill(intro);
    await A.getByRole("button", { name: "So‘rov yuborish", exact: true }).click();
    await count(requests(B), 1);
    await expect(notificationBadge(B)).toHaveText("1", eventually);
    await expect(B.getByText(intro, { exact: true })).toBeVisible();
    const newRequest = (await db.collection("chat_requests").where("senderId", "==", a.uid).get())
      .docs[0];
    await B.getByRole("link", { name: "Kelgan so‘rovlarni ko‘rish", exact: true }).click();
    await B.getByRole("button", { name: "Qabul qilish", exact: true }).click();
    await expect(B).toHaveURL(/conversation=dm_/, eventually);
    const { conversationId } = (await newRequest.ref.get()).data();
    await B.goto(base + "/dashboard");
    await count(requests(B), 0);
    await expect(notificationBadge(B)).toHaveText("2", eventually);
    await A.goto(base + "/chats?conversation=" + conversationId);
    for (const text of ["Birinchi xabar", "Ikkinchi xabar"]) {
      await A.locator("#chat-message").fill(text);
      await A.locator("#chat-message").press("Enter");
      await expect(A.getByRole("log").getByText(text, { exact: true })).toBeVisible(eventually);
    }
    await count(conversations(B), 1);
    await expect(notificationBadge(B)).toHaveText("4", eventually);

    const inbox = db.doc(`profiles/${b.uid}/chat_inbox/${conversationId}`);
    const onHome = (await inbox.get()).data();
    await B.reload();
    await count(conversations(B), 1);
    const afterHomeReload = (await inbox.get()).data();
    assert.equal(afterHomeReload.readSequence, onHome.readSequence);
    assert.equal(afterHomeReload.unreadCount, onHome.unreadCount);

    await mkdir(artifacts, { recursive: true });
    await B.screenshot({ path: artifacts + "/dashboard-mobile.png", animations: "disabled" });
    await sdk(A, "blockChatUser", [b.uid, randomUUID()]);
    await signal(B);
    await count(conversations(B), 0);
    await expect(notificationBadge(B)).toHaveText("4", eventually);
    await sdk(A, "unblockChatUser", [b.uid, randomUUID()]);
    await signal(B);
    await count(conversations(B), 1);
    await B.goto(base + "/chats?conversation=" + conversationId);
    await B.bringToFront();
    const composer = B.locator(".chat-composer");
    await expect(composer).toBeVisible();
    await expect(dock(B)).toBeVisible();
    await expect
      .poll(
        () =>
          B.evaluate(() => {
            const composer = document.querySelector(".chat-composer").getBoundingClientRect();
            const dock = document.querySelector(".peer-bottom-nav").getBoundingClientRect();
            const viewport = visualViewport
              ? visualViewport.offsetTop + visualViewport.height
              : innerHeight;
            return {
              composerOverlap: Math.max(0, Math.round(composer.bottom - dock.top - 1)),
              dockOffset: Math.max(0, Math.round(Math.abs(dock.bottom - viewport) - 2)),
            };
          }),
        eventually,
      )
      .toEqual({ composerOverlap: 0, dockOffset: 0 });
    await B.screenshot({ path: artifacts + "/conversation-mobile.png", animations: "disabled" });
    await expect
      .poll(
        async () =>
          (await db.doc(`profiles/${b.uid}/chat_inbox/${conversationId}`).get()).get("unreadCount"),
        eventually,
      )
      .toBe(0);
    await expect(notificationBadge(B)).toHaveText("4", eventually);
    await B.locator(".peer-mobile-notifications").click();
    await B.getByRole("button", { name: "Ko‘rildi deb belgilash", exact: true }).first().click();
    await expect(notificationBadge(B)).toHaveText("3", eventually);

    const cancelled = await sdk(A, "createChatRequest", [
      { recipientUid: c.uid, introduction: "Bekor qilinadi", clientRequestId: randomUUID() },
    ]);
    await sdk(A, "cancelChatRequest", [cancelled.requestId, randomUUID()]);
    const C = await newPage("C");
    await signIn(C, c);
    await count(requests(C), 0);
    const rejected = await sdk(B, "createChatRequest", [
      { recipientUid: c.uid, introduction: "Rad qilinadi", clientRequestId: randomUUID() },
    ]);
    await count(requests(C), 1);
    await sdk(C, "rejectChatRequest", [rejected.requestId, randomUUID()]);
    await count(requests(C), 0);
    await expect(
      C.locator(".peer-sidebar a")
        .filter({ hasText: "Bildirishnomalar" })
        .locator(".peer-activity-badge"),
    ).toHaveText("2", eventually);

    await B.goto(base + "/dashboard");
    await count(conversations(B), 0);
    await B.context().setOffline(true);
    await expect(conversations(B)).toHaveAttribute("data-counter-state", "offline");
    await expect(notificationBadge(B)).toHaveCount(0);
    await B.context().setOffline(false);
    await count(conversations(B), 0);
    await expect(notificationBadge(B)).toHaveText("4", eventually);
    await B.evaluate(() => {
      Object.defineProperty(document, "visibilityState", { configurable: true, value: "hidden" });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await expect(conversations(B)).toHaveAttribute("data-counter-state", "stale");
    await expect(notificationBadge(B)).toHaveCount(0);
    await B.evaluate(() => {
      Reflect.deleteProperty(document, "visibilityState");
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await count(conversations(B), 0);
    await B.route(endpoint, (route) => route.abort(), { times: 3 });
    await signal(B);
    await expect(requests(B)).toHaveAttribute("data-counter-state", "unavailable", eventually);
    await requests(B).getByRole("button", { name: "Qayta urinish" }).click();
    await count(requests(B), 0);

    for (const [lang, total] of [
      ["en", "Requests awaiting a response: 0"],
      ["uz", "Javob kutilayotgan so‘rovlar: 0"],
    ]) {
      await B.locator(".workspace-language select").selectOption(lang);
      await expect(requests(B)).toHaveText(total, eventually);
      for (const theme of ["app-light", "app-dark"]) {
        if ((await B.locator(".peer-app").getAttribute("data-peer-theme")) !== theme) {
          await B.locator(".workspace-theme").click();
        }
        await expect(B.locator(".peer-app")).toHaveAttribute("data-peer-theme", theme);
        for (const width of [320, 390, 768, 1024, 1440]) {
          await B.setViewportSize({ width, height: 900 });
          await expect(width < 1024 ? dock(B) : B.locator(".peer-sidebar")).toBeVisible();
          assert.equal(
            await B.evaluate(() => document.documentElement.scrollWidth > innerWidth),
            false,
          );
        }
      }
    }
    const axe = await new AxeBuilder({ page: B })
      .include(".exchange-activity")
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    assert.deepEqual(
      axe.violations.map(({ id }) => id),
      [],
    );
    await B.screenshot({ path: artifacts + "/dashboard-desktop.png", animations: "disabled" });
    await B.locator(".workspace-language select").selectOption("uz");

    const twin = await B.context().newPage();
    await twin.goto(base + "/dashboard");
    await count(requests(twin), 0);
    await twin.close();
    const beforeCalls = calls.get("B") ?? 0;
    await signal(B);
    await expect.poll(() => calls.get("B") ?? 0, eventually).toBe(beforeCalls + 1);
    await count(requests(B), 0);
    console.log(
      "ACTIVITY_BROWSER",
      JSON.stringify({ focusBurstCalls: (calls.get("B") ?? 0) - beforeCalls, multiTab: true }),
    );

    let arrived, release;
    const held = new Promise((resolve) => {
      arrived = resolve;
    });
    const resume = new Promise((resolve) => {
      release = resolve;
    });
    await B.route(
      endpoint,
      async (route) => {
        const response = await route.fetch();
        arrived();
        await resume;
        await route.fulfill({ response }).catch(() => {});
      },
      { times: 1 },
    );
    await signal(B);
    await Promise.race([
      held,
      new Promise((_, reject) => setTimeout(() => reject(Error("No in-flight snapshot")), 8000)),
    ]);
    await B.getByRole("button", { name: "Chiqish", exact: true }).click();
    await expect(B).toHaveURL(/login/, eventually);
    await expect(B.locator("[data-counter]")).toHaveCount(0);
    await signIn(B, a);
    release();
    await count(requests(B), 0);
    await expect(
      B.locator(".peer-sidebar a")
        .filter({ hasText: "Bildirishnomalar" })
        .locator(".peer-activity-badge"),
    ).toHaveText("1", eventually);
    const older = await sdk(C, "createChatRequest", [
      {
        recipientUid: a.uid,
        introduction: "Older actionable item",
        clientRequestId: randomUUID(),
      },
    ]);
    const recent = db.batch();
    const newer = Timestamp.fromMillis(Date.now() + 60_000);
    const batchPrefix = randomUUID().replaceAll("-", "").padEnd(56, "0");
    for (let i = 0; i < 51; i++) {
      recent.set(db.doc(`chat_requests/req_${batchPrefix}${i.toString(16).padStart(8, "0")}`), {
        recipientId: a.uid,
        senderId: c.uid,
        status: "cancelled",
        createdAt: newer,
      });
    }
    await recent.commit();
    assert.equal((await db.doc(`chat_requests/${older.requestId}`).get()).get("status"), "pending");
    await B.reload();
    await count(requests(B), 1);
    await expect(
      B.getByText("Bu ro‘yxatda javob kutilayotgan so‘rovlar yo‘q.", { exact: true }),
    ).toBeVisible();
    await expect(
      B.getByRole("link", { name: "Kelgan so‘rovlarni ko‘rish", exact: true }),
    ).toBeVisible();
    assert.deepEqual(financial, []);
    assert.deepEqual(errors, []);
    assert.equal((await db.doc(`profiles/${b.uid}`).get()).get("peercoins"), 10);
  } finally {
    for (const context of contexts) await context.close();
    await browser.close();
  }
});
