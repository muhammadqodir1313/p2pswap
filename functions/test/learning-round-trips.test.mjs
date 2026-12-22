import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import { learningTarget } from "../lib/learning/environment.js";
import { createLearningService } from "../lib/learning/service.js";
import { registry } from "../lib/learning/publication.js";
import { learningKeys } from "../lib/learning/attempt-token.js";
import { createLearningV2Service } from "../lib/learning/v2-service.js";
import { pilot } from "../lib/learning/v2-pilot.js";
import { warmLearning } from "../lib/learning/warm-up.js";
import { xpWeek } from "../lib/learning/xp-policy.js";

// The site runs in asia-southeast1 and Firestore in europe-west3: every Firestore call costs
// about 250 ms, so these tests pin how many calls each Learning callable makes.
function fakeDb(docs) {
  const calls = { getAll: 0, query: 0, transactions: 0 };
  const snap = (path) => ({
    exists: docs.has(path),
    data: () => docs.get(path),
    get: (key) => docs.get(path)?.[key],
  });
  const col = (path) => ({
    doc: (id) => ({
      path: `${path}/${id}`,
      id,
      firestore: { collection: col },
      get: async () => (calls.getAll++, snap(`${path}/${id}`)),
      collection: (name) => col(`${path}/${id}/${name}`),
    }),
    where: () => ({
      limit: () => ({ get: async () => (calls.query++, { empty: true, docs: [] }) }),
    }),
  });
  const getAll = async (...refs) => (calls.getAll++, refs.map((ref) => snap(ref.path)));
  const write = (ref, data) => docs.set(ref.path, data);
  const tx = {
    getAll,
    get: (query) => query.get(),
    set: write,
    create: write,
    update: (ref, data) => docs.set(ref.path, { ...docs.get(ref.path), ...data }),
    delete: (ref) => docs.delete(ref.path),
  };
  const db = {
    collection: col,
    getAll,
    runTransaction: async (fn) => (calls.transactions++, fn(tx)),
  };
  return { db, calls, reset: () => Object.keys(calls).forEach((key) => (calls[key] = 0)) };
}

const project = learningTarget.project;
const auth = {
  uid: "alice",
  token: {
    sub: "alice",
    aud: project,
    iss: `https://securetoken.google.com/${project}`,
    learningPilot: true,
    firebase: { sign_in_provider: "password" },
  },
};
const cpp = registry.get("cpp-expenses-v2");

function setup() {
  const docs = new Map([
    ["profiles/alice", { id: "alice", is_active: true }],
    ...[...registry.values()].map((release) => [
      `learning_releases/${release.id}`,
      { schemaVersion: 1, manifestDigest: release.digest, status: "published" },
    ]),
  ]);
  const fake = fakeDb(docs);
  const keys = learningKeys("a", `a:${randomBytes(32).toString("hex")}`);
  return { ...fake, docs, service: createLearningService(fake.db, keys) };
}

test("a returning learner's session is one parallel read, with no transaction", async () => {
  const { service, calls, reset } = setup();
  const first = await service.getSession({ auth, data: {} });
  assert.equal(calls.transactions, 1, "a new learner still gets a lifecycle in a transaction");
  reset();
  const again = await service.getSession({ auth, data: {} });
  assert.deepEqual(calls, { getAll: 1, query: 2, transactions: 0 });
  assert.equal(again.generation, first.generation);
  assert.equal(again.releases[cpp.id], "published");
});

test("enroll, begin and submit each read Firestore once inside their transaction", async () => {
  const { service, calls, reset, docs } = setup();
  const { generation } = await service.getSession({ auth, data: {} });
  reset();
  await service.enroll({ auth, data: { generation, courseReleaseId: cpp.id } });
  assert.deepEqual(calls, { getAll: 1, query: 0, transactions: 1 });
  reset();
  const { attemptToken } = await service.begin({
    auth,
    data: {
      generation,
      courseReleaseId: cpp.id,
      activityId: "basket-total",
      activityVersionId: "basket-total-v1",
      lessonRevisionId: "calculate-expense-v2",
    },
  });
  assert.deepEqual(calls, { getAll: 1, query: 0, transactions: 1 });
  reset();
  const ack = await service.submit({ auth, data: { attemptToken, answer: "product" } });
  assert.deepEqual(calls, { getAll: 1, query: 0, transactions: 1 });
  assert.equal(ack.outcome, "passed");
  assert.deepEqual(docs.get(`profiles/alice/learning_enrollments/${cpp.id}`).verifiedActivityIds, [
    "basket-total",
  ]);
});

