import { test, expect, type BrowserContext, type Page } from "@playwright/test";
import {
  isolatedContext,
  register,
  login,
  review,
  profile,
  patchFromBrowser,
  store,
  adminAuth,
  blockedHosts,
  browserErrors,
} from "./fixtures";

test.describe.serial("two-user emulator skill exchange and release preflight", () => {
  let aliceContext: BrowserContext;
  let bobContext: BrowserContext;
  let adminContext: BrowserContext;
  let alice: Page;
  let bob: Page;
  let admin: Page;
  let aliceId: string;
  let bobId: string;
  let sessionId: string;
  let slotId: string;
  let slotSkill: string;
  let disputeId: string;
  let disputeSkill: string;

  test.beforeAll(async ({ browser }) => {
    // Only the fixed, loopback-emulator fixtures owned by this suite are reset.
    for (const email of ["alice@peerswap.test", "bob@peerswap.test", "admin@peerswap.test"]) {
      const old = await adminAuth.getUserByEmail(email).catch((error: { code?: string }) => {
        if (error.code !== "auth/user-not-found") throw error;
        return null;
      });
      if (old) {
        await store.collection("profiles").doc(old.uid).delete();
        await adminAuth.deleteUser(old.uid);
      }
    }
    aliceContext = await isolatedContext(browser);
    bobContext = await isolatedContext(browser);
    adminContext = await isolatedContext(browser);
    alice = await aliceContext.newPage();
    bob = await bobContext.newPage();
    admin = await adminContext.newPage();
  });
  test.afterAll(async () => {
    await Promise.all([aliceContext?.close(), bobContext?.close(), adminContext?.close()]);
    await store.terminate();
  });

  test("registration, login and profile/skill editing persist through Firestore rules", async () => {
    aliceId = await register(alice, "Alice", "alice@peerswap.test");
    bobId = await register(bob, "Bob", "bob@peerswap.test");
    slotSkill = `Calendar E2E React ${aliceId}`;
    disputeSkill = `Dispute E2E ${aliceId}`;
    expect(aliceId).not.toBe(bobId);
    expect((await profile(aliceId)).peercoins).toBe(10);
    expect((await profile(bobId)).plan).toBe("free");
    for (const [page, name, uid, teach, learn] of [
      [alice, "Alice", aliceId, "React E2E", "Python E2E"],
      [bob, "Bob", bobId, "Python E2E", "React E2E"],
    ] as const) {
      await page.goto("/profile");
      await page.locator("#first").fill(name);
      await page.locator("#bio").fill(`${name} local emulator profile`);
      await page.getByRole("button", { name: "O‘zgarishlarni saqlash", exact: true }).click();
      await expect
        .poll(async () => (await profile(uid)).bio)
        .toBe(`${name} local emulator profile`);
      const skillInputs = page.getByPlaceholder(/Masalan:/);
      await skillInputs.filter({ visible: true }).first().fill(teach);
      await skillInputs.filter({ visible: true }).first().press("Enter");
      const learning = page.getByPlaceholder("Masalan: Docker, Prompt Engineering…");
      await learning.fill(learn);
      await learning.press("Enter");
      await expect.poll(async () => (await profile(uid)).teach).toContain(teach);
      await expect.poll(async () => (await profile(uid)).learn).toContain(learn);
    }
    await alice.getByRole("button", { name: "Chiqish", exact: true }).click();
    await expect(alice).toHaveURL(/\/(?:login)?$/);
    await login(alice, "alice@peerswap.test");
    await alice.goto("/profile");
    await expect(alice.locator("#bio")).toHaveValue("Alice local emulator profile");
  });

  test("matching, authenticated callable request and partner-only acceptance", async () => {
    await alice.goto("/matches");
    const match = alice
      .locator("article")
      .filter({ has: alice.getByRole("heading", { name: "Bob E2E", exact: true }) });
    await expect(match).toBeVisible();
    await match.getByRole("button", { name: /Almashinuv so‘rov/ }).click();
    const ownRequests = () =>
      store.collection("swap_sessions").where("requester_id", "==", aliceId).get();
    await expect.poll(async () => (await ownRequests()).size).toBe(1);
    const session = (await ownRequests()).docs[0];
    sessionId = session.id;
    expect(session.data().requester_id).toBe(aliceId);
    expect(session.data().partner_id).toBe(bobId);
    expect((await profile(aliceId)).weekly_lessons_used).toBe(1);
    // A requester cannot supply the partner's consent, even through a direct SDK/REST request.
    expect(await patchFromBrowser(alice, `swap_sessions/${sessionId}`, "status", "accepted")).toBe(
      403,
    );
    await bob.goto("/sessions");
    await bob.getByRole("tab", { name: /Kutilmoqda/ }).click();
    await bob.getByRole("button", { name: "So‘rovni qabul qilish", exact: true }).click();
    await expect.poll(async () => (await session.ref.get()).data().status).toBe("accepted");
  });

  test("realtime chat and two-party attendance transfer exactly one PeerPoint", async () => {
    for (const page of [alice, bob]) {
      await page.goto("/sessions");
      await page.getByRole("button", { name: "Suhbat", exact: true }).first().click();
    }
    const message = "Alice → Bob: local realtime skill exchange";
    const input = alice.getByPlaceholder("Xabar yozing (masalan, qulay vaqtingizni ayting)…");
    await input.fill(message);
    await input.press("Enter");
    await expect(bob.getByText(message, { exact: true })).toBeVisible();
    const reply = "Bob → Alice: received through Firestore";
    const bobInput = bob.getByPlaceholder("Xabar yozing (masalan, qulay vaqtingizni ayting)…");
    await bobInput.fill(reply);
    await bobInput.press("Enter");
    await expect(alice.getByText(reply, { exact: true })).toBeVisible();
    for (const page of [alice, bob]) await page.goto("/sessions");
    await review(alice);
    expect((await profile(aliceId)).peercoins).toBe(10);
    await review(bob);
    await expect.poll(async () => (await profile(aliceId)).peercoins).toBe(9);
    expect((await profile(bobId)).peercoins).toBe(11);
    const settled = (await store.collection("swap_sessions").doc(sessionId).get()).data();
    expect(settled.is_settled).toBe(true);
    expect(settled.points_transferred).toBe(1);
    expect(
      (await store.collection("point_transactions").where("session_id", "==", sessionId).get())
        .size,
    ).toBe(1);
  });

  test("calendar UI booking and server attendance settle without direct-write bypass", async () => {
    await alice.goto("/calendar");
    await alice.getByRole("button", { name: "Slot qo‘shish", exact: true }).click();
    const draft = alice.getByRole("dialog").filter({ hasText: "Yangi slot" });
    await draft.locator("#skill").fill(slotSkill);
    await draft.locator("#start").fill("18:00");
    await draft.getByRole("button", { name: "Slot yaratish", exact: true }).click();
    await expect(draft).not.toBeVisible();
    const slots = await store.collection("calendar_slots").where("skill", "==", slotSkill).get();
    slotId = slots.docs[0].id;
    await bob.goto("/calendar");
    await bob.getByRole("button").filter({ hasText: slotSkill }).click();
    await bob.getByRole("button", { name: "Slotga qo‘shilish", exact: true }).click();
    await expect.poll(async () => (await slots.docs[0].ref.get()).data().partner_id).toBe(bobId);
    expect(await patchFromBrowser(alice, `calendar_slots/${slotId}`, "status", "completed")).toBe(
      403,
    );
    expect(await patchFromBrowser(bob, `calendar_slots/${slotId}`, "owner_done", true)).toBe(403);
    for (const page of [alice, bob]) {
      await page.goto("/calendar");
      await page.getByRole("button").filter({ hasText: slotSkill }).click();
      await review(page);
    }
    await expect.poll(async () => (await slots.docs[0].ref.get()).data().status).toBe("completed");
    expect((await profile(aliceId)).peercoins).toBe(10);
    expect((await profile(bobId)).peercoins).toBe(10);
    expect(
      (await store.collection("point_transactions").where("session_id", "==", slotId).get()).size,
    ).toBe(1);
  });

  test("upgrade request leaves the paid plan inactive; ordinary users cannot administer", async () => {
    await alice.goto("/subscription");
    await alice.getByRole("button", { name: "Premium tarifini tanlash", exact: true }).click();
    await alice
      .getByRole("button", { name: "Qiziqish bildirish / So‘rov qoldirish", exact: true })
      .click();
    await expect(alice.getByRole("heading", { name: "So‘rovingiz qabul qilindi" })).toBeVisible();
    expect((await profile(aliceId)).plan).toBe("free");
    expect(
      (await store.collection("subscription_requests").where("user_id", "==", aliceId).get()).size,
    ).toBe(1);
    const denial = await alice.evaluate(async () => {
      const modulePath = "/src/lib/functions.ts";
      const { callAdminResolveSession } = await import(modulePath);
      try {
        await callAdminResolveSession({ sessionId: "nonexistent", resolution: "completed" });
        return "allowed";
      } catch (error) {
        return (error as { code: string }).code;
      }
    });
    expect(denial).toBe("functions/permission-denied");
    await alice.goto("/admin");
    await expect(alice).toHaveURL(/\/dashboard$/);
  });

  test("admin login resolves a genuine two-user no-show dispute through the UI", async () => {
    // Accounts and the session are separate local fixtures, never production records.
    const adminId = await register(admin, "Admin", "admin@peerswap.test");
    await adminAuth.setCustomUserClaims(adminId, { admin: true });
    await admin.getByRole("button", { name: "Chiqish", exact: true }).click();
    await expect(admin).toHaveURL(/\/(?:login)?$/);
    await login(admin, "admin@peerswap.test");
    // Make a second real request via the authenticated callable, avoiding the duplicate-card UX guard.
    disputeId = await alice.evaluate(
      async ({ partnerId, skill }) => {
        const modulePath = "/src/lib/functions.ts";
        const { callCreateSwapRequest } = await import(modulePath);
        return (
          await callCreateSwapRequest({
            partnerId,
            requesterTeaches: skill,
            partnerTeaches: "Python E2E",
          })
        ).sessionId;
      },
      { partnerId: bobId, skill: disputeSkill },
    );
    await bob.goto("/sessions");
    await bob.getByRole("tab", { name: /Kutilmoqda/ }).click();
    await bob.getByRole("button", { name: "So‘rovni qabul qilish", exact: true }).click();
    await alice.goto("/sessions");
    await alice
      .getByRole("button", { name: /Yakunlash va Baholash/ })
      .first()
      .click();
    const dialog = alice.getByRole("dialog").filter({ hasText: "Sessiya yakuni va Baholash" });
    await dialog.locator('input[value="not_attended"]').check();
    await dialog.getByRole("button", { name: "Qatnashilmaganini qayd etish", exact: true }).click();
    await expect(dialog).not.toBeVisible();
    await expect
      .poll(
        async () => (await store.collection("swap_sessions").doc(disputeId).get()).data().status,
      )
      .toBe("disputed");
    await admin.goto("/admin");
    await admin.getByRole("tab", { name: /Shikoyat va Nizolar/ }).click();
    await admin
      .getByRole("group", { name: `Nizoli mashg‘ulot: ${disputeSkill} va Python E2E`, exact: true })
      .getByRole("button", { name: "Yakunlashni tasdiqlash", exact: true })
      .click();
    await expect
      .poll(
        async () =>
          (await store.collection("swap_sessions").doc(disputeId).get()).data().is_settled,
      )
      .toBe(true);
    expect((await profile(aliceId)).peercoins).toBe(9);
    expect((await profile(bobId)).peercoins).toBe(11);
    expect(
      (await store.collection("point_transactions").where("session_id", "==", disputeId).get())
        .size,
    ).toBe(1);
  });

  test("duplicate calls conserve balances; decline and quota exhaustion remain enforced", async ({
    request,
  }, testInfo) => {
    const before = [(await profile(aliceId)).peercoins, (await profile(bobId)).peercoins];
    await alice.evaluate(
      async ({ sessionId, slotId }) => {
        const modulePath = "/src/lib/functions.ts";
        const { callCompleteSession, callConfirmCalendarSessionAttendance } = await import(
          modulePath
        );
        await callCompleteSession(sessionId);
        await callConfirmCalendarSessionAttendance(slotId);
      },
      { sessionId, slotId },
    );
    expect([(await profile(aliceId)).peercoins, (await profile(bobId)).peercoins]).toEqual(before);
    const declinedId = await alice.evaluate(async (partnerId) => {
      const modulePath = "/src/lib/functions.ts";
      const { callCreateSwapRequest } = await import(modulePath);
      return (await callCreateSwapRequest({ partnerId, requesterTeaches: "Decline E2E" }))
        .sessionId;
    }, bobId);
    await bob.goto("/dashboard");
    await bob.getByRole("tab", { name: /Kelgan|Kiruvchi/ }).click();
    await bob.getByRole("button", { name: "Rad etish", exact: true }).click();
    await expect
      .poll(
        async () => (await store.collection("swap_sessions").doc(declinedId).get()).data().status,
      )
      .toBe("cancelled");
    const exhausted = await alice.evaluate(async (partnerId) => {
      const modulePath = "/src/lib/functions.ts";
      const { callCreateSwapRequest } = await import(modulePath);
      try {
        await callCreateSwapRequest({ partnerId });
        return "allowed";
      } catch (error) {
        return (error as Error).message;
      }
    }, bobId);
    expect(exhausted).toContain("haftalik limit");
    const unauthenticated = await request.post(
      "http://127.0.0.1:5001/demo-peerswap/us-central1/createSwapRequest",
      { data: { data: { partnerId: bobId } } },
    );
    expect(unauthenticated.status()).toBe(401);
    expect(browserErrors).toEqual([]);
    expect(
      blockedHosts.filter((host) => /firebase|firestore|identitytoolkit|supabase/.test(host)),
    ).toEqual([]);
    const ownLedger = await Promise.all(
      [sessionId, slotId, disputeId].map((id) =>
        store.collection("point_transactions").where("session_id", "==", id).get(),
      ),
    );
    expect(ownLedger.reduce((total, snapshot) => total + snapshot.size, 0)).toBe(3);
    await testInfo.attach("journey-evidence", {
      contentType: "application/json",
      body: JSON.stringify(
        {
          projectId: "demo-peerswap",
          balances: before,
          settlementLedgerEntries: 3,
          aliceWeeklyUsage: (await profile(aliceId)).weekly_lessons_used,
          paidPlanActivated: (await profile(aliceId)).plan !== "free",
          blockedHosts,
          browserErrors,
        },
        null,
        2,
      ),
    });
  });
});
