import assert from "node:assert/strict";
import { test } from "node:test";
import {
  catalog,
  courseForLesson,
  findPaths,
  loadLesson,
  pathCourses,
} from "../src/features/learning/content/catalog.ts";
import { curriculum } from "../src/features/learning/content/expanded/inventory.ts";
import { chapterPractice } from "../src/features/learning/content/expanded/practice.ts";
import { courseLessons } from "../src/features/learning/content/schema.ts";
import {
  deriveJourney,
  journeyLane,
  journeyModules,
} from "../src/features/learning/journey-model.ts";
import {
  lessonAssessments,
  lessonProgress,
  verifiedRelease,
} from "../src/features/learning/persistence/publication.ts";
import { localPracticeAdapter } from "../src/features/learning/activities/attempt.ts";
import {
  activityDefinitionSchema,
  parsePracticePublication,
  normalizeAnswer,
} from "../src/features/learning/activities/schema.ts";
import {
  learningOrigins,
  readLearningPeerSearch,
  learningPeerSkills,
} from "../src/lib/learning-peer-skill.ts";
import { filterDirectory } from "../src/lib/discovery.ts";
import { cppAnswers } from "../functions/src/learning/expanded/cpp.ts";
import { pythonAnswers } from "../functions/src/learning/expanded/python.ts";
import { webAnswers } from "../functions/src/learning/expanded/web.ts";
import { designAnswers } from "../functions/src/learning/expanded/design.ts";
import { sqlAnswers } from "../functions/src/learning/expanded/sql.ts";
import { marketingAnswers } from "../functions/src/learning/expanded/marketing.ts";
import { networksAnswers } from "../functions/src/learning/expanded/networks.ts";
import { dsaAnswers } from "../functions/src/learning/expanded/dsa.ts";
import { promptAnswers } from "../functions/src/learning/expanded/prompt.ts";
import { pmAnswers } from "../functions/src/learning/expanded/pm.ts";
import { cyberAnswers } from "../functions/src/learning/expanded/cyber.ts";
import { physicsAnswers } from "../functions/src/learning/expanded/physics.ts";
import { chemistryAnswers } from "../functions/src/learning/expanded/chemistry.ts";

const required = [
  ["cpp", "cpp-foundations", "cpp-fundamentals-v2", 20, cppAnswers],
  ["python", "python-foundations", "python-fundamentals-v1", 20, pythonAnswers],
  ["web", "web-foundations", "web-fundamentals-v1", 20, webAnswers],
  ["design", "design-foundations", "interface-fundamentals-v2", 15, designAnswers],
  ["sql", "sql-foundations", "sql-fundamentals-v1", 15, sqlAnswers],
  ["marketing", "marketing-foundations", "marketing-fundamentals-v1", 15, marketingAnswers],
  ["networks", "networks-foundations", "networks-fundamentals-v2", 20, networksAnswers],
  ["dsa", "dsa-foundations", "dsa-fundamentals-v1", 15, dsaAnswers],
  ["prompt", "prompt-foundations", "prompt-fundamentals-v1", 15, promptAnswers],
  ["pm", "pm-foundations", "pm-fundamentals-v1", 15, pmAnswers],
  ["cyber", "cyber-foundations", "cyber-fundamentals-v1", 15, cyberAnswers],
  ["physics", "physics-foundations", "physics-fundamentals-v1", 15, physicsAnswers],
  ["chemistry", "chemistry-foundations", "chemistry-fundamentals-v1", 15, chemistryAnswers],
];
const sections = ["objective-copy", "explanation", "worked-example", "task", "summary"];
const placeholders = /lorem ipsum|coming soon|placeholder text|tarjima kerak|tez orada|TODO/i;
const copy = (value) => JSON.stringify(value);

