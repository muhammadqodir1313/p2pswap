import assert from "node:assert/strict";
import { test } from "node:test";
import { compileQuery } from "../src/features/learning/workspace/sql-query.ts";
import {
  catalog,
  courseForLesson,
  loadLesson,
  pathCourses,
} from "../src/features/learning/content/catalog.ts";
import { courseLessons } from "../src/features/learning/content/schema.ts";
import { lessonAssessments } from "../src/features/learning/persistence/publication.ts";
import {
  clearWorkspaceDrafts,
  draftLimit,
  openDraft,
} from "../src/features/learning/workspace/drafts.ts";

test("all expanded lesson addresses open their pinned bilingual body and required assessment", async () => {
  assert.ok(catalog.success);
  const published = catalog.data.paths.filter(
    (path) => path.status === "published" && path.pathId.endsWith("-foundations"),
  );
  assert.equal(published.length, 10);
  let count = 0;
  for (const path of published) {
    for (const course of pathCourses(catalog.data, path)) {
      for (const lesson of courseLessons(course)) {
        assert.equal(
          courseForLesson(catalog.data, course.courseId, lesson.id, course.releaseId)?.releaseId,
          course.releaseId,
        );
        const body = await loadLesson(lesson.revisionId);
        assert.ok(body.locales.en?.length && body.locales.uz?.length);
        assert.ok(
          lessonAssessments(course.releaseId, lesson.revisionId, body.assessment).some(
            (entry) => entry.required,
          ),
        );
        for (const block of body.locales.en) {
          if (
            block.type === "codeExample" &&
            block.language === "sql" &&
            /^SELECT\b/.test(block.source)
          )
            assert.ok(compileQuery(block.source).text);
        }
        count++;
      }
    }
  }
  assert.equal(count, 165);
});

test("instructional SQL accepts bounded joins and aggregates and binds filter literals", () => {
  const filter = compileQuery(
    "SELECT b.title FROM books AS b LEFT JOIN loans AS l ON b.id = l.book_id WHERE b.shelf = 'crafts' AND l.days >= 3 LIMIT 999",
  );
  assert.deepEqual(filter.values, ["crafts", 3]);
  assert.match(filter.text, /WHERE "b"\."shelf" = \? AND "l"\."days" >= \? LIMIT 60$/);
  assert.match(
    compileQuery("SELECT id FROM loans WHERE days > (SELECT AVG(days) FROM loans)").text,
    /\(SELECT AVG\("days"\) FROM "loans"\)/,
  );
});

test("SQL grammar rejects unsafe, compound, oversized and unbounded operations", () => {
  for (const query of [
    "DELETE FROM books",
    "ATTACH DATABASE 'example' AS other",
    "PRAGMA query_only=OFF",
    "SELECT * FROM sqlite_master",
    "SELECT * FROM books; SELECT * FROM loans",
    "SELECT upper(title) FROM books",
    "SELECT a.title FROM books AS a CROSS JOIN books",
    "SELECT * FROM books UNION SELECT * FROM loans",
    "WITH q AS (SELECT * FROM books) SELECT * FROM q",
    "SELECT title FROM books WHERE id = (SELECT random() FROM loans)",
    " ".repeat(5000),
  ])
    assert.throws(() => compileQuery(query), /query-not-supported/);
});

function fakeStorage(t, name) {
  const original = Object.getOwnPropertyDescriptor(globalThis, name);
  const fake = Object.create({
    getItem: (key) => fake[key] ?? null,
    setItem: (key, value) => {
      fake[key] = value;
    },
    removeItem: (key) => {
      delete fake[key];
    },
  });
  Object.defineProperty(globalThis, name, { value: fake, configurable: true });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, name, original);
    else delete globalThis[name];
  });
  return fake;
}

const scope = {
  environment: "synthetic-project|(default)",
  uid: "synthetic-a",
  generation: "a",
  release: "cpp-v2",
  lesson: "one",
  activity: "editor",
};
const loadDraft = (patch = {}) => openDraft({ ...scope, ...patch }, "starter", () => true);

test("durable drafts are bounded, reopen safely and isolate all scope dimensions", (t) => {
  const storage = fakeStorage(t, "localStorage");
  fakeStorage(t, "sessionStorage");
  assert.equal(loadDraft().save("a".repeat(13_000)), "saved");
  assert.equal(loadDraft().text.length, draftLimit);
  for (const patch of [
    { release: "cpp-v1" },
    { lesson: "two" },
    { activity: "other" },
    { environment: "other" },
    { uid: "synthetic-b" },
    { generation: "b" },
  ])
    assert.equal(loadDraft(patch).text, "starter");
  for (let count = 0; count < 20; count++) loadDraft({ lesson: String(count) }).save("draft");
  assert.equal(Object.keys(storage).length, 12);
});

test("stale editors, expired drafts and erasure cannot overwrite or restore old code", (t) => {
  const storage = fakeStorage(t, "localStorage");
  const previous = fakeStorage(t, "sessionStorage");
  previous.setItem("peerswap:lesson-draft:v1:synthetic-a:a:cpp-v2:one:editor", "legacy source");
  const stale = loadDraft();
  const active = loadDraft();
  assert.equal(active.text, "legacy source");
  assert.equal(active.migrates, true);
  assert.equal(active.save("new"), "saved");
  assert.equal(stale.save("stale"), "conflict");
  assert.equal(loadDraft().text, "new");
  const storedKey = Object.keys(storage)[0];
  storage.setItem(storedKey, JSON.stringify({ text: "expired", updated: 1 }));
  assert.equal(loadDraft().text, "starter");
  const queued = loadDraft();
  clearWorkspaceDrafts(scope.uid);
  assert.equal(queued.save("obsolete"), "conflict");
  assert.equal(loadDraft().text, "starter");
  assert.equal(openDraft(scope, "starter", () => false).save("out of scope"), "unsaved");
});
