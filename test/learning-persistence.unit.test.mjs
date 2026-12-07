import { test } from "node:test";
import assert from "node:assert/strict";
import { verifiedBinding } from "../src/features/learning/persistence/binding.ts";
import {
  lessonProgress,
  nextRequired,
  verifiedRelease,
} from "../src/features/learning/persistence/publication.ts";
import { learningManifest } from "../src/features/learning/content/manifest.ts";
import { courseLessons } from "../src/features/learning/content/schema.ts";

const settings = {
  projectId: "demo-peerswap-chat-ui",
  databaseId: "(default)",
  host: "127.0.0.1",
  authPort: 9197,
  firestorePort: 8187,
  functionsPort: 5187,
};
const app = {
  name: "[DEFAULT]",
  options: {
    projectId: settings.projectId,
    apiKey: "demo-peerswap-local-key",
    authDomain: "localhost",
  },
};
const auth = { host: "127.0.0.1", port: 9197, protocol: "http" };
const endpoint = "127.0.0.1:8187";

test("browser binding rejects an unpaired emulator, a mismatched app and a remote host", () => {
  assert.match(
    verifiedBinding(true, "127.0.0.1", settings, app, auth, endpoint).endpoint,
    /5187\/demo-peerswap-chat-ui\/us-central1$/,
  );
  for (const args of [
    [false, "127.0.0.1", settings, app, auth, endpoint],
    [true, "example.test", settings, app, auth, endpoint],
    [true, "127.0.0.1", { ...settings, databaseId: "named" }, app, auth, endpoint],
    [true, "127.0.0.1", settings, { ...app, name: "wrong" }, auth, endpoint],
    [true, "127.0.0.1", settings, app, { ...auth, port: 0 }, endpoint],
    [true, "127.0.0.1", settings, app, auth, undefined],
  ])
    assert.equal(verifiedBinding(...args), null);
});

test("production binding needs the production app and no emulator setting", () => {
  const prod = {
    name: "[DEFAULT]",
    options: {
      projectId: "beaming-multiplexer-qsmzh",
      apiKey: "key",
      authDomain: "beaming-multiplexer-qsmzh.firebaseapp.com",
    },
  };
  const ok = [true, "peerswap.example", undefined, prod, null, undefined, true];
  assert.equal(verifiedBinding(...ok).endpoint, "us-central1");
  for (const index of [0, 1, 2, 3, 4, 5]) {
    const bad = [...ok];
    bad[index] = [false, "localhost", settings, app, auth, endpoint][index];
    assert.equal(verifiedBinding(...bad), null, `argument ${index}`);
  }
  // The emulator app is never accepted as production, and production never as the emulator.
  assert.equal(verifiedBinding(true, "127.0.0.1", settings, app, auth, endpoint, true), null);
  assert.equal(verifiedBinding(true, "peerswap.example", undefined, prod, null, undefined), null);
});

test("public verified activities pin existing authored revisions without evaluator fields", () => {
  for (const course of learningManifest.courses.filter((item) => item.status === "published")) {
    const release = verifiedRelease(course.releaseId);
    assert.equal(release.courseId, course.courseId);
    for (const a of release.activities) {
      assert.ok(
        courseLessons(course).some(
          (lesson) => lesson.id === a.lessonId && lesson.revisionId === a.lessonRevision,
        ),
      );
      assert.ok(!("rubric" in a) && !("expected" in a) && !("evaluator" in a));
    }
  }
  assert.equal(nextRequired("cpp-expenses-v2", ["basket-total"]).id, "ticket-output");
  assert.equal(nextRequired("cpp-expenses-v2", ["basket-total", "ticket-output"]), undefined);
  assert.equal(verifiedRelease("constructor"), undefined);
});

test("a lesson completes only when all of its required checks pass", () => {
  assert.deepEqual(
    [...lessonProgress("cpp-expenses-v2", ["basket-total", "budget-inputs"]).completed],
    [],
  );
  assert.deepEqual(
    [...lessonProgress("cpp-expenses-v2", ["basket-total", "ticket-output"]).completed],
    ["calculate-expense"],
  );
  const release = "cpp-fundamentals-v1";
  assert.equal(lessonProgress(release, ["stock-remaining"]).total, 2);
  assert.deepEqual([...lessonProgress(release, ["stock-remaining"]).completed], ["stock-count"]);
  assert.equal(nextRequired(release, ["stock-remaining"]).lessonId, "stock-warning");
});