function setupV2() {
  const fake = setup();
  const keys = learningKeys("a", `a:${randomBytes(32).toString("hex")}`);
  const control = `learning_v2_releases/${pilot.id}`;
  const epoch = randomBytes(16).toString("hex");
  fake.docs.set(control, { schemaVersion: 2, digest: pilot.digest, status: "published" });
  fake.docs.set("learning_xp_epochs/alice", { epoch, state: "ready" });
  return { ...fake, control, epoch, v2: createLearningV2Service(fake.db, keys) };
}

test("V2 progress is one read with no transaction, XP included", async () => {
  const { service, v2, calls, reset, docs, epoch } = setupV2();
  const { generation } = await service.getSession({ auth, data: {} });
  const data = { generation };
  await v2.enroll({ auth, data });
  const xp = (value) => ({ epoch, generation, policy: 2, xp: value });
  docs.set("profiles/alice/learning_xp_v2_summary/current", xp(12));
  docs.set(`profiles/alice/learning_xp_v2_weeks/${xpWeek(Date.now()).id}`, xp(5));
  reset();
  const progress = await v2.get({ auth, data });
  assert.deepEqual(calls, { getAll: 1, query: 0, transactions: 0 });
  assert.equal(progress.enrolled, true);
  assert.deepEqual(progress.xp, { epoch, lifetimeXp: 12, weeklyXp: 5 });
});

test("V2 progress keeps its checks without a transaction", async () => {
  const { service, v2, docs, control } = setupV2();
  const { generation } = await service.getSession({ auth, data: {} });
  const get = (data = { generation }) => v2.get({ auth, data });
  const reason = (expected) => (error) => error.details?.reason === expected;
  await assert.rejects(get({ generation: "0".repeat(32) }), reason("generation"));
  docs.set("learning_xp_epochs/alice", { epoch: "bad", state: "ready" });
  await assert.rejects(get(), reason("xp_epoch"));
  docs.delete("learning_xp_epochs/alice");
  // Without a ready epoch, XP left from an older one is neither shown nor an error.
  docs.set("profiles/alice/learning_xp_v2_summary/current", { epoch: "old", xp: 9 });
  assert.deepEqual((await get()).xp, { epoch: null, lifetimeXp: null, weeklyXp: null });
  docs.set(control, { schemaVersion: 2, digest: pilot.digest, status: "archived" });
  await assert.rejects(get(), reason("release"));
  docs.set("profiles/alice", { id: "alice", is_active: false });
  await assert.rejects(get());
});

test("the warm-up makes the first callables' own reads and writes nothing", async (t) => {
  const { db, docs, calls, service } = setupV2();
  const { generation } = await service.getSession({ auth, data: {} });
  const paths = [];
  const spy = {
    ...db,
    getAll: (...refs) => (paths.push(refs.map((ref) => ref.path)), db.getAll(...refs)),
  };
  const env = { ...process.env };
  t.after(() => (process.env = env));
  process.env.PEERSWAP_LEARNING_ACTIVE_KEY = "a";
  process.env.PEERSWAP_LEARNING_KEYS = `a:${randomBytes(32).toString("hex")}`;
  const before = [...docs];
  calls.query = calls.transactions = 0;
  await warmLearning(spy);
  assert.deepEqual([...docs], before);
  assert.deepEqual([calls.query, calls.transactions], [2, 0]);
  // The same documents as a real learner's session and progress, but for the learner's id.
  const warmed = paths.splice(0);
  const keys = learningKeys("a", process.env.PEERSWAP_LEARNING_KEYS);
  await createLearningService(spy, keys).getSession({ auth, data: {} });
  await createLearningV2Service(spy, keys).get({ auth, data: { generation } });
  assert.deepEqual(
    warmed.map((group) => group.map((path) => path.replace("warm-up", "alice"))),
    paths,
  );
});
