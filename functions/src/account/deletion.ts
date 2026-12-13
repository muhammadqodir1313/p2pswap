import { createHash, randomBytes } from "node:crypto";
import {
  FieldValue,
  Timestamp,
  type DocumentReference,
  type Firestore,
  type Query,
} from "firebase-admin/firestore";
import { HttpsError } from "firebase-functions/v2/https";
import { createClassroomSafetyService } from "../classroom/safety";
import { assertFreshAuth } from "../classroom/policy";
import { eraseClaims, type ClaimAuth } from "../learning/claims";
import { hash } from "../chat-keys";
import { createResumeService } from "../resume/service";

// Account deletion (docs/account-deletion/PLAN.md, founder decisions 8 December 2026).
// A request starts a 14-day grace period: the profile is hidden and chat is closed, and signing in
// can cancel it. Then a resumable job erases each domain in order and deletes the Auth user last.
// Data shared with other people is anonymized; the PeerPoints ledger and reports are kept with a
// pseudonym. Job documents are backend-only (`account_deletions`, `if false` by default-deny).

export type AccountAuth = ClaimAuth & {
  updateUser(uid: string, update: { disabled: boolean }): Promise<unknown>;
  deleteUser(uid: string): Promise<void>;
};

export const deletionPolicy = {
  graceMs: 14 * 24 * 60 * 60_000,
  confirmPhrase: "O‘CHIRISH",
  sweepJobs: 20,
} as const;

export const deletionSteps = [
  "classroom",
  "chat",
  "sessions",
  "calendar",
  "records",
  "claims",
  "roles",
  "profile",
  "auth",
] as const;
type Step = (typeof deletionSteps)[number];

const fail = (code: ConstructorParameters<typeof HttpsError>[0], reason: string) =>
  new HttpsError(code, "Akkauntni o‘chirib bo‘lmadi.", { reason });

/** shortcut: one batch per 400 writes, not atomic across batches; every step is safe to rerun. */
async function writeAll(db: Firestore, writes: ((batch: FirebaseFirestore.WriteBatch) => void)[]) {
  for (let i = 0; i < writes.length; i += 400) {
    const batch = db.batch();
    for (const write of writes.slice(i, i + 400)) write(batch);
    await batch.commit();
  }
}

const swap = (list: unknown, uid: string, ghost: string) =>
  Array.isArray(list) ? list.map((value) => (value === uid ? ghost : value)) : list;

