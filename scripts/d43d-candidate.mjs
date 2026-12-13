import assert from "node:assert/strict";
import { createHash } from "node:crypto";
export const baselineSha256 = "9dc33a89c183f579411e7059d37d3d2dfe803f6818d27e4e438d84a9d206f5a5";
export const sha256 = (value) => createHash("sha256").update(value).digest("hex");
export const addition = [
  "      match /chat_blocks/{peerUid} {",
  "        allow get: if isOwner(userId);",
  "        allow list: if isOwner(userId) && request.query.limit <= 50;",
  "        allow write: if false;",
  "      }",
  "",
].join("\n");
export function prepareCandidate(baseline) {
  assert.equal(sha256(baseline), baselineSha256, "Archived baseline hash changed");
  assert.match(
    baseline,
    /function isOwner\(userId\)\s*\{\s*return isSignedIn\(\) && request\.auth\.uid == userId;\s*\}/,
  );
  assert.ok(!baseline.includes("chat_blocks"));
  const marker = "    match /profiles/{userId} {\n";
  assert.equal(baseline.split(marker).length, 2);
  const offset = baseline.indexOf(marker) + marker.length;
  const candidate = baseline.slice(0, offset) + addition + baseline.slice(offset);
  assert.equal(candidate.slice(0, offset) + candidate.slice(offset + addition.length), baseline);
  return {
    candidate,
    patch: {
      format: "utf8-insertion-v1",
      baselineSha256,
      candidateSha256: sha256(candidate),
      operations: [
        { op: "insert", offsetBytes: Buffer.byteLength(baseline.slice(0, offset)), text: addition },
      ],
      unrelatedBytesUnchanged: true,
    },
  };
}
