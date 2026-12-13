import { test } from "node:test";
import assert from "node:assert/strict";
import { firestoreOperations, permitsOperations } from "../e2e/d43b-policy.mjs";
const profile = "projects/approved/databases/named/documents/profiles/qa-owner";
test("QA permits owner transaction verification without granting document mutation", () => {
  const operations = firestoreOperations(
    JSON.stringify({ writes: [{ verify: profile, currentDocument: { exists: true } }] }),
  );
  assert.equal(permitsOperations(operations, profile, false), true);
  assert.equal(permitsOperations(operations, profile + "-other", false), false);
});
test("QA permits only own onboarding mutations during the explicit write phase", () => {
  const operations = firestoreOperations(
    JSON.stringify({ writes: [{ update: { name: profile } }] }),
  );
  assert.equal(permitsOperations(operations, profile, true), true);
  assert.equal(permitsOperations(operations, profile, false), false);
});
test("QA inspects encoded WebChannel envelopes and rejects foreign or unknown writes", () => {
  const body = new URLSearchParams({
    req0___data__: JSON.stringify({ writes: [{ delete: profile + "/other" }] }),
  }).toString();
  assert.equal(permitsOperations(firestoreOperations(body), profile, true), false);
  assert.equal(
    permitsOperations(firestoreOperations(JSON.stringify({ writes: [{}] })), profile, true),
    false,
  );
});