export function createAccountDeletionService(
  db: Firestore,
  auth: AccountAuth,
  options: { clock?: () => number } = {},
) {
  const clock = options.clock ?? Date.now;
  const job = (uid: string) => db.collection("account_deletions").doc(uid);
  const profile = (uid: string) => db.collection("profiles").doc(uid);

  async function blockers(uid: string) {
    const [index, reports, lifecycle] = await Promise.all([
      profile(uid).collection("classroom_index").where("role", "==", "owner").get(),
      db
        .collection("reports")
        .where("reported_user_id", "==", uid)
        .where("status", "==", "pending")
        .limit(1)
        .get(),
      db.doc(`learning_lifecycle/${uid}`).get(),
    ]);
    if (index.size) {
      const rooms = await db.getAll(...index.docs.map((d) => db.doc(`classrooms/${d.id}`)));
      if (rooms.some((r) => r.exists && r.get("state") !== "deleting" && r.get("ownerUid") === uid))
        return "owner_groups";
    }
    if (!reports.empty) return "open_case";
    if (lifecycle.get("state") === "erasing") return "learning_erasing";
    return null;
  }

  /** The person's own request: fresh sign-in and the typed confirmation phrase. */
  async function request(uid: string, raw: unknown, authSeconds: unknown) {
    const confirm = (raw as { confirm?: unknown } | null)?.confirm;
    if (confirm !== deletionPolicy.confirmPhrase) throw fail("invalid-argument", "confirm");
    assertFreshAuth(authSeconds, clock());
    const blocked = await blockers(uid);
    if (blocked) throw fail("failed-precondition", blocked);
    return db.runTransaction(async (tx) => {
      const [current, owner] = await tx.getAll(job(uid), profile(uid));
      if (current.exists) return status(current.data());
      const now = clock();
      const data = {
        state: "pending",
        requestedAt: Timestamp.fromMillis(now),
        runAfter: Timestamp.fromMillis(now + deletionPolicy.graceMs),
        priorActive: owner.get("is_active") !== false,
        step: null,
      };
      tx.create(job(uid), data);
      // Hidden from Discover and closed to new and existing chats during the grace period.
      if (owner.exists) tx.update(owner.ref, { is_active: false });
      return status(data);
    });
  }

  /** Signing in during the grace period: the person can take the request back. */
  async function cancel(uid: string) {
    return db.runTransaction(async (tx) => {
      const [current, owner] = await tx.getAll(job(uid), profile(uid));
      if (!current.exists) return { state: "none" as const };
      if (current.get("state") === "running") throw fail("failed-precondition", "running");
      tx.delete(current.ref);
      if (owner.exists) tx.update(owner.ref, { is_active: current.get("priorActive") !== false });
      return { state: "none" as const };
    });
  }

  function status(data: FirebaseFirestore.DocumentData | undefined) {
    if (!data) return { state: "none" as const };
    return {
      state: data.state as "pending" | "running" | "blocked",
      runAfter: (data.runAfter as Timestamp).toMillis(),
      reason: (data.reason as string | undefined) ?? null,
    };
  }

  const mine = async (uid: string) => status((await job(uid).get()).data());

  // ---- Steps ------------------------------------------------------------------------------------

  async function anonymizeMessages(ref: DocumentReference, field: string, uid: string, g: string) {
    const docs = await ref.collection("messages").where(field, "==", uid).get();
    await writeAll(
      db,
      docs.docs.map((d) => (b) => b.update(d.ref, { [field]: g, text: "", deleted: true })),
    );
  }

  async function chat(uid: string, g: string) {
    const pairs = await db
      .collection("chat_pairs")
      .where("participantIds", "array-contains", uid)
      .get();
    for (const pair of pairs.docs) {
      const ids = pair.get("participantIds") as string[];
      const peer = ids.find((id) => id !== uid)!;
      const conversationId = pair.get("conversationId") as string | null;
      const conversation = conversationId
        ? db.doc(`private_conversations/${conversationId}`)
        : null;
      if (peer.startsWith("deleted_")) {
        // Both sides are gone: nothing is left to keep for anyone.
        if (conversation) await db.recursiveDelete(conversation);
        await pair.ref.delete();
        continue;
      }
      if (conversation) {
        await anonymizeMessages(conversation, "senderId", uid, g);
        const reads = await conversation.collection("read_positions").get();
        await writeAll(db, [
          (b) => b.update(conversation, { participantIds: swap(ids, uid, g) }),
          (b) =>
            b.set(
              db.doc(`profiles/${peer}/chat_inbox/${conversationId}`),
              { peerUid: g, lastMessagePreview: "" },
              { merge: true },
            ),
          ...reads.docs.map((d) => (b: FirebaseFirestore.WriteBatch) => {
            const data = d.data();
            const changed = Object.fromEntries(
              Object.entries(data)
                .filter(([, v]) => v === uid)
                .map(([k]) => [k, g]),
            );
            if (Object.keys(changed).length) b.update(d.ref, changed);
          }),
        ]);
      }
      // The pair keeps a pseudonym and stays blocked, so the old ID cannot be contacted again.
      await pair.ref.update({
        participantIds: swap(ids, uid, g),
        blockedBy: [g],
        pendingRequestId: null,
      });
    }
    for (const field of ["senderId", "recipientId"]) {
      const requests = await db.collection("chat_requests").where(field, "==", uid).get();
      await writeAll(
        db,
        requests.docs.map((d) => (b) => {
          const pending = d.get("status") === "pending";
          b.update(d.ref, {
            [field]: g,
            ...(field === "senderId" ? { introduction: "" } : {}),
            ...(pending ? { status: "closed", updatedAt: FieldValue.serverTimestamp() } : {}),
          });
        }),
      );
    }
  }

  async function sessions(uid: string, g: string) {
    const groups: [string, string[]][] = [
      ["swap_sessions", ["requester_id", "partner_id"]],
      ["calendar_slots", ["owner_id", "partner_id"]],
    ];
    for (const [name, fields] of groups)
      for (const field of fields) {
        const docs = await db.collection(name).where(field, "==", uid).get();
        for (const d of docs.docs) {
          await anonymizeMessages(d.ref, "sender", uid, g);
          await db.doc(`room_exchanges/${hash([name, d.id])}`).delete();
          await d.ref.update({ [field]: g });
        }
      }
    const own = await db.collection("calendar_mvp_availability").where("owner_id", "==", uid).get();
    const shared = await db
      .collection("calendar_mvp_availability")
      .where("partner_id", "==", uid)
      .get();
    await writeAll(db, [
      ...own.docs.map((d) => (b: FirebaseFirestore.WriteBatch) => b.delete(d.ref)),
      ...shared.docs.map(
        (d) => (b: FirebaseFirestore.WriteBatch) => b.update(d.ref, { partner_id: g }),
      ),
    ]);
  }

  async function calendar(uid: string, g: string) {
    // Calendar V2 is not live; its documents are anonymized the same way for completeness.
    for (const name of ["calendar_v2_slots", "calendar_v2_discovery"]) {
      const docs = await db.collection(name).where("teacherId", "==", uid).get();
      await writeAll(
        db,
        docs.docs.map((d) => (b) => b.delete(d.ref)),
      );
    }
    for (const name of [
      "calendar_v2_bookings",
      "calendar_v2_proposals",
      "calendar_v2_confirmations",
      "calendar_v2_no_show_reports",
    ]) {
      const docs = await db.collection(name).where("participantIds", "array-contains", uid).get();
      await writeAll(
        db,
        docs.docs.map((d) => (b) => {
          const data = d.data();
          b.update(d.ref, {
            participantIds: swap(data.participantIds, uid, g),
            ...(data.teacherId === uid ? { teacherId: g } : {}),
            ...(data.learnerId === uid ? { learnerId: g } : {}),
          });
        }),
      );
    }
  }

  async function records(uid: string, g: string) {
    const writes: ((b: FirebaseFirestore.WriteBatch) => void)[] = [];
    const remove = async (q: Query) =>
      (await q.get()).docs.forEach((d) => writes.push((b) => b.delete(d.ref)));
    const rename = async (name: string, field: string) =>
      (await db.collection(name).where(field, "==", uid).get()).docs.forEach((d) =>
        writes.push((b) => b.update(d.ref, { [field]: g })),
      );
    for (const name of ["feedback", "ai_recommendations", "subscription_requests"])
      await remove(db.collection(name).where("user_id", "==", uid));
    // Kept with a pseudonym (decisions 3 and 4): the ledger and reports.
    await rename("point_transactions", "learner_id");
    await rename("point_transactions", "teacher_id");
    await rename("reports", "reporter_id");
    await rename("reports", "reported_user_id");
    await writeAll(db, writes);
  }

  async function roles(uid: string) {
    await createResumeService(db).eraseLink(uid);
    await writeAll(
      db,
      [
        `learning_access/${uid}`,
        `classroom_teachers/${uid}`,
        `classroom_guard/${uid}`,
        `admins/${uid}`,
        `learning_xp_epochs/${uid}`,
        `learning_lifecycle/${uid}`,
      ].map((path) => (b) => b.delete(db.doc(path))),
    );
  }

  async function runStep(step: Step, uid: string, g: string) {
    switch (step) {
      case "classroom":
        return void (await createClassroomSafetyService(db, { clock }).eraseUser(uid));
      case "chat":
        return chat(uid, g);
      case "sessions":
        return sessions(uid, g);
      case "calendar":
        return calendar(uid, g);
      case "records":
        return records(uid, g);
      case "claims":
        return eraseClaims(auth, db, uid).catch((error: unknown) => {
          if (!String(error).includes("user-not-found")) throw error;
        });
      case "roles":
        return roles(uid);
      case "profile":
        return void (await db.recursiveDelete(profile(uid)));
      case "auth":
        return auth.deleteUser(uid).catch((error: unknown) => {
          if (!String(error).includes("user-not-found")) throw error;
        });
    }
  }

  /** Runs (or resumes) one due job. Each finished step is recorded, so a crash resumes there. */
  async function run(uid: string) {
    const snap = await job(uid).get();
    const data = snap.data();
    if (!data || !["pending", "running"].includes(data.state)) return { state: "skipped" };
    if (data.state === "pending" && (data.runAfter as Timestamp).toMillis() > clock())
      return { state: "waiting" };
    const ghost: string = data.ghost ?? `deleted_${randomBytes(12).toString("hex")}`;
    if (data.state === "pending") {
      // A group created during the grace period blocks the run, like at request time.
      const blocked = await blockers(uid);
      if (blocked) {
        await job(uid).update({ state: "blocked", reason: blocked });
        return { state: "blocked", reason: blocked };
      }
      await auth.updateUser(uid, { disabled: true }).catch(() => undefined);
      await job(uid).update({ state: "running", ghost, startedAt: FieldValue.serverTimestamp() });
    }
    const done = deletionSteps.indexOf(data.step as Step);
    for (const step of deletionSteps.slice(done + 1)) {
      await runStep(step, uid, ghost);
      await job(uid).update({ step });
    }
    // Proof that it ran, without keeping the uid itself.
    const digest = createHash("sha256").update(uid).digest("hex");
    await writeAll(db, [
      (b) =>
        b.set(db.doc(`account_deletions_done/${digest}`), {
          finishedAt: FieldValue.serverTimestamp(),
        }),
      (b) => b.delete(job(uid)),
    ]);
    return { state: "done" };
  }

  /** The daily sweep: due pending jobs and interrupted running ones. */
  async function sweep() {
    const now = Timestamp.fromMillis(clock());
    const [due, running] = await Promise.all([
      db
        .collection("account_deletions")
        .where("state", "==", "pending")
        .where("runAfter", "<=", now)
        .limit(deletionPolicy.sweepJobs)
        .get(),
      db.collection("account_deletions").where("state", "==", "running").limit(5).get(),
    ]);
    const results: Record<string, string> = {};
    for (const d of [...running.docs, ...due.docs]) {
      try {
        results[d.id] = (await run(d.id)).state;
      } catch {
        results[d.id] = "error";
      }
    }
    return results;
  }

  return { request, cancel, mine, run, sweep, blockers };
}
