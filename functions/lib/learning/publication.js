"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registry = exports.opaquePattern = exports.idPattern = exports.dayMs = exports.learningPolicy = void 0;
exports.buildRegistry = buildRegistry;
exports.canonicalAnswer = canonicalAnswer;
exports.grade = grade;
exports.advanceProgress = advanceProgress;
const node_crypto_1 = require("node:crypto");
const expanded_1 = require("./expanded");
const environment_1 = require("./environment");
exports.learningPolicy = {
    version: 1,
    attemptsPerActivity: 5,
    attemptsPerDay: 20,
    issuesPerMinute: 12,
    tokenMs: 15 * 60_000,
    receiptMs: 24 * 60 * 60_000,
    cleanupGraceMs: 60 * 60_000,
    recentAuthMs: 5 * 60_000,
};
exports.dayMs = 24 * 60 * 60_000;
exports.idPattern = /^[a-zA-Z0-9_-]{1,128}$/;
exports.opaquePattern = /^[a-f0-9]{32}$/;
// The private revision also salts the published digest against guesses of short answers.
// A change to a rubric requires new activity/evaluator versions and a new course release.
const authored = [
    ...expanded_1.expandedPublications,
    {
        id: "cpp-fundamentals-v1",
        courseId: "cpp-fundamentals",
        privateRevision: "PEERSWAP_PRIVATE_VERIFIED_RUBRIC_8B0509F534D64EA29CAF4CA6CD690613",
        activities: [
            {
                id: "stock-remaining",
                version: "stock-remaining-v1",
                lessonRevision: "stock-count-v1",
                evaluator: "stock-remaining-eval-v1",
                required: true,
                rubric: { kind: "output", expected: "16", allowTrailingLf: true },
            },
            {
                id: "restock-boundary",
                version: "restock-boundary-v1",
                lessonRevision: "stock-warning-v1",
                evaluator: "restock-boundary-eval-v1",
                required: true,
                rubric: {
                    kind: "single",
                    options: ["below", "at-or-below", "above"],
                    expected: ["at-or-below"],
                },
            },
        ],
    },
    {
        id: "interface-fundamentals-v1",
        courseId: "interface-fundamentals",
        privateRevision: "PEERSWAP_PRIVATE_VERIFIED_RUBRIC_9EDF9E59883D45898230452828A1F6D6",
        activities: [
            {
                id: "booking-hierarchy",
                version: "booking-hierarchy-v1",
                lessonRevision: "booking-action-v1",
                evaluator: "booking-hierarchy-eval-v1",
                required: true,
                rubric: { kind: "single", options: ["ok", "room", "close"], expected: ["room"] },
            },
            {
                id: "slot-recovery",
                version: "slot-recovery-v1",
                lessonRevision: "booking-errors-v1",
                evaluator: "slot-recovery-eval-v1",
                required: true,
                rubric: {
                    kind: "multiple",
                    options: ["clear", "keep", "explain"],
                    expected: ["keep", "explain"],
                },
            },
        ],
    },
    {
        id: "cpp-expenses-v2",
        courseId: "cpp-expenses",
        privateRevision: "PEERSWAP_PRIVATE_VERIFIED_RUBRIC_C0B7D1256A7B419AA222FB10DA2B5F2E",
        activities: [
            {
                id: "basket-total",
                version: "basket-total-v1",
                lessonRevision: "calculate-expense-v2",
                evaluator: "basket-total-eval-v1",
                required: true,
                rubric: { kind: "single", options: ["add", "product", "quotient"], expected: ["product"] },
            },
            {
                id: "ticket-output",
                version: "ticket-output-v1",
                lessonRevision: "calculate-expense-v2",
                evaluator: "ticket-output-eval-v1",
                required: true,
                rubric: { kind: "output", expected: "42000", allowTrailingLf: true },
            },
            {
                id: "budget-inputs",
                version: "budget-inputs-v1",
                lessonRevision: "calculate-expense-v2",
                evaluator: "budget-inputs-eval-v1",
                required: false,
                rubric: {
                    kind: "multiple",
                    options: ["unit-price", "quantity", "shop-name"],
                    expected: ["quantity", "unit-price"],
                },
            },
        ],
    },
    {
        id: "calculator-design-v2",
        courseId: "calculator-design",
        privateRevision: "PEERSWAP_PRIVATE_VERIFIED_RUBRIC_B5F3A12AC7AD4BBFAA3B9F421932E722",
        activities: [
            {
                id: "invoice-action",
                version: "invoice-action-v1",
                lessonRevision: "primary-action-v2",
                evaluator: "invoice-action-eval-v1",
                required: true,
                rubric: {
                    kind: "multiple",
                    options: ["visible-label", "equal-weight", "near-input"],
                    expected: ["near-input", "visible-label"],
                },
            },
        ],
    },
];
function buildRegistry(publications) {
    const versions = new Set();
    const evaluators = new Set();
    const ids = new Set();
    return new Map(publications.map((release) => {
        const required = release.activities.filter((activity) => activity.required).map((a) => a.id);
        const activityIds = new Set();
        if (!exports.idPattern.test(release.id) ||
            !exports.idPattern.test(release.courseId) ||
            !release.privateRevision ||
            ids.has(release.id) ||
            required.length < 1 ||
            release.activities.length > 64)
            throw new Error("Invalid private learning publication.");
        ids.add(release.id);
        for (const activity of release.activities) {
            if (![activity.id, activity.version, activity.lessonRevision, activity.evaluator].every((value) => exports.idPattern.test(value)) ||
                activityIds.has(activity.id) ||
                versions.has(activity.version) ||
                evaluators.has(activity.evaluator))
                throw new Error("Invalid private activity reference.");
            activityIds.add(activity.id);
            versions.add(activity.version);
            evaluators.add(activity.evaluator);
            const rubric = activity.rubric;
            if (rubric.kind === "output") {
                if (canonicalAnswer(activity, rubric.expected) !== rubric.expected)
                    throw new Error("Invalid private output rubric.");
            }
            else if (rubric.options.length < 2 ||
                rubric.options.length > 16 ||
                new Set(rubric.options).size !== rubric.options.length ||
                !rubric.options.every((option) => exports.idPattern.test(option)) ||
                rubric.expected.length < 1 ||
                (rubric.kind === "single" && rubric.expected.length !== 1) ||
                new Set(rubric.expected).size !== rubric.expected.length ||
                !rubric.expected.every((option) => rubric.options.includes(option)))
                throw new Error("Invalid private choice rubric.");
        }
        const digest = (0, node_crypto_1.createHash)("sha256")
            .update(JSON.stringify([environment_1.learningTarget.project, exports.learningPolicy.version, release]))
            .digest("hex");
        return [release.id, { ...release, required, digest }];
    }));
}
exports.registry = buildRegistry(authored);
function canonicalAnswer(activity, answer) {
    const bad = () => (0, environment_1.learningError)("invalid-argument", "answer");
    const rubric = activity.rubric;
    if (rubric.kind === "output") {
        if (typeof answer !== "string" || Buffer.byteLength(answer, "utf8") > 256)
            throw bad();
        let value = answer.normalize("NFC").replace(/\r\n/g, "\n");
        if (rubric.allowTrailingLf)
            value = value.replace(/\n$/, "");
        if (!/^[0-9]{1,12}$/.test(value))
            throw bad();
        return value;
    }
    if (rubric.kind === "single") {
        if (typeof answer !== "string" || !rubric.options.includes(answer))
            throw bad();
        return answer;
    }
    if (!Array.isArray(answer) ||
        answer.length < 1 ||
        answer.length > 16 ||
        new Set(answer).size !== answer.length ||
        !answer.every((value) => typeof value === "string" && rubric.options.includes(value)))
        throw bad();
    return [...answer].sort();
}
function grade(activity, canonical) {
    const rubric = activity.rubric;
    const expected = rubric.kind === "output"
        ? rubric.expected
        : rubric.kind === "single"
            ? rubric.expected[0]
            : [...rubric.expected].sort();
    const passed = JSON.stringify(canonical) === JSON.stringify(expected);
    return passed
        ? { outcome: "passed", feedbackKey: "verified_pass" }
        : { outcome: "retry", feedbackKey: "verified_retry" };
}
function advanceProgress(required, previous, activityId, passed) {
    const verifiedActivityIds = required.filter((id) => previous.includes(id) || (passed && activityId === id));
    return {
        verifiedActivityIds,
        complete: required.length > 0 && verifiedActivityIds.length === required.length,
    };
}
//# sourceMappingURL=publication.js.map