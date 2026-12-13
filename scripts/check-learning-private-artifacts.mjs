import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const privateArtifacts = [
  ["functions/lib/learning/publication.js", "PEERSWAP_PRIVATE_VERIFIED_RUBRIC_"],
  ["functions/lib/learning/v2-pilot.js", "PEERSWAP_PRIVATE_V2_RUBRIC_2026"],
];
for (const [file, marker] of privateArtifacts)
  assert.ok(
    (await readFile(file, "utf8")).includes(marker),
    "Missing private evaluator in " + file,
  );

let scanned = 0;
for (const root of ["dist", ".output"]) {
  for (const entry of await readdir(root, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !/\.(?:c?js|mjs|map|html|json|css)$/.test(entry.name)) continue;
    const path = join(entry.parentPath, entry.name);
    const content = await readFile(path, "utf8");
    for (const [, marker] of privateArtifacts)
      assert.ok(!content.includes(marker), `Private Learning evaluator present in ${path}`);
    assert.ok(
      !content.includes("peerswap-reviewer-") && !content.includes("web-layout-study-r2"),
      `Local Learning V2 reviewer or study edition present in ${path}`,
    );
    scanned++;
  }
}
assert.ok(scanned > 0, "No generated assets were inspected.");
console.log(
  `Private Learning marker present only in Functions among ${scanned} checked app assets.`,
);
