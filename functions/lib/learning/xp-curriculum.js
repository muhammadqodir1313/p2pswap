"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.xpCurriculum = void 0;
exports.rewardCurriculum = rewardCurriculum;
exports.assessmentIdentity = assessmentIdentity;
exports.otherRewardRelease = otherRewardRelease;
const publication_1 = require("./publication");
// Reward eligibility is explicit for reviewed releases. Keep this independent of immutable grading digests.
exports.xpCurriculum = {
    "cpp-fundamentals-v2": {
        course: "cpp-fundamentals",
        difficulty: "beginner",
        groups: {
            "cpp-start": ["cpp-programming", "cpp-structure", "cpp-output", "cpp-types"],
            "cpp-expressions": ["cpp-input", "cpp-arithmetic", "cpp-precedence", "cpp-stock"],
            "cpp-decisions": ["cpp-comparisons", "cpp-boolean", "cpp-if-else", "cpp-boundary"],
            "cpp-collection": ["cpp-for", "cpp-while", "cpp-arrays", "cpp-strings"],
            "cpp-building": ["cpp-functions", "cpp-returns", "cpp-decomposition", "cpp-project"],
        },
    },
    "python-fundamentals-v1": {
        course: "python-fundamentals",
        difficulty: "beginner",
        groups: {
            "py-start": ["py-basics", "py-print", "py-variables", "py-types"],
            "py-data": ["py-input", "py-convert", "py-arithmetic", "py-format"],
            "py-decisions-module": ["py-compare", "py-boolean", "py-branch", "py-decisions"],
            "py-collections": ["py-for", "py-while", "py-lists", "py-dictionaries"],
            "py-building": ["py-functions", "py-returns", "py-combine", "py-project"],
        },
    },
    "web-fundamentals-v1": {
        course: "web-fundamentals",
        difficulty: "beginner",
        groups: {
            "html-foundations": ["web-pages", "web-document", "web-headings", "web-links-images"],
            "structured-content": ["web-lists", "web-tables", "web-semantic", "web-forms"],
            "css-foundations": ["web-selectors", "web-type-color", "web-box", "web-spacing"],
            layout: ["web-position", "web-flexbox", "web-grid", "web-responsive"],
            "web-project": ["web-accessibility", "web-components", "web-section", "web-landing"],
        },
    },
    "interface-fundamentals-v2": {
        course: "interface-fundamentals",
        difficulty: "beginner",
        groups: {
            "understanding-ui-ux": ["design-ui-ux", "design-user-needs", "design-diagnose"],
            "visual-hierarchy": ["design-booking-action", "design-typography", "design-spacing"],
            "color-components": ["design-contrast", "design-buttons", "design-consistency"],
            "interaction-recovery": ["design-states", "design-booking-errors", "design-keyboard-access"],
            "practical-design": ["design-user-flows", "design-wireframes", "design-redesign"],
        },
    },
    "sql-fundamentals-v1": {
        course: "sql-fundamentals",
        difficulty: "beginner",
        groups: {
            "relational-data": ["sql-databases", "sql-rows-columns", "sql-keys"],
            "reading-data": ["sql-select", "sql-where", "sql-order-limit"],
            aggregation: ["sql-conditions", "sql-aggregate", "sql-group-having"],
            relationships: ["sql-relationships", "sql-inner-join", "sql-left-join"],
            "query-project": ["sql-subqueries", "sql-filter-groups", "sql-analysis-project"],
        },
    },
    "marketing-fundamentals-v1": {
        course: "marketing-fundamentals",
        difficulty: "beginner",
        groups: {
            "marketing-foundations": [
                "marketing-digital-intro",
                "marketing-audience",
                "marketing-value-proposition",
            ],
            "customer-understanding": ["marketing-personas", "marketing-journeys", "marketing-funnels"],
            "channels-content": ["marketing-social", "marketing-content", "marketing-search-email"],
            measurement: ["marketing-kpis", "marketing-conversion-rate", "marketing-experiment"],
            "marketing-project": ["marketing-brief", "marketing-evaluate-results", "marketing-strategy"],
        },
    },
    "cpp-fundamentals-v1": {
        course: "cpp-fundamentals",
        difficulty: "beginner",
        groups: {
            values: ["stock-count"],
            decisions: ["stock-warning"],
        },
    },
    "interface-fundamentals-v1": {
        course: "interface-fundamentals",
        difficulty: "beginner",
        groups: {
            "first-impression": ["booking-action"],
            recovery: ["booking-errors"],
        },
    },
    "cpp-expenses-v2": {
        course: "cpp-expenses",
        difficulty: "beginner",
        groups: {
            "": [["calculate-expense", "calculate-expense-v2"]],
        },
    },
    "calculator-design-v2": {
        course: "calculator-design",
        difficulty: "beginner",
        groups: {
            "visual-hierarchy": [["primary-action", "primary-action-v2"]],
        },
    },
};
const equivalents = {
    "stock-count": ["cpp-stock", "cpp-stock-check"],
    "stock-warning": ["cpp-boundary", "cpp-boundary-check"],
    "booking-action": ["design-booking-action", "design-booking-action-check"],
    "booking-errors": ["design-booking-errors", "design-booking-errors-check"],
};
const legacyModuleAmbiguity = new Set(["cpp-fundamentals-v1", "interface-fundamentals-v1"]);
function outline(course) {
    return Object.entries(course.groups).flatMap(([module, lessons]) => lessons.map((entry) => {
        const [lesson, revision] = typeof entry === "string" ? [entry, entry + "-v1"] : entry;
        return { module, lesson, revision };
    }));
}
function rewardCurriculum(release) {
    const curriculum = exports.xpCurriculum[release.id];
    if (!curriculum || curriculum.course !== release.courseId)
        return null;
    const lessons = outline(curriculum);
    if (release.activities.some((activity) => !lessons.some((lesson) => lesson.revision === activity.lessonRevision)))
        throw new Error("XP curriculum does not cover the verified release");
    return {
        difficulty: curriculum.difficulty,
        lessons: lessons.map((lesson) => ({
            ...lesson,
            module: legacyModuleAmbiguity.has(release.id) ? "" : lesson.module,
            identity: equivalents[lesson.lesson]?.[0] ?? lesson.lesson,
            required: release.required.filter((id) => release.activities.find((activity) => activity.id === id)?.lessonRevision ===
                lesson.revision),
        })),
    };
}
function assessmentIdentity(lesson, activity) {
    return equivalents[lesson]?.[1] ?? activity;
}
function otherRewardRelease(release) {
    const sibling = release.id.endsWith("-v1") ? release.courseId + "-v2" : release.courseId + "-v1";
    return exports.xpCurriculum[sibling] ? publication_1.registry.get(sibling) : undefined;
}
//# sourceMappingURL=xp-curriculum.js.map