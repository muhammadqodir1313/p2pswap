import { test } from "node:test";
import assert from "node:assert/strict";
import {
  catalog,
  findCourses,
  findPaths,
  pathCourses,
  loadLesson,
  publishedCourse,
  readCatalogFilters,
} from "../src/features/learning/content/catalog.ts";
import { pilotManifest } from "../src/features/learning/content/manifest.ts";
import {
  courseLessons,
  lessonContentSchema,
  validateManifest,
} from "../src/features/learning/content/schema.ts";

const revisions = ["calculate-expense-v1", "primary-action-v1"];

test("all published learning references resolve to validated Uzbek lesson modules", async () => {
  assert.ok(catalog.success);
  let count = 0;
  for (const course of findCourses(catalog.data, {})) {
    for (const reference of courseLessons(course)) {
      const lesson = await loadLesson(reference.revisionId);
      assert.ok(
        lesson.locales.uz.some(
          (block) => block.type === "practicalAssignment" || block.id === "task",
        ),
      );
      count++;
    }
  }
  assert.equal(count, 152);
  await assert.rejects(loadLesson("missing-revision"));
});

test("manifest rejects duplicate IDs, broken references, unknown outline types and missing Uzbek text", () => {
  for (const change of [
    (manifest) => manifest.categories.push(manifest.categories[0]),
    (manifest) => {
      manifest.courses[0].categoryIds = ["unknown"];
    },
    (manifest) => {
      manifest.courses[0].outline[0].revisionId = "missing";
    },
    (manifest) => {
      manifest.courses[0].outline[0].type = "unexpected";
    },
    (manifest) => {
      manifest.courses[0].title = { en: "Wrong locale" };
    },
    (manifest) => {
      manifest.courses[0].version = 0;
    },
    (manifest) => {
      manifest.courses[0].outline = [];
    },
    (manifest) => {
      manifest.paths[0].courseReleaseIds = ["missing-version"];
    },
    (manifest) => {
      manifest.courses[0].prerequisites = ["calculator-design"];
      manifest.courses[1].prerequisites = ["cpp-expenses"];
    },
  ]) {
    const input = structuredClone(pilotManifest);
    change(input);
    assert.equal(validateManifest(input, revisions).success, false);
  }
});

test("optional chapter resolves in order while unpublished and archived releases remain ineligible", () => {
  const input = structuredClone(pilotManifest);
  const section = input.courses[1].outline[0];
  section.children = [
    {
      type: "chapter",
      id: "visual-chapter",
      title: { uz: "Tugmalar" },
      children: section.children,
    },
  ];
  input.paths[0].status = "draft";
  input.courses[0].status = "archived";
  input.courses.push({
    ...input.courses[0],
    releaseId: "cpp-expenses-v2",
    version: 2,
    status: "draft",
  });
  const parsed = validateManifest(input, revisions);
  assert.ok(parsed.success);
  assert.deepEqual(
    courseLessons(publishedCourse(parsed.data, "calculator-design")).map((item) => item.id),
    ["primary-action"],
  );
  assert.equal(publishedCourse(parsed.data, "cpp-expenses"), undefined);
  assert.equal(findCourses(parsed.data, { category: "programming" }).length, 0);
  input.paths[0].status = "published";
  assert.equal(validateManifest(input, revisions).success, false);
});

test("public DTO rejects unsupported blocks, duplicate block IDs and private-shaped fields", async () => {
  const { schemaVersion, revisionId, locales } = await loadLesson(revisions[0]);
  const lesson = { schemaVersion, revisionId, locales };
  assert.equal(lessonContentSchema.safeParse(lesson).success, true);
  for (const change of [
    (value) => {
      value.locales.uz[0].type = "unknown";
    },
    (value) => {
      value.locales.uz[0].version = 2;
    },
    (value) => value.locales.uz.push(value.locales.uz[0]),
    (value) => {
      value.locales = { en: value.locales.uz };
    },
    (value) => {
      value.locales.uz[0].answerKey = "PHASE2_PRIVATE_ASSESSMENT_SENTINEL";
    },
    (value) => {
      value.hiddenTests = ["PHASE2_PRIVATE_ASSESSMENT_SENTINEL"];
    },
  ]) {
    const input = structuredClone(lesson);
    change(input);
    assert.equal(lessonContentSchema.safeParse(input).success, false);
  }
});

test("catalog bounds query input and combines categories, skills, difficulty and Uzbek search", () => {
  assert.ok(catalog.success);
  assert.deepEqual(
    readCatalogFilters({
      q: " x".repeat(100),
      skill: ["cpp"],
      difficulty: "invalid",
      category: "unknown",
    }),
    { q: "x ".repeat(39) + "x" },
  );
  const match = readCatalogFilters({
    q: "  O'zgaruvchilarda  ",
    skill: "cpp",
    category: "programming",
    difficulty: "beginner",
  });
  assert.deepEqual(
    findCourses(catalog.data, match).map((course) => course.courseId),
    ["cpp-expenses"],
  );
  assert.equal(findCourses(catalog.data, { ...match, difficulty: "advanced" }).length, 0);
  assert.equal(findCourses(catalog.data, { category: "languages" }).length, 0);
  assert.deepEqual(
    findCourses(catalog.data, { q: "c plus plus" }).map((course) => course.courseId),
    ["cpp-fundamentals", "cpp-expenses"],
  );
});

test("published foundation paths resolve coherent bilingual lessons and filter by discipline", async () => {
  assert.ok(catalog.success);
  const manifest = catalog.data;
  const design = findPaths(manifest, { q: "Interface Design Fundamentals", category: "design" });
  assert.deepEqual(
    design.map(({ pathId }) => pathId),
    ["design-foundations"],
  );
  assert.equal(
    findPaths(manifest, { q: "Interface Design Fundamentals", category: "programming" }).length,
    0,
  );
  assert.deepEqual(
    findPaths(manifest, { q: "C++ Fundamentals" }).map(({ pathId }) => pathId),
    ["cpp-foundations"],
  );
  for (const [pathId, type] of [
    ["cpp-foundations", "codeExample"],
    ["design-foundations", "comparison"],
  ]) {
    const path = manifest.paths.find(
      (entry) => entry.pathId === pathId && entry.status === "archived",
    );
    const lessons = pathCourses(manifest, path).flatMap(courseLessons);
    assert.equal(lessons.length, 2);
    for (const { revisionId } of lessons) {
      const { locales } = await loadLesson(revisionId);
      for (const language of ["uz", "en"]) {
        assert.ok(locales[language].some((block) => block.type === type));
        assert.ok(locales[language].some((block) => block.type === "practicalAssignment"));
      }
    }
  }
});
