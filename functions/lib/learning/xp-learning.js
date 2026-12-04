"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.liveXp = liveXp;
exports.xpSnapshot = xpSnapshot;
exports.reconcileXp = reconcileXp;
exports.repairXpSummary = repairXpSummary;
const firestore_1 = require("firebase-admin/firestore");
const environment_1 = require("./environment");
const publication_1 = require("./publication");
const xp_curriculum_1 = require("./xp-curriculum");
const xp_ledger_1 = require("./xp-ledger");
const xp_policy_1 = require("./xp-policy");
const millis = (stamp) => (stamp instanceof firestore_1.Timestamp ? stamp.toMillis() : null);
const ready = (required, verified) => required.length > 0 && required.every((id) => verified.has(id));
function resultEvidence(activity, data, generation) {
    if (!data ||
        data.schemaVersion !== 1 ||
        data.generation !== generation ||
        data.activityId !== activity.id ||
        data.activityVersionId !== activity.version ||
        data.evaluatorVersionId !== activity.evaluator ||
        data.lessonRevisionId !== activity.lessonRevision ||
        !Number.isSafeInteger(data.attemptCount) ||
        data.attemptCount < 1 ||
        !["passed", "retry"].includes(data.bestOutcome))
        return null;
    return {
        passed: data.bestOutcome === "passed",
        at: millis(data.firstPassedAt),
        perfect: data.bestOutcome === "passed" && data.latestOutcome === "passed" && data.attemptCount === 1,
    };
}
function enrollmentEvidence(release, generation, data) {
    const values = data?.verifiedActivityIds;
    if (data?.schemaVersion !== 1 ||
        data.generation !== generation ||
        data.courseId !== release.courseId ||
        data.courseReleaseId !== release.id ||
        data.manifestDigest !== release.digest ||
        !Array.isArray(values) ||
        !["active", "completed"].includes(data.status) ||
        JSON.stringify(values) !== JSON.stringify(release.required.filter((id) => values.includes(id))))
        return null;
    const verified = new Set(values);
    return {
        verified,
        completed: data.status === "completed" && ready(release.required, verified),
        at: millis(data.completedAt),
    };
}
function siblingAssessment(release, identity) {
    const outline = (0, xp_curriculum_1.rewardCurriculum)(release);
    return release.activities.find((activity) => {
        const lesson = outline?.lessons.find((entry) => entry.revision === activity.lessonRevision);
        return lesson && (0, xp_curriculum_1.assessmentIdentity)(lesson.lesson, activity.id) === identity;
    });
}
async function liveXp(tx, refs, generation, release, activity, previous, beforeIds, afterIds, courseCompleted, now, activation) {
    const curriculum = (0, xp_curriculum_1.rewardCurriculum)(release);
    const lesson = curriculum?.lessons.find((entry) => entry.revision === activity.lessonRevision);
    if (!curriculum || !lesson || now < activation)
        return;
    const identity = (0, xp_curriculum_1.assessmentIdentity)(lesson.lesson, activity.id);
    const before = new Set(beforeIds);
    const after = new Set(afterIds);
    const firstPass = !previous?.firstPassedAt && previous?.bestOutcome !== "passed";
    const finalLesson = !ready(lesson.required, before) && ready(lesson.required, after);
    const sibling = (0, xp_curriculum_1.otherRewardRelease)(release);
    const siblingCheck = sibling && siblingAssessment(sibling, identity);
    let related = null;
    let siblingComplete = false;
    if (sibling && ((firstPass && siblingCheck) || courseCompleted)) {
        const siblingEnroll = refs.enrollments.doc(sibling.id);
        const [row, siblingResult] = await tx.getAll(siblingEnroll, ...(siblingCheck && firstPass
            ? [siblingEnroll.collection("results").doc(siblingCheck.id)]
            : []));
        const history = enrollmentEvidence(sibling, generation, row.data());
        if (history) {
            siblingComplete = history.completed;
            if (siblingCheck) {
                related = resultEvidence(siblingCheck, siblingResult?.data(), generation);
                if (history.verified.has(siblingCheck.id))
                    related = { passed: true, at: related?.at ?? null, perfect: false };
            }
        }
    }
    const source = {
        release: release.id,
        course: release.courseId,
        lesson: lesson.lesson,
        activity: activity.id,
        ...(lesson.module ? { module: lesson.module } : {}),
    };
    const candidates = [];
    if (firstPass && !related?.passed)
        candidates.push((0, xp_ledger_1.xpCandidate)("assessment", source, identity, now, false, !previous && !related));
    if (finalLesson && !related?.passed)
        candidates.push((0, xp_ledger_1.xpCandidate)("lesson", source, lesson.identity, now, false, false, curriculum.difficulty));
    if (lesson.module && finalLesson) {
        const required = curriculum.lessons
            .filter((entry) => entry.module === lesson.module)
            .flatMap((entry) => entry.required);
        if (!ready(required, before) && ready(required, after))
            candidates.push((0, xp_ledger_1.xpCandidate)("module", source, lesson.module, now, false));
    }
    if (courseCompleted && !siblingComplete)
        candidates.push((0, xp_ledger_1.xpCandidate)("course", source, release.courseId, now, false));
    return (0, xp_ledger_1.awardLearningXp)(tx, refs, generation, candidates, now);
}
function readCheckpoint(data, generation) {
    if (!data)
        return { cursor: "", done: false, skipped: 0, scanned: 0, nextAt: 0 };
    if (data.generation !== generation ||
        data.schemaVersion !== xp_ledger_1.xpSchema ||
        typeof data.cursor !== "string" ||
        typeof data.done !== "boolean" ||
        !(0, xp_policy_1.xpAmount)(data.skipped) ||
        !(0, xp_policy_1.xpAmount)(data.scanned) ||
        !Number.isSafeInteger(data.nextAt))
        throw (0, xp_ledger_1.xpFence)();
    return {
        cursor: data.cursor,
        done: data.done,
        skipped: data.skipped,
        scanned: data.scanned,
        nextAt: data.nextAt,
    };
}
async function xpSnapshot(tx, refs, generation) {
    const { summary, state } = (0, xp_ledger_1.xpRefs)(refs);
    const [balance, progress] = await tx.getAll(summary, state);
    const aggregate = (0, xp_ledger_1.readXpAggregate)(balance.data(), generation);
    const checkpoint = readCheckpoint(progress.data(), generation);
    return {
        lifetimeXp: aggregate.xp,
        eventCount: aggregate.count,
        reconciled: checkpoint.done,
        processed: checkpoint.scanned,
        skipped: checkpoint.skipped,
        policyVersion: xp_policy_1.xpPolicy.version,
    };
}
function beforeSibling(current, sibling, release, other) {
    if (!sibling?.passed)
        return true;
    if (current.at !== null && sibling.at !== null && current.at !== sibling.at)
        return current.at < sibling.at;
    if (current.at === null && sibling.at !== null)
        return false;
    if (current.at !== null && sibling.at === null)
        return true;
    return release < other;
}
async function reconcileXp(tx, refs, generation, now) {
    const store = (0, xp_ledger_1.xpRefs)(refs);
    const prior = readCheckpoint((await tx.get(store.state)).data(), generation);
    if (prior.done)
        return { reconciled: true, processed: prior.scanned, skipped: prior.skipped };
    if (now < prior.nextAt)
        throw (0, environment_1.learningError)("resource-exhausted", "xp_retry");
    const sorted = refs.enrollments.orderBy(firestore_1.FieldPath.documentId());
    const rows = await tx.get((prior.cursor ? sorted.startAfter(prior.cursor) : sorted).limit(2));
    const row = rows.docs[0];
    const candidates = [];
    let skipped = prior.skipped;
    if (row) {
        const release = publication_1.registry.get(row.id);
        const curriculum = release && (0, xp_curriculum_1.rewardCurriculum)(release);
        const enrollment = release && enrollmentEvidence(release, generation, row.data());
        if (!release || !curriculum || !enrollment)
            skipped++;
        else {
            const control = (await tx.get(refs.releases.doc(release.id))).data();
            if (control?.schemaVersion !== 1 ||
                control.manifestDigest !== release.digest ||
                !["published", "archived"].includes(control.status))
                skipped++;
            else {
                const sibling = (0, xp_curriculum_1.otherRewardRelease)(release);
                const relatedRef = sibling ? refs.enrollments.doc(sibling.id) : undefined;
                const related = sibling &&
                    relatedRef &&
                    enrollmentEvidence(sibling, generation, (await tx.get(relatedRef)).data());
                const [results, otherResults] = await Promise.all([
                    tx.get(row.ref.collection("results").limit(65)),
                    related && relatedRef ? tx.get(relatedRef.collection("results").limit(65)) : undefined,
                ]);
                if (results.size > 64 || (otherResults?.size ?? 0) > 64)
                    throw (0, xp_ledger_1.xpFence)();
                const data = new Map(results.docs.map((doc) => [doc.id, doc.data()]));
                const otherData = new Map(otherResults?.docs.map((doc) => [doc.id, doc.data()]));
                const times = new Map();
                const excludedLessons = new Set();
                for (const activity of release.activities) {
                    const lesson = curriculum.lessons.find((entry) => entry.revision === activity.lessonRevision);
                    const evidence = resultEvidence(activity, data.get(activity.id), generation);
                    const verified = enrollment.verified.has(activity.id);
                    if (!evidence?.passed && !verified) {
                        if (data.has(activity.id) && !evidence)
                            skipped++;
                        continue;
                    }
                    const proof = evidence?.passed ? evidence : { passed: true, at: null, perfect: false };
                    if (!evidence?.passed && verified)
                        skipped++;
                    times.set(activity.id, proof.at);
                    const identity = (0, xp_curriculum_1.assessmentIdentity)(lesson.lesson, activity.id);
                    const siblingCheck = sibling && siblingAssessment(sibling, identity);
                    const alternative = siblingCheck && related
                        ? resultEvidence(siblingCheck, otherData.get(siblingCheck.id), generation)
                        : null;
                    const otherProof = siblingCheck && related && related.verified.has(siblingCheck.id) && !alternative?.passed
                        ? { passed: true, at: null, perfect: false }
                        : alternative;
                    if (sibling && !beforeSibling(proof, otherProof, release.id, sibling.id)) {
                        if (activity.required)
                            excludedLessons.add(lesson.lesson);
                        continue;
                    }
                    const clearFirst = !otherProof ||
                        (otherProof.perfect &&
                            otherProof.at !== null &&
                            proof.at !== null &&
                            proof.at < otherProof.at);
                    if (evidence?.passed)
                        candidates.push((0, xp_ledger_1.xpCandidate)("assessment", {
                            release: release.id,
                            course: release.courseId,
                            lesson: lesson.lesson,
                            activity: activity.id,
                        }, identity, proof.at, true, proof.perfect && clearFirst));
                }
                const achieved = (ids) => ids.some((id) => times.get(id) == null)
                    ? null
                    : Math.max(...ids.map((id) => times.get(id)));
                const source = { release: release.id, course: release.courseId };
                for (const lesson of curriculum.lessons) {
                    if (ready(lesson.required, enrollment.verified) && !excludedLessons.has(lesson.lesson))
                        candidates.push((0, xp_ledger_1.xpCandidate)("lesson", { ...source, lesson: lesson.lesson }, lesson.identity, achieved(lesson.required), true, false, curriculum.difficulty));
                }
                for (const module of new Set(curriculum.lessons.map((entry) => entry.module).filter(Boolean))) {
                    const required = curriculum.lessons
                        .filter((entry) => entry.module === module)
                        .flatMap((entry) => entry.required);
                    if (ready(required, enrollment.verified))
                        candidates.push((0, xp_ledger_1.xpCandidate)("module", { ...source, module }, module, achieved(required), true));
                }
                if (enrollment.completed &&
                    (!related ||
                        !sibling ||
                        beforeSibling({ passed: true, at: enrollment.at, perfect: false }, { passed: related.completed, at: related.at, perfect: false }, release.id, sibling.id)))
                    candidates.push((0, xp_ledger_1.xpCandidate)("course", source, release.courseId, enrollment.at, true));
            }
        }
    }
    if (candidates.length > 140)
        throw (0, xp_ledger_1.xpFence)();
    await (0, xp_ledger_1.awardLearningXp)(tx, refs, generation, candidates, now);
    const next = {
        schemaVersion: xp_ledger_1.xpSchema,
        generation,
        cursor: row?.id ?? prior.cursor,
        done: rows.size < 2,
        skipped,
        scanned: prior.scanned + Number(Boolean(row)),
        nextAt: now + 750,
    };
    tx.set(store.state, next);
    return { reconciled: next.done, processed: next.scanned, skipped };
}
// A bounded owner-only repair reads the ledger directly. Weekly buckets remain atomic with their events.
async function repairXpSummary(tx, refs, generation, now) {
    const store = (0, xp_ledger_1.xpRefs)(refs);
    const lock = (await tx.get(store.repair)).data();
    if (lock && (lock.generation !== generation || now - lock.at < 60_000))
        throw (0, environment_1.learningError)("resource-exhausted", "xp_retry");
    const ledger = await tx.get(store.events.limit(301));
    if (ledger.size > 300)
        throw (0, xp_ledger_1.xpFence)();
    let xp = 0;
    let last = 0;
    for (const event of ledger.docs) {
        const data = event.data();
        if (data.schemaVersion !== xp_ledger_1.xpSchema ||
            data.generation !== generation ||
            !(0, xp_policy_1.xpAmount)(data.total) ||
            data.total > xp_policy_1.xpPolicy.maxEvent ||
            millis(data.awardedAt) === null)
            throw (0, xp_ledger_1.xpFence)();
        xp += data.total;
        last = Math.max(last, millis(data.awardedAt));
    }
    if (!(0, xp_policy_1.xpAmount)(xp))
        throw (0, xp_ledger_1.xpFence)();
    tx.set(store.repair, { generation, at: now });
    tx.set(store.summary, {
        schemaVersion: xp_ledger_1.xpSchema,
        generation,
        policyVersion: xp_policy_1.xpPolicy.version,
        xp,
        count: ledger.size,
        updatedAt: firestore_1.Timestamp.fromMillis(now),
        lastAwardAt: last ? firestore_1.Timestamp.fromMillis(last) : null,
    });
    return { lifetimeXp: xp, eventCount: ledger.size };
}
//# sourceMappingURL=xp-learning.js.map