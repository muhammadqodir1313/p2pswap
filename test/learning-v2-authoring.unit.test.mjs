import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { readFile } from "node:fs/promises";
import { promisify } from "node:util";
import { test } from "node:test";
import { pilotSource } from "../scripts/learning-v2/pilot-source.mjs";
import { pilotRubrics } from "../scripts/learning-v2/private/pilot-rubrics.mjs";
import { fingerprint, validatePilot } from "../scripts/learning-v2/validate.mjs";

const run = promisify(execFile);
const script = "scripts/learning-v2/author.mjs";
const learnerFile = new URL("../src/features/learning/v2/pilot.json", import.meta.url);

test("authored release validates, matches generated assets, and pins independent public and private digests", async () => {
  const published = JSON.parse(await readFile(learnerFile, "utf8"));
  const { digest, privateDigest } = validatePilot(pilotSource, pilotRubrics);
  assert.equal(published.digest, digest);
  assert.notEqual(digest, privateDigest);
  assert.equal(published.lessons.length, 2);
  assert.equal(published.activities.length, 8);
  assert(!JSON.stringify(published).includes('"answers"'));
  assert(!JSON.stringify(published).includes(privateDigest));
  assert.equal(fingerprint({ b: 2, a: 1 }), fingerprint({ a: 1, b: 2 }));
  const edited = structuredClone(pilotSource);
  edited.course.title.en += " revised";
  assert.notEqual(validatePilot(edited, pilotRubrics).digest, digest);
  const { stdout } = await run(process.execPath, [script, "check"]);
  assert.match(stdout, new RegExp(digest));
});

test("reviewer preview selects either language and requires an explicit local option to print private rubrics", async () => {
  const [english, uzbek, privateView] = await Promise.all([
    run(process.execPath, [script, "preview"]),
    run(process.execPath, [script, "preview", "--uz"]),
    run(process.execPath, [script, "preview", "--show-rubrics"]),
  ]);
  assert.equal(JSON.parse(english.stdout).release.course.title, pilotSource.course.title.en);
  assert.equal(JSON.parse(uzbek.stdout).release.course.title, pilotSource.course.title.uz);
  assert.equal(JSON.parse(english.stdout).privateRubrics, undefined);
  assert.deepEqual(JSON.parse(privateView.stdout).privateRubrics, pilotRubrics);
});

const invalid = [
  ["missing Uzbek", (draft) => delete draft.lessons[0].title.uz, /uz/],
  [
    "numeric locale drift",
    (draft) => (draft.lessons[1].workedExample.uz += " 100"),
    /numeric examples/,
  ],
  [
    "duplicate competency",
    (draft) => (draft.competencies[1].id = draft.competencies[0].id),
    /Duplicate entity/,
  ],
  [
    "self prerequisite",
    (draft) => (draft.competencies[0].requires = [draft.competencies[0].id]),
    /Prerequisite cycle/,
  ],
  [
    "indirect cycle",
    (draft) => (draft.competencies[0].requires = [draft.competencies[1].id]),
    /Prerequisite cycle/,
  ],
  ["cross-track prerequisite", (draft) => (draft.competencies[0].trackId = "sql"), /Cross-track/],
  [
    "missing prerequisite",
    (draft) => (draft.competencies[1].requires = ["missing"]),
    /Unknown prerequisite/,
  ],
  ["dangling lesson", (draft) => (draft.modules[0].lessonIds[0] = "missing"), /Every lesson/],
  ["unsupported execution", (draft) => (draft.activities[0].kind = "compile"), /Invalid option/],
  [
    "unsupported verifier",
    (draft) => (draft.activities[0].verifierVersion = "browser"),
    /structured-v1/,
  ],
  ["invalid points", (draft) => (draft.activities[2].criteria[0].points = -1), /points/],
  ["missing transfer", (draft) => (draft.activities[3].purpose = "knowledge"), /distinct transfer/],
  [
    "duplicate evidence family",
    (draft) => (draft.activities[3].familyId = draft.activities[2].familyId),
    /family ID/,
  ],
  [
    "duplicated independent and transfer prompt",
    (draft) => (draft.activities[3].prompt = draft.activities[2].prompt),
    /repeats a verified task/,
  ],
  ["public private fields", (draft) => (draft.activities[0].answers = {}), /Unrecognized key/],
  ["unauthorized reward", (draft) => (draft.xpPolicyVersion = 1), /xpPolicyVersion/],
];

for (const [name, mutate, expected] of invalid)
  test("rejects " + name, () => {
    const draft = structuredClone(pilotSource);
    mutate(draft);
    assert.throws(() => validatePilot(draft, pilotRubrics), expected);
  });

test("rejects missing private rubrics, mismatched criteria and unrecognized answers", () => {
  const rubrics = structuredClone(pilotRubrics);
  rubrics["flex-width"].answers.selected = "impossible";
  assert.throws(() => validatePilot(pilotSource, rubrics), /identify a published option/);
  delete rubrics["flex-width"].answers.selected;
  assert.throws(() => validatePilot(pilotSource, rubrics), /rubric keys disagree/);
  delete rubrics["flex-width"];
  assert.throws(() => validatePilot(pilotSource, rubrics), /one private rubric/);
});