test("every expanded discipline connects substantive bilingual content and exactly one verified check per lesson", async () => {
  assert.ok(catalog.success);
  const manifest = catalog.data;
  const lessonIds = new Set();
  const sectionBodies = new Set();
  for (const [discipline, pathId, releaseId, count, answers] of required) {
    const path = findPaths(manifest, {}).find((candidate) => candidate.pathId === pathId);
    assert.ok(path, pathId);
    assert.ok(path.title.en && path.title.uz);
    const [course] = pathCourses(manifest, path);
    assert.equal(course.releaseId, releaseId);
    assert.deepEqual(
      course.outline.map((module) => module.children.length),
      curriculum[discipline].map((module) => module.lessons.length),
    );
    assert.equal(
      course.outline.reduce((sum, module) => sum + module.children.length, 0),
      count,
    );
    assert.equal(
      course.estimatedMinutes,
      curriculum[discipline]
        .flatMap((module) => module.lessons)
        .reduce((sum, lesson) => sum + lesson.minutes, 0),
    );
    assert.ok(learningOrigins.includes(pathId));
    assert.ok(course.skillIds.every((skill) => Object.hasOwn(learningPeerSkills, skill)));
    const lessons = courseLessons(course);
    const checkRefs = verifiedRelease(releaseId).activities;
    assert.equal(lessons.length, count);
    assert.equal(checkRefs.length, count);
    assert.deepEqual(Object.keys(answers).sort(), lessons.map((lesson) => lesson.id).sort());
    assert.equal(new Set(Object.values(answers)).size, 3);
    for (const reference of lessons) {
      assert.ok(!lessonIds.has(reference.id));
      lessonIds.add(reference.id);
      assert.ok(reference.title.uz && reference.title.en);
      const lesson = await loadLesson(reference.revisionId);
      for (const language of ["uz", "en"]) {
        const body = lesson.locales[language];
        assert.ok(body, reference.id + " " + language);
        assert.ok(sections.every((section) => body.some((block) => block.id === section)));
        assert.doesNotMatch(copy(body), placeholders);
        const explanation = body.find((block) => block.id === "explanation").text;
        assert.ok(explanation.trim(), reference.id);
        assert.ok(!sectionBodies.has(explanation), reference.id + " duplicate explanation");
        sectionBodies.add(explanation);
      }
      const [assessment] = lessonAssessments(releaseId, reference.revisionId, lesson.assessment);
      assert.ok(assessment?.required && assessment.prompt && assessment.promptEn, reference.id);
      assert.ok(assessment.success.uz && assessment.success.en);
      assert.ok(
        !Object.hasOwn(assessment, "rubric") &&
          !Object.hasOwn(assessment, "expected") &&
          !Object.hasOwn(assessment, "evaluator"),
      );
      for (const key of ["label", "labelEn"])
        assert.equal(
          new Set(assessment.options.map((option) => option[key])).size,
          3,
          reference.id,
        );
      assert.ok(assessment.options.some((option) => option.id === answers[reference.id]));
    }
  }
  assert.equal(lessonIds.size, 215);
  for (const lesson of Object.keys(chapterPractice)) assert.ok(lessonIds.has(lesson), lesson);
});

test("journey preserves module sequence, loose lessons and nested sections across courses", () => {
  assert.ok(catalog.success);
  const course = catalog.data.courses.find((entry) => entry.releaseId === "cpp-fundamentals-v2");
  const [a, b, c, d] = courseLessons(course);
  const irregular = {
    ...course,
    releaseId: "example-v1",
    outline: [
      a,
      b,
      {
        type: "section",
        id: "section-example",
        title: { uz: "Bo‘lim" },
        children: [{ type: "chapter", id: "chapter-example", title: { uz: "Bob" }, children: [c] }],
      },
      d,
    ],
  };
  assert.deepEqual(
    journeyModules(irregular).map((module) => module.lessons.map(({ id }) => id)),
    [[a.id, b.id], [c.id], [d.id]],
  );
  assert.deepEqual(
    Array.from({ length: 8 }, (_, index) => journeyLane(index)),
    [0, 1, 0, -1, 0, 1, 0, -1],
  );
  const sample = catalog.data.paths.find((entry) => entry.pathId === "expense-calculator");
  assert.equal(deriveJourney(pathCourses(catalog.data, sample), []).courseRows.length, 2);
  for (const [, , release, count] of required) {
    const expanded = catalog.data.courses.find((candidate) => candidate.releaseId === release);
    const modules = journeyModules(expanded);
    // Networks v2 added a sixth module (switching and routing).
    assert.equal(modules.length, release === "networks-fundamentals-v2" ? 6 : 5);
    assert.equal(modules.flatMap((module) => module.lessons).length, count);
    assert.deepEqual(
      modules.flatMap((module) => module.lessons),
      courseLessons(expanded),
    );
  }
});

test("journey derives verified, next, module, completion and fail-closed states", () => {
  assert.ok(catalog.success);
  const course = catalog.data.courses.find((entry) => entry.releaseId === "cpp-fundamentals-v2");
  const activities = verifiedRelease(course.releaseId).activities;
  const started = (passed = [], status = "active", publication = "published") => ({
    state: "known",
    publication,
    enrollment: { status, verifiedActivityIds: passed },
  });
  const path = (source) => deriveJourney([course], [source]);
  assert.equal(
    path({ state: "known", publication: "published", enrollment: null }).primary.action,
    "start",
  );
  const second = path(started([activities[1].id]));
  assert.equal(second.primary.lesson.id, activities[0].lessonId);
  assert.equal(second.primary.action, "resume");
  assert.deepEqual(
    second.courseRows[0].modules[0].nodes.slice(0, 2).map(({ state }) => state),
    ["available", "verified"],
  );
  assert.equal(second.courseRows[0].modules[0].complete, false);
  const all = activities.map(({ id }) => id);
  assert.equal(path(started(all.slice(0, 4))).courseRows[0].modules[0].complete, true);
  assert.equal(path(started(all, "completed")).primary.action, "review");
  assert.equal(
    path(started([], "active", "withdrawn")).courseRows[0].modules[0].nodes[0].state,
    "unavailable",
  );
  assert.equal(path(started([], "active", "archived")).recommended, undefined);
  const unknown = path({ ...started(all), state: "unavailable" });
  assert.equal(unknown.recommended, undefined);
  assert.equal(unknown.verified, null);
  assert.equal(unknown.courseRows[0].modules[0].nodes[0].state, "unknown");
});

