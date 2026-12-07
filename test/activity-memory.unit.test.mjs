import assert from "node:assert/strict";
import { test } from "node:test";
import {
  activityKey,
  createActivityStore,
} from "../src/features/learning/course-ui/activity-store.ts";
import { journeyPilots } from "../src/features/learning/journey-pilot/pilots.ts";
import { curriculum } from "../src/features/learning/content/expanded/inventory.ts";
import { expandedTracks } from "../src/features/learning/content/expanded/releases.ts";

const scope = { learner: "uid-a", course: "python-beginner-study", lesson: "py-accumulate" };

test("activity keys separate learner, course, lesson and activity", () => {
  const keys = new Set([
    activityKey(scope, "ordering"),
    activityKey(scope, "debug"),
    activityKey({ ...scope, learner: "uid-b" }, "ordering"),
    activityKey({ ...scope, lesson: "py-string-methods" }, "ordering"),
    activityKey({ ...scope, course: "sql-fundamentals" }, "ordering"),
  ]);
  assert.equal(keys.size, 5);
  // Encoded parts cannot run into each other.
  assert.notEqual(
    activityKey({ learner: "a:b", course: "c", lesson: "d" }, "e"),
    activityKey({ learner: "a", course: "b:c", lesson: "d" }, "e"),
  );
});

test("the store keeps unfinished work until it is forgotten", () => {
  const store = createActivityStore();
  const ordering = activityKey(scope, "ordering");
  assert.equal(store.read(ordering), undefined);
  store.write(ordering, { order: [2, 0, 1] });
  assert.deepEqual(store.read(ordering), { order: [2, 0, 1] });
  assert.equal(store.read(activityKey({ ...scope, learner: "uid-b" }, "ordering")), undefined);
  store.forget(ordering);
  assert.equal(store.read(ordering), undefined);
  assert.equal(store.size, 0);
  // Each workspace gets its own store.
  store.write(ordering, 1);
  assert.equal(createActivityStore().read(ordering), undefined);
});

test("Journey pilots name existing published paths and modules", () => {
  for (const [pathId, pilot] of Object.entries(journeyPilots)) {
    const track = expandedTracks.find(({ path }) => path.pathId === pathId);
    assert.ok(track, `${pathId} is an existing expanded path`);
    assert.equal(track.discipline, pilot.discipline);
    const modules = curriculum[pilot.discipline].map(({ id }) => id);
    for (const id of pilot.mapModules) assert.ok(modules.includes(id), `${id} exists`);
    assert.ok(
      track.course.outline.some((node) => pilot.mapModules.includes(node.id)),
      "pilot module is in the published outline",
    );
  }
  assert.deepEqual(journeyPilots["sql-foundations"].mapModules, [
    "relational-data",
    "reading-data",
    "aggregation",
  ]);
});
