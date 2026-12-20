"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.opaqueId = void 0;
exports.actorOf = actorOf;
exports.eligibleProfile = eligibleProfile;
exports.learningRefs = learningRefs;
exports.readAccess = readAccess;
exports.readAccessWith = readAccessWith;
exports.createLearningService = createLearningService;
const node_crypto_1 = require("node:crypto");
const firestore_1 = require("firebase-admin/firestore");
const attempt_token_1 = require("./attempt-token");
const environment_1 = require("./environment");
const publication_1 = require("./publication");
const erase_1 = require("./erase");
const xp_learning_1 = require("./xp-learning");
const xp_v2_1 = require("./xp-v2");
const invalid = (reason = "input") => (0, environment_1.learningError)("invalid-argument", reason);
const denied = () => (0, environment_1.learningError)("permission-denied", "eligibility");
const closed = () => (0, environment_1.learningError)("failed-precondition", "generation");
const unavailable = () => (0, environment_1.learningError)("failed-precondition", "release");
const capped = () => (0, environment_1.learningError)("resource-exhausted", "quota");
const opaqueId = () => (0, node_crypto_1.randomBytes)(16).toString("hex");
exports.opaqueId = opaqueId;
/** `requirePilot` is false only for Classroom (CLAIMS_PLAN.md option 3). */
function actorOf(auth, requirePilot = true) {
    if (!auth)
        throw (0, environment_1.learningError)("unauthenticated", "identity");
    const token = auth.token;
    if (!publication_1.idPattern.test(auth.uid) ||
        token.sub !== auth.uid ||
        token.aud !== environment_1.learningProject ||
        token.iss !== `https://securetoken.google.com/${environment_1.learningProject}` ||
        (requirePilot && token.learningPilot !== true) ||
        !token.firebase ||
        !["password", "google.com", "custom"].includes(token.firebase.sign_in_provider) ||
        "tenant" in token.firebase)
        throw denied();
    return auth;
}
function eligibleProfile(data, uid) {
    return (data?.id === uid &&
        data.is_active === true &&
        data.is_demo !== true &&
        [undefined, "completed", "skipped"].includes(data.onboarding_status));
}
function input(raw, fields) {
    if (!raw ||
        typeof raw !== "object" ||
        Array.isArray(raw) ||
        Object.keys(raw).length !== fields.length ||
        !fields.every((key) => Object.prototype.hasOwnProperty.call(raw, key)) ||
        Buffer.byteLength(JSON.stringify(raw), "utf8") > 4096)
        throw invalid();
    return raw;
}
function id(raw, pattern = publication_1.idPattern) {
    if (typeof raw !== "string" || !pattern.test(raw))
        throw invalid();
    return raw;
}
function releaseFor(raw) {
    const release = publication_1.registry.get(id(raw));
    if (!release)
        throw unavailable();
    return release;
}
function publicationState(release, data) {
    if (data?.schemaVersion !== 1 || data.manifestDigest !== release.digest)
        return null;
    const status = data.status;
    return status === "published" || status === "archived" || status === "withdrawn" ? status : null;
}
function requireEnrollment(release, generation, data) {
    if (!data ||
        data.schemaVersion !== 1 ||
        data.generation !== generation ||
        data.courseId !== release.courseId ||
        data.courseReleaseId !== release.id ||
        data.manifestDigest !== release.digest ||
        !(data.enrolledAt instanceof firestore_1.Timestamp) ||
        (data.completedAt !== null && !(data.completedAt instanceof firestore_1.Timestamp)) ||
        !Array.isArray(data.verifiedActivityIds) ||
        JSON.stringify(data.verifiedActivityIds) !==
            JSON.stringify(release.required.filter((activityId) => data.verifiedActivityIds.includes(activityId))))
        throw (0, environment_1.learningError)("failed-precondition", "enrollment");
    return data;
}
function learningRefs(db, uid) {
    const profile = db.collection("profiles").doc(uid);
    return {
        profile,
        lifecycle: db.collection("learning_lifecycle").doc(uid),
        enrollments: profile.collection("learning_enrollments"),
        attempts: profile.collection("learning_attempts"),
        limits: profile.collection("learning_limits"),
        releases: db.collection("learning_releases"),
    };
}
async function readAccess(tx, refs, uid) {
    return (await readAccessWith(tx, refs, uid))[0];
}
/** readAccess plus more documents in the same round trip (the host is far from Firestore). */
async function readAccessWith(tx, refs, uid, ...more) {
    const [profile, lifecycle, ...rest] = await tx.getAll(refs.profile, refs.lifecycle, ...more);
    return [accessOf(profile, lifecycle, uid), rest];
}
function accessOf(profile, lifecycle, uid) {
    if (!eligibleProfile(profile.data(), uid))
        throw denied();
    if (!lifecycle.exists)
        return null;
    const state = lifecycle.data();
    if (state.schemaVersion !== 1 ||
        typeof state.generation !== "string" ||
        !publication_1.opaquePattern.test(state.generation))
        throw closed();
    return state;
}
function active(access, generation) {
    if (access?.state !== "active" || access.generation !== generation)
        throw closed();
}
function countFor(data, generation, windowStart) {
    if (!data)
        return 0;
    if (data.schemaVersion !== 1 ||
        data.generation !== generation ||
        !Number.isSafeInteger(data.count) ||
        data.count < 0 ||
        data.windowStart !== windowStart)
        throw closed();
    return data.count;
}
function createLearningService(db, keys, options = {}) {
    const clock = options.clock ?? Date.now;
    const identity = (request) => {
        const actor = actorOf(request.auth);
        return { actor, refs: learningRefs(db, actor.uid) };
    };
    const getSession = async (request) => {
        const { actor, refs } = identity(request);
        input(request.data, []);
        const releases = [...publication_1.registry.values()];
        const releaseRefs = releases.map((release) => refs.releases.doc(release.id));
        const expiredBy = (now) => [refs.attempts, refs.limits].map((collection) => collection.where("expiresAt", "<=", now).limit(20));
        const replayOver = (access, now) => access?.lastErase?.replayUntil instanceof firestore_1.Timestamp &&
            access.lastErase.replayUntil.toMillis() <= now.toMillis();
        const session = (generation, control) => ({
            state: "active",
            generation,
            releases: Object.fromEntries(releases.map((release, i) => [release.id, publicationState(release, control[i].data())])),
            attemptsPerActivity: publication_1.learningPolicy.attemptsPerActivity,
        });
        // A returning learner with nothing to clean up needs no transaction: one parallel round trip.
        const seen = firestore_1.Timestamp.fromMillis(clock());
        const [[profile, lifecycle, ...seenControl], ...seenExpired] = await Promise.all([
            db.getAll(refs.profile, refs.lifecycle, ...releaseRefs),
            ...expiredBy(seen).map((query) => query.get()),
        ]);
        const seenAccess = accessOf(profile, lifecycle, actor.uid);
        if (seenAccess?.state === "erasing")
            return { state: "erasing", generation: seenAccess.generation };
        if (seenAccess?.state === "active" &&
            seenExpired.every((page) => page.empty) &&
            !replayOver(seenAccess, seen))
            return session(seenAccess.generation, seenControl);
        return db.runTransaction(async (tx) => {
            const [access, control] = await readAccessWith(tx, refs, actor.uid, ...releaseRefs);
            if (access?.state === "erasing")
                return { state: "erasing", generation: access.generation };
            if (access && access.state !== "active")
                throw closed();
            const generation = access?.generation ?? (0, exports.opaqueId)();
            const now = firestore_1.Timestamp.fromMillis(clock());
            if (access) {
                const expired = await Promise.all(expiredBy(now).map((query) => tx.get(query)));
                for (const page of expired)
                    for (const doc of page.docs)
                        tx.delete(doc.ref);
                if (replayOver(access, now)) {
                    tx.update(refs.lifecycle, { lastErase: firestore_1.FieldValue.delete() });
                }
            }
            else {
                tx.create(refs.lifecycle, {
                    schemaVersion: 1,
                    state: "active",
                    generation,
                    updatedAt: now,
                });
            }
            return session(generation, control);
        });
    };
    const enroll = (request) => {
        const { actor, refs } = identity(request);
        const data = input(request.data, ["generation", "courseReleaseId"]);
        const generation = id(data.generation, publication_1.opaquePattern);
        const release = releaseFor(data.courseReleaseId);
        const target = refs.enrollments.doc(release.id);
        return db.runTransaction(async (tx) => {
            const [access, [enrolled, control]] = await readAccessWith(tx, refs, actor.uid, target, refs.releases.doc(release.id));
            active(access, generation);
            if (enrolled.exists) {
                const current = requireEnrollment(release, generation, enrolled.data());
                return { courseReleaseId: release.id, enrolledAt: current.enrolledAt.toMillis() };
            }
            if (publicationState(release, control.data()) !== "published")
                throw unavailable();
            const now = firestore_1.Timestamp.fromMillis(clock());
            tx.create(target, {
                schemaVersion: 1,
                generation,
                courseId: release.courseId,
                courseReleaseId: release.id,
                manifestDigest: release.digest,
                status: "active",
                verifiedActivityIds: [],
                enrolledAt: now,
                updatedAt: now,
                completedAt: null,
            });
            return { courseReleaseId: release.id, enrolledAt: now.toMillis() };
        });
    };
    const begin = async (request) => {
        const { actor, refs } = identity(request);
        const data = input(request.data, [
            "generation",
            "courseReleaseId",
            "activityId",
            "activityVersionId",
            "lessonRevisionId",
        ]);
        const generation = id(data.generation, publication_1.opaquePattern);
        const release = releaseFor(data.courseReleaseId);
        const activity = release.activities.find((candidate) => candidate.id === data.activityId);
        if (!activity ||
            activity.version !== data.activityVersionId ||
            activity.lessonRevision !== data.lessonRevisionId)
            throw unavailable();
        const target = refs.enrollments.doc(release.id);
        const { until, nonce } = await db.runTransaction(async (tx) => {
            const now = clock();
            const minute = Math.floor(now / 60_000);
            const limiter = refs.limits.doc(`issue-${minute}`);
            const [access, [enrolled, control, issue]] = await readAccessWith(tx, refs, actor.uid, target, refs.releases.doc(release.id), limiter);
            active(access, generation);
            requireEnrollment(release, generation, enrolled.data());
            const status = publicationState(release, control.data());
            if (status !== "published" && status !== "archived")
                throw unavailable();
            const used = countFor(issue.data(), generation, minute);
            if (used >= publication_1.learningPolicy.issuesPerMinute)
                throw capped();
            tx.set(limiter, {
                schemaVersion: 1,
                generation,
                windowStart: minute,
                count: used + 1,
                expiresAt: firestore_1.Timestamp.fromMillis((minute + 1) * 60_000 + publication_1.learningPolicy.cleanupGraceMs),
            });
            return { until: now + publication_1.learningPolicy.tokenMs, nonce: (0, exports.opaqueId)() };
        });
        return {
            attemptToken: (0, attempt_token_1.signAttempt)({
                uid: actor.uid,
                generation,
                nonce,
                courseReleaseId: release.id,
                digest: release.digest,
                activityId: activity.id,
                activityVersionId: activity.version,
                lessonRevisionId: activity.lessonRevision,
                evaluatorVersionId: activity.evaluator,
                until,
            }, keys),
            expiresAt: until,
        };
    };
    const submit = (request) => {
        const { actor, refs } = identity(request);
        const raw = input(request.data, ["attemptToken", "answer"]);
        const { ticket, kid, key } = (0, attempt_token_1.readAttempt)(raw.attemptToken, actor.uid, clock(), keys);
        const release = releaseFor(ticket.courseReleaseId);
        const activity = release.activities.find((candidate) => candidate.id === ticket.activityId);
        if (release.digest !== ticket.digest ||
            !activity ||
            activity.version !== ticket.activityVersionId ||
            activity.lessonRevision !== ticket.lessonRevisionId ||
            activity.evaluator !== ticket.evaluatorVersionId)
            throw unavailable();
        const canonical = (0, publication_1.canonicalAnswer)(activity, raw.answer);
        const payloadMac = (0, attempt_token_1.answerMac)(raw.attemptToken, canonical, key);
        const attemptId = (0, attempt_token_1.receiptId)(ticket);
        const receipt = refs.attempts.doc(attemptId);
        const target = refs.enrollments.doc(release.id);
        const result = target.collection("results").doc(activity.id);
        return db.runTransaction(async (tx) => {
            const generation = ticket.generation;
            const day = Math.floor(clock() / publication_1.dayMs);
            const quota = refs.limits.doc(`submit-${day}`);
            const [access, [enrolled, control, prior, existing, quotaDoc]] = await readAccessWith(tx, refs, actor.uid, target, refs.releases.doc(release.id), receipt, result, quota);
            active(access, generation);
            const enrollment = requireEnrollment(release, generation, enrolled.data());
            (0, attempt_token_1.requireLiveAttempt)(ticket.until, clock());
            if (prior.exists) {
                if (!(0, attempt_token_1.safeMacEqual)(prior.get("payloadMac"), payloadMac))
                    throw invalid("nonce_reuse");
                if (prior.get("schemaVersion") !== 1 ||
                    prior.get("keyId") !== kid ||
                    prior.get("generation") !== generation ||
                    prior.get("courseReleaseId") !== release.id ||
                    prior.get("activityVersionId") !== activity.version)
                    throw closed();
                return readAcknowledgement(prior.get("ack"), attemptId);
            }
            const status = publicationState(release, control.data());
            if (status !== "published" && status !== "archived")
                throw unavailable();
            const now = clock();
            (0, attempt_token_1.requireLiveAttempt)(ticket.until, now);
            if (day !== Math.floor(now / publication_1.dayMs))
                throw (0, environment_1.learningError)("aborted", "retry");
            const previous = existing.data();
            if (previous &&
                (previous.schemaVersion !== 1 ||
                    previous.generation !== generation ||
                    previous.activityVersionId !== activity.version ||
                    previous.evaluatorVersionId !== activity.evaluator ||
                    previous.lessonRevisionId !== activity.lessonRevision ||
                    !Number.isSafeInteger(previous.attemptCount) ||
                    previous.attemptCount < 1 ||
                    (previous.firstPassedAt !== null && !(previous.firstPassedAt instanceof firestore_1.Timestamp))))
                throw closed();
            const attemptNumber = (previous?.attemptCount ?? 0) + 1;
            const used = countFor(quotaDoc.data(), generation, day);
            if (attemptNumber > publication_1.learningPolicy.attemptsPerActivity ||
                used >= publication_1.learningPolicy.attemptsPerDay)
                throw capped();
            const graded = (0, publication_1.grade)(activity, canonical);
            const at = firestore_1.Timestamp.fromMillis(now);
            const firstPassedAt = previous?.firstPassedAt ?? (graded.outcome === "passed" ? at : null);
            const progress = (0, publication_1.advanceProgress)(release.required, enrollment.verifiedActivityIds, activity.id, graded.outcome === "passed");
            const completedAt = enrollment.completedAt ?? (progress.complete ? at : null);
            const ack = {
                attemptId,
                ...graded,
                attemptNumber,
                firstPassedAt: firstPassedAt?.toMillis() ?? null,
                completedAt: completedAt?.toMillis() ?? null,
            };
            const xp = graded.outcome === "passed" &&
                options.xpActivation !== undefined &&
                !(await (0, xp_v2_1.readRewardEpoch)(tx, refs))
                ? await (0, xp_learning_1.liveXp)(tx, refs, generation, release, activity, previous, enrollment.verifiedActivityIds, progress.verifiedActivityIds, enrollment.verifiedActivityIds.length < release.required.length && progress.complete, now, options.xpActivation)
                : undefined;
            tx.create(receipt, {
                schemaVersion: 1,
                generation,
                courseReleaseId: release.id,
                activityVersionId: activity.version,
                payloadMac,
                keyId: kid,
                ack,
                createdAt: at,
                expiresAt: firestore_1.Timestamp.fromMillis(Math.max(now + publication_1.learningPolicy.receiptMs, ticket.until + publication_1.learningPolicy.cleanupGraceMs)),
            });
            tx.set(quota, {
                schemaVersion: 1,
                generation,
                windowStart: day,
                count: used + 1,
                expiresAt: firestore_1.Timestamp.fromMillis((day + 1) * publication_1.dayMs + publication_1.learningPolicy.cleanupGraceMs),
            });
            tx.set(result, {
                schemaVersion: 1,
                generation,
                activityId: activity.id,
                activityVersionId: activity.version,
                evaluatorVersionId: activity.evaluator,
                lessonRevisionId: activity.lessonRevision,
                attemptCount: attemptNumber,
                latestOutcome: graded.outcome,
                bestOutcome: firstPassedAt ? "passed" : "retry",
                lastVerifiedAt: at,
                firstPassedAt,
            });
            tx.update(target, {
                verifiedActivityIds: progress.verifiedActivityIds,
                status: completedAt ? "completed" : "active",
                updatedAt: at,
                completedAt,
            });
            return xp ? { ...ack, xp } : ack;
        });
    };
    const erase = (request) => {
        const { actor, refs } = identity(request);
        const { generation: raw } = input(request.data, ["generation"]);
        return (0, erase_1.learningErase)({
            db,
            refs,
            generation: id(raw, publication_1.opaquePattern),
            authSeconds: actor.token.auth_time,
            readAccess: (tx) => readAccess(tx, refs, actor.uid),
            newId: exports.opaqueId,
            clock,
            beforeBatch: options.beforeEraseBatch,
        });
    };
    function xpOperation(operation) {
        return (request) => {
            const { actor, refs } = identity(request);
            const generation = id(input(request.data, ["generation"]).generation, publication_1.opaquePattern);
            const now = clock();
            if (options.xpActivation === undefined || now < options.xpActivation)
                throw (0, environment_1.learningError)("failed-precondition", "xp_disabled");
            return db.runTransaction(async (tx) => {
                active(await readAccess(tx, refs, actor.uid), generation);
                if (await (0, xp_v2_1.readRewardEpoch)(tx, refs))
                    throw (0, environment_1.learningError)("failed-precondition", "xp_disabled");
                return operation(tx, refs, generation, now);
            });
        };
    }
    return {
        getSession,
        enroll,
        begin,
        submit,
        erase,
        getXp: xpOperation(xp_learning_1.xpSnapshot),
        reconcileXp: xpOperation(xp_learning_1.reconcileXp),
        repairXp: xpOperation(xp_learning_1.repairXpSummary),
    };
}
function readAcknowledgement(raw, attemptId) {
    if (!raw ||
        raw.attemptId !== attemptId ||
        !Number.isSafeInteger(raw.attemptNumber) ||
        raw.attemptNumber < 1 ||
        ![raw.firstPassedAt, raw.completedAt].every((value) => value === null || Number.isSafeInteger(value)))
        throw closed();
    const values = {
        attemptId,
        attemptNumber: raw.attemptNumber,
        firstPassedAt: raw.firstPassedAt,
        completedAt: raw.completedAt,
    };
    if (raw.outcome === "passed" && raw.feedbackKey === "verified_pass")
        return { ...values, outcome: "passed", feedbackKey: "verified_pass" };
    if (raw.outcome === "retry" && raw.feedbackKey === "verified_retry")
        return { ...values, outcome: "retry", feedbackKey: "verified_retry" };
    throw closed();
}
//# sourceMappingURL=service.js.map