test("archived foundation links and progress remain pinned across expansion", () => {
  assert.ok(catalog.success);
  for (const [course, oldLesson, oldPasses, newVersion] of [
    [
      "cpp-fundamentals",
      "stock-count",
      ["stock-remaining", "restock-boundary"],
      "cpp-fundamentals-v2",
    ],
    [
      "interface-fundamentals",
      "booking-action",
      ["booking-hierarchy", "slot-recovery"],
      "interface-fundamentals-v2",
    ],
  ]) {
    const legacy = courseForLesson(catalog.data, course, oldLesson);
    assert.equal(legacy?.releaseId, course + "-v1");
    assert.equal(legacy?.status, "archived");
    assert.equal(lessonProgress(legacy.releaseId, oldPasses).completed.size, 2);
    assert.equal(lessonProgress(newVersion, oldPasses).completed.size, 0);
    assert.equal(courseForLesson(catalog.data, course, oldLesson, newVersion), undefined);
  }
});

test("advanced practice validates text and exact order without evaluating input", async () => {
  const ordered = chapterPractice["web-document"];
  const { activity, rule } = ordered;
  const evaluate = localPracticeAdapter(rule, "en");
  for (const malformed of [
    [],
    ["type", "head"],
    ["type", "head", "head"],
    ["type", "<script>", "body"],
  ]) {
    assert.equal(normalizeAnswer(activity.answer, malformed), undefined);
  }
  const right = normalizeAnswer(activity.answer, ["type", "head", "body"]);
  assert.equal((await evaluate(activity, right)).result, "correct");
  const wrong = normalizeAnswer(activity.answer, ["body", "head", "type"]);
  assert.equal((await evaluate(activity, wrong)).result, "incorrect");
  assert.equal(
    activityDefinitionSchema.safeParse({
      ...activity,
      answer: { ...activity.answer, format: "execute" },
    }).success,
    false,
  );
  assert.throws(() =>
    parsePracticePublication(
      [activity.versionId],
      [activity],
      [{ ...rule, match: ["head", "head", "body"] }],
    ),
  );
  const py = chapterPractice["py-returns"].activity.answer;
  const sql = chapterPractice["sql-where"].activity.answer;
  assert.equal(normalizeAnswer(py, " return "), "return");
  assert.equal(normalizeAnswer(py, "Return"), "Return");
  assert.equal(normalizeAnswer(sql, " WHERE "), "where");
  for (const invalid of ["", " ", "return()", "return\nwhere", "x".repeat(81), "<script>"]) {
    assert.equal(normalizeAnswer(py, invalid), undefined);
  }
});

test("Learning skill presets preserve directory eligibility and reject unsafe return destinations", () => {
  assert.deepEqual(readLearningPeerSearch({ skill: "sql", from: "sql-foundations" }), {
    skill: "sql",
    from: "sql-foundations",
  });
  for (const from of [
    "//example.test",
    "https://example.test",
    "sql-foundations/../../",
    "/dashboard",
  ]) {
    assert.deepEqual(readLearningPeerSearch({ skill: "sql", from }), { skill: "sql" });
  }
  assert.deepEqual(readLearningPeerSearch({ skill: "constructor", from: "sql-foundations" }), {});
  const peer = {
    id: "mentor",
    teach: ["UI/UX Dizayn"],
    spokenLanguages: ["English"],
    offeredLevels: { "UI/UX Dizayn": "advanced" },
    is_active: true,
    is_demo: false,
  };
  const filters = {
    skill: "UI/UX Design",
    aliases: ["ui/ux dizayn"],
    level: "advanced",
    language: "English",
  };
  assert.equal(filterDirectory([peer], "owner", new Set(), filters).length, 1);
  assert.equal(filterDirectory([peer], "owner", new Set(["mentor"]), filters).length, 0);
  assert.equal(
    filterDirectory([peer], "owner", new Set(), { ...filters, language: "French" }).length,
    0,
  );
});
