import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { prepareCandidate, sha256 } from "../scripts/d43d-candidate.mjs";
const baseline = readFileSync(
  new URL("../docs/evidence/d43c/deployed-policy.txt", import.meta.url),
  "utf8",
);
test("D43D candidate machine patch reconstructs only the bounded owner-block insertion", () => {
  const { candidate, patch } = prepareCandidate(baseline);
  const operation = patch.operations[0];
  const bytes = Buffer.from(baseline);
  assert.equal(
    Buffer.concat([
      bytes.subarray(0, operation.offsetBytes),
      Buffer.from(operation.text),
      bytes.subarray(operation.offsetBytes),
    ]).toString(),
    candidate,
  );
  assert.equal(sha256(candidate), patch.candidateSha256);
  assert.equal(candidate.replace(operation.text, ""), baseline);
  assert.match(operation.text, /allow list: if isOwner\(userId\) && request.query.limit <= 50;/);
  assert.doesNotMatch(operation.text, /isAdmin|read, write|document=\*\*/);
});
test("D43D candidate refuses an altered deployed baseline", () => {
  assert.throws(() => prepareCandidate(baseline + "\n"), /baseline hash changed/);
});
