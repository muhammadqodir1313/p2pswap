import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium, expect } from "@playwright/test";

const project = "demo-peerswap-chat-ui",
  base = "http://127.0.0.1:3000";
if (
  process.env.GCLOUD_PROJECT !== project ||
  process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8187" ||
  process.env.FIREBASE_AUTH_EMULATOR_HOST !== "127.0.0.1:9197"
)
  throw Error("Disposable chat emulators required.");
const require = createRequire(new URL("../functions/package.json", import.meta.url));
const { initializeApp, deleteApp } = require("firebase-admin/app");
const app = initializeApp({ projectId: project }),
  db = require("firebase-admin/firestore").getFirestore(app);
const admin = require("firebase-admin/auth").getAuth(app),
  tag = randomUUID().slice(0, 8);
const artifactDir = "e2e/artifacts/phase3f";
async function actor(name) {
  const email = name + tag + "@example.test",
    password = randomUUID(),
    u = await admin.createUser({ email, password });
  await db.doc("profiles/" + u.uid).set({
    id: u.uid,
    first_name: name,
    last_name: tag,
    bio: "Birgalikda bilim almashamiz.",
    teach: ["Ingliz tili"],
    learn: ["Dasturlash"],
    is_active: true,
    is_demo: false,
    plan: "free",
    peercoins: 7,
    weekly_lessons_used: 0,
    weekly_points_used: 0,
    onboarding_status: "completed",
    created_at: new Date().toISOString(),
  });
  return { uid: u.uid, email, password, name };
}
async function seedOldConversation(a, b, count) {
  const { chatPairKey } = require("./lib/chat-keys.js");
  const members = [a, b].sort(),
    key = chatPairKey(a, b);
  const conversationId = "dm_" + key,
    requestId = "req_" + key;
  const ref = db.doc("private_conversations/" + conversationId);
  const at = new Date(),
    batch = db.batch();
  batch.create(ref, {
    participantIds: members,
    pairKey: key,
    consent: "accepted",
    originRequestId: requestId,
    lastSequence: count,
    createdAt: at,
    lastMessageAt: at,
  });
  batch.create(db.doc("chat_pairs/" + key), {
    participantIds: members,
    conversationId,
    generation: 1,
    pendingRequestId: null,
    blockedBy: [],
  });
  batch.create(db.doc("chat_requests/" + requestId), {
    senderId: a,
    recipientId: b,
    pairKey: key,
    generation: 1,
    status: "accepted",
    conversationId,
    introduction: "Salom",
    createdAt: at,
  });
  for (const uid of members)
    batch.create(db.doc(`profiles/${uid}/chat_inbox/${conversationId}`), {
      conversationId,
      peerUid: uid === a ? b : a,
      originRequestId: requestId,
      lastMessageAt: at,
    });
  for (let seq = 1; seq <= count; seq++)
    batch.create(ref.collection("messages").doc(seq === 1 ? "intro_" + requestId : "seed_" + seq), {
      senderId: seq % 2 ? a : b,
      sequence: seq,
      text: "Salom",
      createdAt: at,
      ...(seq === 1 ? { originRequestId: requestId, submittedAt: at } : {}),
    });
  await batch.commit();
  return { conversationId, ref };
}
async function login(page, user) {
  await page.goto(base + "/login");
  await page.locator("#email").fill(user.email);
  assert.equal(
    await page.evaluate(async () => (await import("/src/lib/firebase.ts")).app.options.projectId),
    project,
  );
  await page.locator("#password").fill(user.password);
  await page.getByRole("button", { name: "Kirish", exact: true }).click();
  await expect(page).toHaveURL(/dashboard$/, { timeout: 25000 });
}
test(
  "real consent, chat, visibility, retry, notifications and responsive navigation",
  { timeout: 240000 },
  async () => {
    const browser = await chromium.launch();
    const errors = [];
    try {
      const [a, b, c] = await Promise.all(["Dilnoza", "Jasur", "Anvar"].map(actor));
      async function pageFor(user, width) {
        const ctx = await browser.newContext({
          viewport: { width, height: width < 500 ? 844 : 900 },
          locale: "uz-UZ",
          reducedMotion: "reduce",
          serviceWorkers: "block",
        });
        await ctx.route("**/*", (route) => {
          const u = new URL(route.request().url());
          return u.hostname === "127.0.0.1" && ["3000", "8187", "9197", "5187"].includes(u.port)
            ? route.continue()
            : route.abort();
        });
        await ctx.routeWebSocket("**/*", (socket) => {
          if (new URL(socket.url()).origin === "ws://127.0.0.1:3000") socket.connectToServer();
          else socket.close();
        });
        const p = await ctx.newPage();
        p.on("pageerror", (e) => errors.push(e.message));
        p.setDefaultTimeout(12000);
        await login(p, user);
        return p;
      }
      const A = await pageFor(a, 1440),
        B = await pageFor(b, 390);
      const button = (p, name) => p.getByRole("button", { name, exact: true });
      await B.goto(base + "/chats");
      await expect(B.getByText("Hozircha suhbatlar yo‘q")).toBeVisible();
      const request = async (peer, text) => {
        await A.goto(base + "/matches");
        const card = A.locator("article").filter({
          has: A.getByRole("heading", { name: peer.name + " " + tag }),
        });
        await card.getByRole("link", { name: "Chat boshlash" }).click();
        await button(A, "So‘rov yuborish").click();
        await expect(A.getByRole("dialog").getByRole("alert")).toContainText("bo‘sh");
        for (let i = 0; i < 5; i++) {
          await A.keyboard.press("Tab");
          assert.ok(await A.evaluate(() => !!document.activeElement?.closest('[role="dialog"]')));
        }
        await A.getByLabel("Tanishtiruv xabari").fill(text);
        await button(A, "So‘rov yuborish").click();
        await expect(A.getByRole("dialog")).toHaveCount(0);
      };
      await request(c, "Bekor qilinadigan so‘rov");
      await button(A, "Bekor qilish").click();
      await expect(A.getByText("Bekor qilindi", { exact: false }).first()).toBeVisible();
      const intro = "Salom 👋 Ingliz tilini birga mashq qilamizmi?";
      await request(b, intro);
      await B.goto(base + "/chats?tab=requests");
      await expect(B.getByText(intro)).toBeVisible();
      await button(B, "Shikoyat").click();
      await button(B, "Shikoyat yuborish").click();
      await expect(B.getByText("Shikoyat qabul qilindi.")).toBeVisible();
      await B.keyboard.press("Escape");
      await button(B, "Qabul qilish").click();
      await expect(B.locator(".chat-bubble")).toHaveCount(1);
      const id = new URL(B.url()).searchParams.get("conversation");
      assert.ok(id);
      const ref = db.doc("private_conversations/" + id),
        inbox = db.doc(`profiles/${b.uid}/chat_inbox/${id}`);
      await B.bringToFront();
      await B.locator("#chat-message").focus();
      await expect.poll(async () => (await inbox.get()).get("unreadCount")).toBe(0);
      await B.getByRole("button", { name: "Chatlar ro‘yxatiga qaytish" }).click();
      await A.goto(base + "/matches");
      await A.locator("article")
        .filter({ has: A.getByRole("heading", { name: b.name + " " + tag }) })
        .getByRole("link", { name: "Chatga o‘tish" })
        .click();
      const text = "Seshanba kuni uchrashamizmi? 👩‍💻";
      await A.locator("#chat-message").fill(text);
      let firstKey;
      const sends = [];
      await A.route("**/sendPrivateMessage", async (r) => {
        if (r.request().method() !== "POST") return r.continue();
        const key = r.request().postDataJSON().data.clientRequestId;
        sends.push(key);
        if (!firstKey) {
          firstKey = key;
          return r.abort("failed");
        }
        return r.continue();
      });
      await A.locator("#chat-message").press("Enter");
      await expect(A.getByRole("alert").last()).toContainText("tasdiqlanmadi");
      await A.locator("#chat-message").press("Enter");
      await expect(A.locator(".chat-bubble").filter({ hasText: text })).toHaveText(/Yuborildi/);
      assert.equal(sends[0], sends[1]);
      await expect.poll(async () => (await inbox.get()).get("unreadCount")).toBe(1);
      await expect(B.getByLabel("1 ta o‘qilmagan xabar")).toBeVisible();
      await button(B, "Bildirishnomalar").click();
      await button(B, "Ko‘rildi deb belgilash").first().click();
      assert.equal((await inbox.get()).get("unreadCount"), 1);
      // Simulate document visibility through the browser event surface. Fetches and rendered-but-hidden bubbles must not acknowledge.
      await B.evaluate(() => {
        Object.defineProperty(document, "visibilityState", {
          configurable: true,
          get: () => "hidden",
        });
        document.dispatchEvent(new Event("visibilitychange"));
      });
      await button(B, "Suhbatni ochish").first().click();
      await expect(B.locator(".chat-bubble").filter({ hasText: text })).toBeAttached();
      await B.waitForTimeout(650);
      assert.equal((await inbox.get()).get("unreadCount"), 1);
      await B.getByLabel("Suhbat bo‘yicha amallar").click();
      await B.evaluate(() => {
        delete document.visibilityState;
        document.dispatchEvent(new Event("visibilitychange"));
      });
      await B.bringToFront();
      await B.waitForTimeout(550);
      assert.equal((await inbox.get()).get("unreadCount"), 1);
      await B.getByLabel("Suhbat bo‘yicha amallar").press("Escape");
      await B.locator("#chat-message").focus();
      await expect.poll(async () => (await inbox.get()).get("unreadCount")).toBe(0);
      await expect(A.locator(".chat-bubble").filter({ hasText: text })).toContainText("O‘qildi");
      await A.goto(base + "/dashboard");
      await B.locator("#chat-message").fill("Albatta, soat nechada?");
      await B.locator("#chat-message").press("Shift+Enter");
      await B.locator("#chat-message").pressSequentially("Toshkent vaqti bilan.");
      await B.locator("#chat-message").press("Enter");
      const senderInbox = db.doc(`profiles/${a.uid}/chat_inbox/${id}`);
      await expect.poll(async () => (await senderInbox.get()).get("unreadCount")).toBe(1);
      await A.goBack();
      await expect(
        A.locator(".chat-bubble").filter({ hasText: "Toshkent vaqti bilan." }),
      ).toBeVisible();
      await mkdir(artifactDir, { recursive: true });
      await A.screenshot({ path: artifactDir + "/desktop.png" });
      await B.screenshot({ path: artifactDir + "/mobile.png" });
      for (const width of [320, 360, 390, 768, 1024, 1440]) {
        await B.setViewportSize({ width, height: 844 });
        assert.ok(await B.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      }
      await B.evaluate(() => {
        document.documentElement.style.zoom = "2";
      });
      assert.ok(await B.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await expect(B.locator("#chat-message")).toBeVisible();
      await B.evaluate(() => {
        document.documentElement.style.zoom = "";
      });
      await B.addScriptTag({ path: createRequire(import.meta.url).resolve("axe-core/axe.min.js") });
      const audit = await B.evaluate(async () => {
        const result = await window.axe.run(document, {
          runOnly: ["wcag2a", "wcag2aa", "wcag21aa"],
        });
        return result.violations.map(({ id, impact, nodes }) => ({
          id,
          impact,
          targets: nodes.map((n) => n.target),
        }));
      });
      await writeFile(artifactDir + "/accessibility.json", JSON.stringify(audit, null, 2));
      await B.getByLabel("Suhbat bo‘yicha amallar").click();
      await button(B, "Bloklash").click();
      await expect(B.locator("#chat-message")).toBeDisabled();
      await expect(B.getByText("Hamkor bloklangan.", { exact: true })).toBeVisible();
      await A.locator("#chat-message").fill("Cheklangan xabar");
      await A.locator("#chat-message").press("Enter");
      await expect(A.getByRole("alert").filter({ hasText: /./ }).first()).toBeVisible();
      assert.equal((await ref.collection("messages").get()).size, 3);
      await expect(B.locator(".chat-bubble").filter({ hasText: text })).toBeVisible();
      await button(B, "Blokdan chiqarish").click();
      await expect(B.locator("#chat-message")).toBeEnabled();
      await button(B, "Hamkor profilini ko‘rish").click();
      await expect(B.getByRole("dialog")).toContainText(a.name);
      await B.keyboard.press("Escape");
      await expect(B.getByRole("dialog")).toHaveCount(0);
      assert.equal((await ref.collection("messages").get()).size, 3);
      await button(B, "Chiqish").click();
      await login(B, c);
      await B.goto(base + "/chats?conversation=" + id);
      await expect(B.getByRole("alert")).toContainText("Suhbatni ochib bo‘lmadi");
      await expect(B.getByText(text)).toHaveCount(0);
      await request(c, "Boshqa so‘rov");
      await B.goto(base + "/chats?tab=requests");
      await button(B, "Rad etish").click();
      await expect(B.locator("article").filter({ hasText: "Boshqa so‘rov" })).toContainText(
        "Rad etildi",
      );
      const history = await seedOldConversation(b.uid, c.uid, 60);
      await B.goto(base + "/chats?conversation=" + history.conversationId);
      await expect(B.locator(".chat-bubble")).toHaveCount(50, { timeout: 20000 });
      const oldInbox = db.doc(`profiles/${c.uid}/chat_inbox/${history.conversationId}`);
      await B.locator("#chat-message").focus();
      await B.waitForTimeout(600);
      assert.equal((await oldInbox.get()).get("readOrdinal"), 0);
      // Append through a second real participant while the recipient prepends the previous page.
      await button(A, "Chiqish").click();
      await login(A, b);
      await A.goto(base + "/chats?conversation=" + history.conversationId);
      await A.locator("#chat-message").fill("Yangi sahifa 👩‍💻");
      await Promise.all([
        A.locator("#chat-message").press("Enter"),
        button(B, "Oldingi xabarlarni yuklash").click(),
      ]);
      await expect(B.locator(".chat-bubble")).toHaveCount(61);
      await B.waitForTimeout(600);
      assert.equal((await oldInbox.get()).get("readOrdinal"), 0);
      assert.equal(
        new Set(
          await B.locator(".chat-bubble").evaluateAll((els) =>
            els.map((el) => el.dataset.messageId),
          ),
        ).size,
        61,
      );
      await B.locator(".chat-log").evaluate((el) => (el.scrollTop = 0));
      await B.bringToFront();
      await B.locator(".chat-log").focus();
      await expect.poll(async () => (await oldInbox.get()).get("readOrdinal")).toBeGreaterThan(0);
      assert.ok((await oldInbox.get()).get("unreadCount") > 0);
      await B.context().setOffline(true);
      await expect(B.locator("#chat-message")).toBeDisabled();
      await B.context().setOffline(false);
      await expect(B.locator("#chat-message")).toBeEnabled();
      // Delay only the response to a real, committed read while another device advances.
      const sender = await pageFor(a, 768),
        device = await pageFor(b, 768);
      await sender.goto(base + "/chats?conversation=" + id);
      await A.goto(base + "/chats?conversation=" + id);
      let release,
        held = false;
      const hold = new Promise((resolve) => {
        release = resolve;
      });
      await A.route("**/markConversationRead", async (route) => {
        if (
          route.request().method() !== "POST" ||
          route.request().postDataJSON().data.upToSequence !== 4
        )
          return route.continue();
        const response = await route.fetch();
        held = true;
        await hold;
        await route.fulfill({ response });
      });
      try {
        await sender.locator("#chat-message").fill("Birinchi chegarani tasdiqlash");
        await sender.locator("#chat-message").press("Enter");
        await A.bringToFront();
        await A.locator("#chat-message").focus();
        await expect.poll(() => held, { timeout: 15000 }).toBe(true);
        await sender.locator("#chat-message").fill("Keyingi chegara");
        await sender.locator("#chat-message").press("Enter");
        await device.goto(base + "/chats?conversation=" + id);
        await device.bringToFront();
        await device.locator("#chat-message").focus();
        await expect.poll(async () => (await inbox.get()).get("readSequence")).toBe(5);
      } finally {
        release();
      }
      await expect(
        sender.locator(".chat-bubble").filter({ hasText: "Keyingi chegara" }),
      ).toContainText("O‘qildi");
      await A.locator(".chat-row").filter({ hasText: c.name }).click();
      await A.locator(".chat-row").filter({ hasText: a.name }).click();
      await expect(A.locator(".chat-bubble").filter({ hasText: "Keyingi chegara" })).toBeVisible();
      await expect(A.locator(".chat-bubble").filter({ hasText: "Yangi sahifa" })).toHaveCount(0);
      assert.equal((await inbox.get()).get("readSequence"), 5);
      await A.goto(base + "/dashboard");
      await device.setViewportSize({ width: 390, height: 720 });
      await device.bringToFront();
      await button(device, "Hamkor profilini ko‘rish").click();
      const longText = Array.from({ length: 75 }, (_, i) => "Mashg‘ulot " + i + " 👩‍💻").join("\n");
      await sender.locator("#chat-message").fill(longText);
      await sender.locator("#chat-message").press("Enter");
      await expect.poll(async () => (await inbox.get()).get("unreadCount")).toBe(1);
      await device.waitForTimeout(500);
      assert.equal((await inbox.get()).get("readSequence"), 5);
      await device.keyboard.press("Escape");
      const tall = device.locator(".chat-bubble").last();
      await expect(tall).toContainText("Mashg‘ulot 74");
      const log = device.locator(".chat-log");
      await log.focus();
      const viewportHeight = await log.evaluate((el) => el.clientHeight);
      assert.ok((await tall.boundingBox()).height > viewportHeight * 2);
      await tall.evaluate((el) => el.scrollIntoView({ block: "end" }));
      await device.waitForTimeout(480);
      await tall.evaluate((el) => el.scrollIntoView({ block: "start" }));
      await device.waitForTimeout(480);
      assert.equal((await inbox.get()).get("readSequence"), 5);
      const steps = Math.ceil((await tall.boundingBox()).height / (viewportHeight / 3)) + 2;
      for (let i = 0; i < steps; i++) {
        await log.evaluate((el, step) => {
          el.scrollTop += step;
        }, viewportHeight / 3);
        await device.waitForTimeout(360);
      }
      await expect.poll(async () => (await inbox.get()).get("readSequence")).toBe(6);
      // A completed first initialization batch may arrive after its account has signed out.
      const d = await actor("Mohiraxon");
      await db.doc("profiles/" + d.uid).update({ last_name: "Abdurahmonova".repeat(8) });
      const partial = await seedOldConversation(a.uid, d.uid, 65);
      let finishInit;
      const waitForSwitch = new Promise((resolve) => {
        finishInit = resolve;
      });
      let initHeld = false,
        initDelivered = false;
      await sender.route("**/initializeConversationReads", async (route) => {
        if (route.request().method() !== "POST") return route.continue();
        const result = await route.fetch();
        initHeld = true;
        await waitForSwitch;
        await route.fulfill({ response: result });
        initDelivered = true;
      });
      try {
        await sender.goto(base + "/chats?conversation=" + partial.conversationId);
        await expect.poll(() => initHeld).toBe(true);
        await sender.setViewportSize({ width: 320, height: 720 });
        await expect(sender.locator(".chat-thread-header")).toContainText("Abdurahmonova");
        assert.ok(await sender.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        await sender.setViewportSize({ width: 1440, height: 900 });
        await sender.evaluate(async () => {
          const { createSessionChannel } = await import("/src/lib/session-room.ts");
          window.qaRoomClosed = 0;
          window.qaRoomHeapBefore = performance.memory?.usedJSHeapSize ?? null;
          const Channel = window.BroadcastChannel;
          window.BroadcastChannel = class extends Channel {
            constructor(name) {
              super(name);
              window.qaRoomPort = this;
            }
          };
          try {
            createSessionChannel("qa-lifecycle", {
              onUnavailable: () => {
                window.qaRoomClosed++;
              },
            });
            if (typeof window.qaRoomPort.onmessage !== "function")
              throw Error("Room listener missing");
          } finally {
            window.BroadcastChannel = Channel;
          }
        });
        await button(sender, "Chiqish").click();
        // The protected route finishes logout by redirecting to the login form.
        // A transient landing URL can be visible before that redirect settles.
        await expect.poll(() => sender.evaluate(() => window.qaRoomClosed)).toBe(1);
        const cleanup = await sender.evaluate(() => ({
          activeHandlers: Number(typeof window.qaRoomPort.onmessage === "function"),
          heapBefore: window.qaRoomHeapBefore,
          heapAfter: performance.memory?.usedJSHeapSize ?? null,
        }));
        assert.equal(cleanup.activeHandlers, 0);
        console.log("3F room teardown measurements", JSON.stringify(cleanup));
        await sender.locator("#email").fill(b.email);
        await sender.locator("#password").fill(b.password);
        await button(sender, "Kirish").click();
        await expect(sender).toHaveURL(/dashboard$/);
      } finally {
        finishInit();
      }
      await expect.poll(() => initDelivered).toBe(true);
      await sender.goto(base + "/chats?conversation=" + partial.conversationId);
      await expect(sender.getByRole("alert")).toContainText("Suhbatni ochib bo‘lmadi");
      await expect(sender.locator(".chat-bubble")).toHaveCount(0);
      assert.equal((await partial.ref.get()).get("readState.through"), 32);
      const legacy = db.collection("swap_sessions").doc("qa_" + tag);
      await legacy.set({
        requester_id: b.uid,
        partner_id: c.uid,
        status: "accepted",
        requester_teaches: "Fizika",
        partner_teaches: "Kimyo",
        created_at: new Date().toISOString(),
      });
      const outsider = await pageFor(d, 390);
      const signal = (page, operation, extra = {}) =>
        page.evaluate(
          async (payload) => {
            const { auth } = await import("/src/lib/firebase.ts");
            const token = await auth.currentUser.getIdToken();
            const res = await fetch(
              "http://127.0.0.1:5187/demo-peerswap-chat-ui/us-central1/exchangeSessionSignal",
              {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
                body: JSON.stringify({ data: payload }),
              },
            );
            return { status: res.status, body: await res.json() };
          },
          { group: "swap_sessions", sessionId: legacy.id, operation, ...extra },
        );
      assert.equal((await signal(outsider, "join")).status, 403);
      assert.equal((await signal(A, "join", { protocolVersion: 0 })).status, 400);
      const joined = await signal(A, "join", { protocolVersion: 1 });
      assert.equal(joined.status, 200);
      const ticket = { generation: joined.body.result.generation };
      const offer = await A.evaluate(async () => {
        const pc = new RTCPeerConnection({ iceServers: [] });
        try {
          pc.addTransceiver("audio", { direction: "recvonly" });
          return (await pc.createOffer()).sdp;
        } finally {
          pc.close();
        }
      });
      assert.equal((await signal(A, "publish", { ...ticket, sdp: offer })).status, 200);
      assert.equal((await signal(B, "read", ticket)).body.result.sdp, offer);
      const answer = await B.evaluate(async (sdp) => {
        const pc = new RTCPeerConnection({ iceServers: [] });
        try {
          await pc.setRemoteDescription({ type: "offer", sdp });
          return (await pc.createAnswer()).sdp;
        } finally {
          pc.close();
        }
      }, offer);
      assert.equal((await signal(B, "publish", { ...ticket, sdp: answer })).status, 200);
      assert.equal((await signal(A, "read", ticket)).body.result.sdp, answer);
      assert.equal((await signal(outsider, "read", ticket)).status, 403);
      await A.goto(base + "/sessions");
      await A.evaluate(() => {
        // Exercise the actual video error surface without capturing media or contacting STUN.
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 2;
        const stream = canvas.captureStream(0);
        window.qaTrack = stream.getVideoTracks()[0];
        navigator.mediaDevices.getUserMedia = async () => stream;
        const Peer = window.RTCPeerConnection;
        window.RTCPeerConnection = class extends Peer {
          constructor() {
            super({ iceServers: [] });
            window.qaPeer = this;
          }
        };
        const Channel = window.BroadcastChannel;
        window.BroadcastChannel = class extends Channel {
          constructor(name) {
            if (name.startsWith("supabase_channel_session-room:"))
              throw new Error("Room unavailable");
            super(name);
          }
        };
      });
      await button(A, "Video darsga kirish").click();
      await expect(A.getByRole("alert").filter({ hasText: "Videoaloqa uzildi" })).toBeVisible();
      await expect
        .poll(() => A.evaluate(() => [window.qaTrack.readyState, window.qaPeer.connectionState]))
        .toEqual(["ended", "closed"]);
      const simulation = await A.evaluate(async () =>
        (await import("/test/fixtures/realtime-cutover.mjs")).rehearseCutover(),
      );
      assert.equal(simulation.simulated, true);
      assert.equal(simulation.legacySubscriptions, 0);
      await legacy.update({ status: "completed" });
      assert.equal((await signal(B, "read", ticket)).status, 403);
      const note = legacy.collection("messages").doc("old");
      await note.set({ text: "Avvalgi dars", senderId: b.uid, createdAt: new Date() });
      const legacyHistory = await B.evaluate(async (sessionId) => {
        const api = await import("/src/lib/session-room.ts");
        const messages = await new Promise((resolve, reject) => {
          const off = api.subscribeSessionMessages(
            sessionId,
            (rows) => {
              off();
              resolve(rows.map((row) => row.text));
            },
            reject,
          );
        });
        let denied = false;
        try {
          await api.sendSessionChatMessage(sessionId, {
            sessionId,
            senderId: "",
            senderName: "QA",
            text: "Salom",
          });
        } catch (e) {
          denied = e.code === "permission-denied";
        }
        return { messages, denied };
      }, legacy.id);
      assert.deepEqual(legacyHistory, { messages: ["Avvalgi dars"], denied: true });
      for (const u of [a, b, c, d]) {
        const p = await db.doc("profiles/" + u.uid).get();
        assert.equal(p.get("peercoins"), 7);
        assert.equal(p.get("weekly_lessons_used"), 0);
      }
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
      await db.terminate();
      await deleteApp(app);
    }
  },
);
