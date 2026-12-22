"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rubricPass = rubricPass;
exports.createLearningV2Service = createLearningV2Service;
const node_crypto_1 = require("node:crypto");
const firestore_1 = require("firebase-admin/firestore");
const attempt_token_1 = require("./attempt-token");
const environment_1 = require("./environment");
const publication_1 = require("./publication");
const service_1 = require("./service");
const v2_pilot_1 = require("./v2-pilot");
const xp_v2_1 = require("./xp-v2");
const activities = new Map(v2_pilot_1.pilot.activities.map((activity) => [activity.id, activity]));
const lessons = new Map(v2_pilot_1.pilot.lessons.map((lesson) => [lesson.id, lesson]));
const competencies = new Map(v2_pilot_1.pilot.competencies.map((competency) => [competency.id, competency]));
const rubrics = v2_pilot_1.pilotRubrics;
const attemptMs = 5 * 60_000;
const retryRetentionMs = 24 * 60 * 60_000;
const invalid = () => (0, environment_1.learningError)("invalid-argument", "input");
const unavailable = (reason) => (0, environment_1.learningError)("failed-precondition", reason);
function requestFields(value, fields) {
    if (!value || typeof value !== "object" || Array.isArray(value))
        throw invalid();
    if (Buffer.byteLength(JSON.stringify(value), "utf8") > 6_144)
        throw invalid();
    const row = value;
    if (Object.keys(row).length !== fields.length ||
        !fields.every((name) => Object.prototype.hasOwnProperty.call(row, name)))
        throw invalid();
    return row;
}
function getId(value, pattern = publication_1.idPattern) {
    if (typeof value !== "string" || !pattern.test(value))
        throw invalid();
    return value;
}
function signed(macDomain, value, key) {
    return (0, node_crypto_1.createHmac)("sha256", key).update(macDomain).update("\0").update(value).digest("hex");
}
function seal(ticket, keys) {
    const body = Buffer.from(JSON.stringify(ticket)).toString("base64url");
    const prefix = keys.active + "." + body;
    return prefix + "." + signed("peerswap-learning-v2-attempt", prefix, keys.keys.get(keys.active));
}
function unseal(value, uid, keys) {
    if (typeof value !== "string" || value.length > 3_072)
        throw invalid();
    const match = /^([\w-]{1,24})\.([\w-]+)\.([a-f0-9]{64})$/.exec(value);
    if (!match)
        throw invalid();
    const [, kid, body, signature] = match;
    const key = keys.keys.get(kid);
    if (!key ||
        !(0, attempt_token_1.safeMacEqual)(signature, signed("peerswap-learning-v2-attempt", kid + "." + body, key)))
        throw invalid();
    const ticket = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (ticket.owner !== uid)
        throw (0, environment_1.learningError)("permission-denied", "identity");
    if (ticket.binding !== environment_1.learningBinding)
        throw invalid();
    return { token: value, ticket, key };
}
function lookup(activityId) {
    const activity = activities.get(activityId);
    const lesson = activity && lessons.get(activity.lessonId);
    const competency = lesson && competencies.get(lesson.competencyId);
    if (!activity || !lesson || !competency || !lesson.activityIds.includes(activity.id))
        throw unavailable("release");
    return { activity, lesson, competency };
}
function rubricPass(criteria, attained) {
    let available = 0;
    let earned = 0;
    for (const criterion of criteria) {
        if (criterion.critical) {
            if (!attained[criterion.id])
                return false;
            continue;
        }
        available += criterion.points;
        if (attained[criterion.id])
            earned += criterion.points;
    }
    return earned * 5 >= available * 4;
}
function evaluate(activity, value) {
    const rubric = rubrics[activity.id];
    if (!rubric ||
        rubric.revision !== activity.revision ||
        rubric.verifierVersion !== activity.verifierVersion)
        throw unavailable("verifier");
    const ids = activity.criteria.map(({ id }) => id);
    if (activity.kind === "choice" &&
        (ids.length !== 1 ||
            typeof value !== "string" ||
            !activity.options?.some(({ id }) => id === value)))
        throw invalid();
    const fields = activity.kind === "choice" ? { [ids[0]]: value } : requestFields(value, ids);
    const canonical = ids.map((id) => {
        const submitted = fields[id];
        if (typeof submitted !== "string" || Buffer.byteLength(submitted, "utf8") > 200)
            throw invalid();
        if (activity.kind === "fields" &&
            !activity.fields
                ?.find((field) => field.id === id)
                ?.options.some((option) => option.id === submitted))
            throw invalid();
        if (typeof rubric.answers[id] !== "string")
            throw unavailable("verifier");
        return [id, submitted.normalize("NFC").trim()];
    });
    const criteria = Object.fromEntries(canonical.map(([id, submitted]) => [id, rubric.answers[id] === submitted]));
    return { canonical, criteria, passed: rubricPass(activity.criteria, criteria) };
}
function projection(lesson, progress = {}) {
    const passed = lesson.activityIds.filter((id) => progress.evidence?.[id]?.passed);
    const qualifies = (purpose) => passed.some((id) => activities.get(id)?.purpose === purpose);
    const criteria = Object.fromEntries(lesson.activityIds.flatMap((id) => Object.entries(progress.evidence?.[id]?.criteria ?? {}).map(([criterion, passed]) => [
        id + ":" + criterion,
        passed,
    ])));
    const mastered = progress.masteryAt !== undefined;
    const state = mastered
        ? "mastered"
        : progress.latestFailed
            ? "remediation"
            : qualifies("transfer")
                ? "transfer"
                : qualifies("independent")
                    ? "independent"
                    : qualifies("knowledge")
                        ? "knowledge"
                        : progress.guided
                            ? "guided"
                            : progress.attempted
                                ? "attempted"
                                : progress.viewed
                                    ? "viewed"
                                    : "not-started";
    return { state, passed, criteria, mastered };
}
function prerequisites(lesson, enrollment) {
    const competency = competencies.get(lesson.competencyId);
    if (!competency)
        throw unavailable("release");
    for (const required of competency.requires) {
        const prerequisite = [...lessons.values()].find((item) => item.competencyId === required);
        if (!prerequisite || enrollment.progress[prerequisite.id]?.masteryAt === undefined)
            throw unavailable("prerequisite");
    }
}
function masteredNow(lesson, evidence) {
    const pinned = lesson.activityIds.map((id) => activities.get(id));
    const independent = pinned.find((activity) => activity.purpose === "independent");
    const transfer = pinned.find((activity) => activity.purpose === "transfer");
    return (!!independent &&
        !!transfer &&
        independent.familyId !== transfer.familyId &&
        pinned.every(({ id }) => evidence[id]?.passed === true));
}
function createLearningV2Service(db, keys, clock = Date.now) {
    function owner(request) {
        const { uid } = (0, service_1.actorOf)(request.auth);
        const refs = (0, service_1.learningRefs)(db, uid);
        const enrollment = refs.profile.collection("learning_v2_enrollments").doc(v2_pilot_1.pilot.id);
        const attempts = refs.profile.collection("learning_v2_attempts");
        const limits = refs.profile.collection("learning_v2_limits");
        const control = db.collection("learning_v2_releases").doc(v2_pilot_1.pilot.id);
        return { uid, refs, enrollment, attempts, limits, control };
    }
    async function context(tx, current, generation) {
        const [access, [pin, stored, ...xpDocs]] = await (0, service_1.readAccessWith)(tx, current.refs, current.uid, current.control, current.enrollment, ...(0, xp_v2_1.xpV2Docs)(current.refs));
        if (access?.state !== "active" || access.generation !== generation)
            throw unavailable("generation");
        const release = pin.data();
        if (release?.schemaVersion !== 2 ||
            release.digest !== v2_pilot_1.pilot.digest ||
            release.status !== "published")
            throw unavailable("release");
        const enrollment = stored.data();
        if (enrollment &&
            (enrollment.schemaVersion !== 2 ||
                enrollment.generation !== generation ||
                enrollment.digest !== v2_pilot_1.pilot.digest ||
                typeof enrollment.progress !== "object" ||
                !enrollment.progress ||
                Array.isArray(enrollment.progress)))
            throw unavailable("enrollment");
        const xp = (0, xp_v2_1.xpV2Of)(xpDocs, generation);
        return { enrollment: enrollment, xp };
    }
    function view(enrollment, xp) {
        return {
            enrolled: !!enrollment,
            lessonStates: Object.fromEntries([...lessons.values()].map((lesson) => [
                lesson.id,
                projection(lesson, enrollment?.progress[lesson.id]),
            ])),
            xp,
        };
    }
    function assertReady(current) {
        if (!current.xp.epoch)
            throw unavailable("reward_epoch");
        if (!current.enrollment)
            throw unavailable("enrollment");
        return { enrollment: current.enrollment, epoch: current.xp.epoch };
    }
    function receiptKey(ticket) {
        return (0, node_crypto_1.createHash)("sha256")
            .update(JSON.stringify([ticket.generation, ticket.rewardEpoch, ticket.nonce]))
            .digest("hex");
    }
    function proof(ticket, current, epoch) {
        const found = lookup(ticket.activity);
        const { activity, lesson } = found;
        if (ticket.rewardEpoch !== epoch)
            throw unavailable("reward_epoch");
        if (ticket.release !== v2_pilot_1.pilot.id ||
            ticket.digest !== v2_pilot_1.pilot.digest ||
            ticket.enrollment !== current.enrollment.id ||
            ticket.lesson !== lesson.revision ||
            ticket.activityRevision !== activity.revision ||
            ticket.purpose !== activity.purpose ||
            ticket.family !== activity.familyId ||
            ticket.competency !== lesson.competencyId ||
            ticket.verifier !== activity.verifierVersion)
            throw unavailable("release");
        return found;
    }
    function validateLifetime(ticket, now) {
        if (!Number.isSafeInteger(ticket.expiresAt) || ticket.expiresAt <= now)
            throw unavailable("attempt_expired");
    }
    function quota(data, generation, epoch, window, cap) {
        if (!data || data.generation !== generation || data.epoch !== epoch || data.window !== window)
            return 1;
        if (!Number.isSafeInteger(data.count) || data.count < 0 || data.count >= cap)
            throw (0, environment_1.learningError)("resource-exhausted", "quota");
        return data.count + 1;
    }
    return {
        async get(request) {
            const current = owner(request);
            const generation = getId(requestFields(request.data, ["generation"]).generation, publication_1.opaquePattern);
            // Nothing is written, and one getAll is already a consistent read: no transaction.
            const { enrollment, xp } = await context(db, current, generation);
            return view(enrollment, xp);
        },
        enroll(request) {
            const current = owner(request);
            const generation = getId(requestFields(request.data, ["generation"]).generation, publication_1.opaquePattern);
            return db.runTransaction(async (tx) => {
                const { enrollment, xp } = await context(tx, current, generation);
                if (!xp.epoch)
                    throw unavailable("reward_epoch");
                if (enrollment)
                    return view(enrollment, xp);
                const created = { schemaVersion: 2, generation, digest: v2_pilot_1.pilot.digest, progress: {} };
                tx.create(current.enrollment, created);
                return view(created, xp);
            });
        },
        mark(request) {
            const current = owner(request);
            const input = requestFields(request.data, ["generation", "lessonId", "action"]);
            const generation = getId(input.generation, publication_1.opaquePattern);
            const lesson = lessons.get(getId(input.lessonId));
            if (!lesson || (input.action !== "viewed" && input.action !== "guided"))
                throw invalid();
            const action = input.action;
            return db.runTransaction(async (tx) => {
                const state = await context(tx, current, generation);
                const { enrollment } = assertReady(state);
                prerequisites(lesson, enrollment);
                const progress = enrollment.progress[lesson.id] ?? {};
                if (!progress[action]) {
                    enrollment.progress[lesson.id] = { ...progress, viewed: true, [action]: true };
                    tx.update(current.enrollment, { progress: enrollment.progress });
                }
                return view(enrollment, state.xp);
            });
        },
        begin(request) {
            const current = owner(request);
            const input = requestFields(request.data, ["generation", "activityId"]);
            const generation = getId(input.generation, publication_1.opaquePattern);
            const { activity, lesson } = lookup(getId(input.activityId));
            return db.runTransaction(async (tx) => {
                const { enrollment, epoch } = assertReady(await context(tx, current, generation));
                prerequisites(lesson, enrollment);
                const now = clock();
                const window = Math.floor(now / 60_000);
                const counter = current.limits.doc("issue");
                const count = quota((await tx.get(counter)).data(), generation, epoch, window, 18);
                const old = await tx.get(current.attempts.where("retainUntil", "<=", firestore_1.Timestamp.fromMillis(now)).limit(10));
                for (const doc of old.docs)
                    tx.delete(doc.ref);
                tx.set(counter, { generation, epoch, window, count });
                const progress = enrollment.progress[lesson.id] ?? {};
                if (!progress.attempted) {
                    enrollment.progress[lesson.id] = { ...progress, attempted: true };
                    tx.update(current.enrollment, { progress: enrollment.progress });
                }
                const ticket = {
                    binding: environment_1.learningBinding,
                    owner: current.uid,
                    generation,
                    rewardEpoch: epoch,
                    release: v2_pilot_1.pilot.id,
                    digest: v2_pilot_1.pilot.digest,
                    enrollment: current.enrollment.id,
                    lesson: lesson.revision,
                    activity: activity.id,
                    activityRevision: activity.revision,
                    competency: lesson.competencyId,
                    purpose: activity.purpose,
                    family: activity.familyId,
                    verifier: activity.verifierVersion,
                    nonce: (0, service_1.opaqueId)(),
                    expiresAt: now + attemptMs,
                };
                return { attemptToken: seal(ticket, keys), expiresAt: ticket.expiresAt };
            });
        },
        cancel(request) {
            const current = owner(request);
            const { ticket } = unseal(requestFields(request.data, ["attemptToken"]).attemptToken, current.uid, keys);
            return db.runTransaction(async (tx) => {
                const { epoch } = assertReady(await context(tx, current, ticket.generation));
                proof(ticket, current, epoch);
                const ref = current.attempts.doc(receiptKey(ticket));
                const receipt = (await tx.get(ref)).data();
                if (receipt)
                    return { cancelled: receipt.status === "cancelled" };
                validateLifetime(ticket, clock());
                tx.create(ref, {
                    status: "cancelled",
                    retainUntil: firestore_1.Timestamp.fromMillis(ticket.expiresAt + retryRetentionMs),
                });
                return { cancelled: true };
            });
        },
        submit(request) {
            const current = owner(request);
            const { attemptToken, answer } = requestFields(request.data, ["attemptToken", "answer"]);
            const { token, ticket, key } = unseal(attemptToken, current.uid, keys);
            return db.runTransaction(async (tx) => {
                const { enrollment, epoch } = assertReady(await context(tx, current, ticket.generation));
                const { activity, lesson } = proof(ticket, current, epoch);
                prerequisites(lesson, enrollment);
                const ref = current.attempts.doc(receiptKey(ticket));
                const receipt = (await tx.get(ref)).data();
                const now = clock();
                if (receipt?.status === "cancelled")
                    throw unavailable("cancelled");
                if (!receipt)
                    validateLifetime(ticket, now);
                else if (now >= ticket.expiresAt + retryRetentionMs)
                    throw unavailable("attempt_expired");
                const verdict = evaluate(activity, answer);
                const mac = signed("peerswap-learning-v2-response", JSON.stringify([token, verdict.canonical]), key);
                if (receipt) {
                    if (receipt.status !== "complete" || !(0, attempt_token_1.safeMacEqual)(receipt.answerMac, mac))
                        throw (0, environment_1.learningError)("already-exists", "replay");
                    return { ...receipt.ack, replayed: true };
                }
                const window = Math.floor(now / 60_000);
                const counter = current.limits.doc("submit");
                const count = quota((await tx.get(counter)).data(), ticket.generation, epoch, window, 12);
                const progress = enrollment.progress[lesson.id] ?? {};
                const evidence = { ...progress.evidence };
                const fresh = verdict.passed && !evidence[activity.id]?.passed;
                const criteria = verdict.criteria;
                if (!evidence[activity.id]?.passed)
                    evidence[activity.id] = { passed: verdict.passed, criteria };
                const masteryEarned = progress.masteryAt === undefined && masteredNow(lesson, evidence);
                const hasMastery = progress.masteryAt !== undefined || masteryEarned;
                const next = { ...progress, evidence, latestFailed: !verdict.passed, attempted: true };
                if (masteryEarned)
                    next.masteryAt = now;
                const xp = fresh && activity.purpose !== "knowledge"
                    ? await (0, xp_v2_1.awardXpV2)(tx, current.refs, ticket.generation, [
                        {
                            kind: activity.purpose,
                            identity: lesson.competencyId,
                            family: activity.familyId,
                            receipt: ref.id,
                            release: v2_pilot_1.pilot.id,
                            at: now,
                        },
                    ])
                    : undefined;
                const ack = {
                    outcome: verdict.passed ? "passed" : "retry",
                    criteria,
                    lessonId: lesson.id,
                    mastered: hasMastery,
                    masteryEarned,
                    ...(xp?.earned ? { xp } : {}),
                    replayed: false,
                };
                tx.set(counter, { generation: ticket.generation, epoch, window, count });
                tx.create(ref, {
                    status: "complete",
                    answerMac: mac,
                    ack,
                    retainUntil: firestore_1.Timestamp.fromMillis(ticket.expiresAt + retryRetentionMs),
                });
                tx.update(current.enrollment, { progress: { ...enrollment.progress, [lesson.id]: next } });
                return ack;
            });
        },
    };
}
//# sourceMappingURL=v2-service.js.map