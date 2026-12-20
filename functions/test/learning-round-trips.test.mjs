import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import { learningTarget } from "../lib/learning/environment.js";
import { createLearningService } from "../lib/learning/service.js";
import { registry } from "../lib/learning/publication.js";
import { learningKeys } from "../lib/learning/attempt-token.js";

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
