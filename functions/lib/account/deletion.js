"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deletionSteps = exports.deletionPolicy = void 0;
exports.createAccountDeletionService = createAccountDeletionService;
const node_crypto_1 = require("node:crypto");
const firestore_1 = require("firebase-admin/firestore");
const https_1 = require("firebase-functions/v2/https");
const safety_1 = require("../classroom/safety");
const policy_1 = require("../classroom/policy");
const claims_1 = require("../learning/claims");
const chat_keys_1 = require("../chat-keys");
const service_1 = require("../resume/service");
exports.deletionPolicy = {
    graceMs: 14 * 24 * 60 * 60_000,
    confirmPhrase: "O‘CHIRISH",
    sweepJobs: 20,
};
exports.deletionSteps = [
    "classroom",
    "chat",
    "sessions",
    "calendar",
    "records",
    "claims",
    "roles",
    "profile",
    "auth",
];
const fail = (code, reason) => new https_1.HttpsError(code, "Akkauntni o‘chirib bo‘lmadi.", { reason });
/** shortcut: one batch per 400 writes, not atomic across batches; every step is safe to rerun. */
async function writeAll(db, writes) {
    for (let i = 0; i < writes.length; i += 400) {
        const batch = db.batch();
        for (const write of writes.slice(i, i + 400))
            write(batch);
        await batch.commit();
    }
}
const swap = (list, uid, ghost) => Array.isArray(list) ? list.map((value) => (value === uid ? ghost : value)) : list;
function createAccountDeletionService(db, auth, options = {}) {
    const clock = options.clock ?? Date.now;
    const job = (uid) => db.collection("account_deletions").doc(uid);
    const profile = (uid) => db.collection("profiles").doc(uid);
    async function blockers(uid) {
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
        if (!reports.empty)
            return "open_case";
        if (lifecycle.get("state") === "erasing")
            return "learning_erasing";
        return null;
    }
    /** The person's own request: fresh sign-in and the typed confirmation phrase. */
    async function request(uid, raw, authSeconds) {
        const confirm = raw?.confirm;
        if (confirm !== exports.deletionPolicy.confirmPhrase)
            throw fail("invalid-argument", "confirm");
        (0, policy_1.assertFreshAuth)(authSeconds, clock());
        const blocked = await blockers(uid);
        if (blocked)
            throw fail("failed-precondition", blocked);
        return db.runTransaction(async (tx) => {
            const [current, owner] = await tx.getAll(job(uid), profile(uid));
            if (current.exists)
                return status(current.data());
            const now = clock();
            const data = {
                state: "pending",
                requestedAt: firestore_1.Timestamp.fromMillis(now),
                runAfter: firestore_1.Timestamp.fromMillis(now + exports.deletionPolicy.graceMs),
                priorActive: owner.get("is_active") !== false,
                step: null,
            };
            tx.create(job(uid), data);
            // Hidden from Discover and closed to new and existing chats during the grace period.
            if (owner.exists)
                tx.update(owner.ref, { is_active: false });
            return status(data);
        });
    }
    /** Signing in during the grace period: the person can take the request back. */
    async function cancel(uid) {
        return db.runTransaction(async (tx) => {
            const [current, owner] = await tx.getAll(job(uid), profile(uid));
            if (!current.exists)
                return { state: "none" };
            if (current.get("state") === "running")
                throw fail("failed-precondition", "running");
            tx.delete(current.ref);
            if (owner.exists)
                tx.update(owner.ref, { is_active: current.get("priorActive") !== false });
            return { state: "none" };
        });
    }
    function status(data) {
        if (!data)
            return { state: "none" };
        return {
            state: data.state,
            runAfter: data.runAfter.toMillis(),
            reason: data.reason ?? null,
        };
    }
    const mine = async (uid) => status((await job(uid).get()).data());
    // ---- Steps ------------------------------------------------------------------------------------
    async function anonymizeMessages(ref, field, uid, g) {
        const docs = await ref.collection("messages").where(field, "==", uid).get();
        await writeAll(db, docs.docs.map((d) => (b) => b.update(d.ref, { [field]: g, text: "", deleted: true })));
    }
    async function chat(uid, g) {
        const pairs = await db
            .collection("chat_pairs")
            .where("participantIds", "array-contains", uid)
            .get();
        for (const pair of pairs.docs) {
            const ids = pair.get("participantIds");
            const peer = ids.find((id) => id !== uid);
            const conversationId = pair.get("conversationId");
            const conversation = conversationId
                ? db.doc(`private_conversations/${conversationId}`)
                : null;
            if (peer.startsWith("deleted_")) {
                // Both sides are gone: nothing is left to keep for anyone.
                if (conversation)
                    await db.recursiveDelete(conversation);
                await pair.ref.delete();
                continue;
            }
            if (conversation) {
                await anonymizeMessages(conversation, "senderId", uid, g);
                const reads = await conversation.collection("read_positions").get();
                await writeAll(db, [
                    (b) => b.update(conversation, { participantIds: swap(ids, uid, g) }),
                    (b) => b.set(db.doc(`profiles/${peer}/chat_inbox/${conversationId}`), { peerUid: g, lastMessagePreview: "" }, { merge: true }),
                    ...reads.docs.map((d) => (b) => {
                        const data = d.data();
                        const changed = Object.fromEntries(Object.entries(data)
                            .filter(([, v]) => v === uid)
                            .map(([k]) => [k, g]));
                        if (Object.keys(changed).length)
                            b.update(d.ref, changed);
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
            await writeAll(db, requests.docs.map((d) => (b) => {
                const pending = d.get("status") === "pending";
                b.update(d.ref, {
                    [field]: g,
                    ...(field === "senderId" ? { introduction: "" } : {}),
                    ...(pending ? { status: "closed", updatedAt: firestore_1.FieldValue.serverTimestamp() } : {}),
                });
            }));
        }
    }
    async function sessions(uid, g) {
        const groups = [
            ["swap_sessions", ["requester_id", "partner_id"]],
            ["calendar_slots", ["owner_id", "partner_id"]],
        ];
        for (const [name, fields] of groups)
            for (const field of fields) {
                const docs = await db.collection(name).where(field, "==", uid).get();
                for (const d of docs.docs) {
                    await anonymizeMessages(d.ref, "sender", uid, g);
                    await db.doc(`room_exchanges/${(0, chat_keys_1.hash)([name, d.id])}`).delete();
                    await d.ref.update({ [field]: g });
                }
            }
        const own = await db.collection("calendar_mvp_availability").where("owner_id", "==", uid).get();
        const shared = await db
            .collection("calendar_mvp_availability")
            .where("partner_id", "==", uid)
            .get();
        await writeAll(db, [
            ...own.docs.map((d) => (b) => b.delete(d.ref)),
            ...shared.docs.map((d) => (b) => b.update(d.ref, { partner_id: g })),
        ]);
    }
    async function calendar(uid, g) {
        // Calendar V2 is not live; its documents are anonymized the same way for completeness.
        for (const name of ["calendar_v2_slots", "calendar_v2_discovery"]) {
            const docs = await db.collection(name).where("teacherId", "==", uid).get();
            await writeAll(db, docs.docs.map((d) => (b) => b.delete(d.ref)));
        }
        for (const name of [
            "calendar_v2_bookings",
            "calendar_v2_proposals",
            "calendar_v2_confirmations",
            "calendar_v2_no_show_reports",
        ]) {
            const docs = await db.collection(name).where("participantIds", "array-contains", uid).get();
            await writeAll(db, docs.docs.map((d) => (b) => {
                const data = d.data();
                b.update(d.ref, {
                    participantIds: swap(data.participantIds, uid, g),
                    ...(data.teacherId === uid ? { teacherId: g } : {}),
                    ...(data.learnerId === uid ? { learnerId: g } : {}),
                });
            }));
        }
    }
    async function records(uid, g) {
        const writes = [];
        const remove = async (q) => (await q.get()).docs.forEach((d) => writes.push((b) => b.delete(d.ref)));
        const rename = async (name, field) => (await db.collection(name).where(field, "==", uid).get()).docs.forEach((d) => writes.push((b) => b.update(d.ref, { [field]: g })));
        for (const name of ["feedback", "ai_recommendations", "subscription_requests"])
            await remove(db.collection(name).where("user_id", "==", uid));
        // Kept with a pseudonym (decisions 3 and 4): the ledger and reports.
        await rename("point_transactions", "learner_id");
        await rename("point_transactions", "teacher_id");
        await rename("reports", "reporter_id");
        await rename("reports", "reported_user_id");
        await writeAll(db, writes);
    }
    async function roles(uid) {
        await (0, service_1.createResumeService)(db).eraseLink(uid);
        await writeAll(db, [
            `learning_access/${uid}`,
            `classroom_teachers/${uid}`,
            `classroom_guard/${uid}`,
            `admins/${uid}`,
            `learning_xp_epochs/${uid}`,
            `learning_lifecycle/${uid}`,
        ].map((path) => (b) => b.delete(db.doc(path))));
    }
    async function runStep(step, uid, g) {
        switch (step) {
            case "classroom":
                return void (await (0, safety_1.createClassroomSafetyService)(db, { clock }).eraseUser(uid));
            case "chat":
                return chat(uid, g);
            case "sessions":
                return sessions(uid, g);
            case "calendar":
                return calendar(uid, g);
            case "records":
                return records(uid, g);
            case "claims":
                return (0, claims_1.eraseClaims)(auth, db, uid).catch((error) => {
                    if (!String(error).includes("user-not-found"))
                        throw error;
                });
            case "roles":
                return roles(uid);
            case "profile":
                return void (await db.recursiveDelete(profile(uid)));
            case "auth":
                return auth.deleteUser(uid).catch((error) => {
                    if (!String(error).includes("user-not-found"))
                        throw error;
                });
        }
    }
    /** Runs (or resumes) one due job. Each finished step is recorded, so a crash resumes there. */
    async function run(uid) {
        const snap = await job(uid).get();
        const data = snap.data();
        if (!data || !["pending", "running"].includes(data.state))
            return { state: "skipped" };
        if (data.state === "pending" && data.runAfter.toMillis() > clock())
            return { state: "waiting" };
        const ghost = data.ghost ?? `deleted_${(0, node_crypto_1.randomBytes)(12).toString("hex")}`;
        if (data.state === "pending") {
            // A group created during the grace period blocks the run, like at request time.
            const blocked = await blockers(uid);
            if (blocked) {
                await job(uid).update({ state: "blocked", reason: blocked });
                return { state: "blocked", reason: blocked };
            }
            await auth.updateUser(uid, { disabled: true }).catch(() => undefined);
            await job(uid).update({ state: "running", ghost, startedAt: firestore_1.FieldValue.serverTimestamp() });
        }
        const done = exports.deletionSteps.indexOf(data.step);
        for (const step of exports.deletionSteps.slice(done + 1)) {
            await runStep(step, uid, ghost);
            await job(uid).update({ step });
        }
        // Proof that it ran, without keeping the uid itself.
        const digest = (0, node_crypto_1.createHash)("sha256").update(uid).digest("hex");
        await writeAll(db, [
            (b) => b.set(db.doc(`account_deletions_done/${digest}`), {
                finishedAt: firestore_1.FieldValue.serverTimestamp(),
            }),
            (b) => b.delete(job(uid)),
        ]);
        return { state: "done" };
    }
    /** The daily sweep: due pending jobs and interrupted running ones. */
    async function sweep() {
        const now = firestore_1.Timestamp.fromMillis(clock());
        const [due, running] = await Promise.all([
            db
                .collection("account_deletions")
                .where("state", "==", "pending")
                .where("runAfter", "<=", now)
                .limit(exports.deletionPolicy.sweepJobs)
                .get(),
            db.collection("account_deletions").where("state", "==", "running").limit(5).get(),
        ]);
        const results = {};
        for (const d of [...running.docs, ...due.docs]) {
            try {
                results[d.id] = (await run(d.id)).state;
            }
            catch {
                results[d.id] = "error";
            }
        }
        return results;
    }
    return { request, cancel, mine, run, sweep, blockers };
}
//# sourceMappingURL=deletion.js.map