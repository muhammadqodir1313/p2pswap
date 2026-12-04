import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { pilotSource } from "../scripts/learning-v2/pilot-source.mjs";
import { pilotRubrics } from "../scripts/learning-v2/private/pilot-rubrics.mjs";
import { refinementSource } from "../scripts/learning-v2/refinement-source.mjs";
import { validateRefinement } from "../scripts/learning-v2/validate-refinement.mjs";
import { validatePilot } from "../scripts/learning-v2/validate.mjs";

const assessment = validatePilot(pilotSource, pilotRubrics);
const pinned = { ...assessment.publicData, digest: assessment.digest };
const validate = (draft) => validateRefinement(draft, pinned);

test("revised study edition matches its generated lock and preserves the assessment and competency pins", async () => {
  const edition = validate(refinementSource);
  const stored = JSON.parse(
    await readFile(new URL("../src/features/learning/v2/refinement.json", import.meta.url), "utf8"),
  );
  const locks = JSON.parse(
    await readFile(
      new URL("../scripts/learning-v2/private/refinement-lock.json", import.meta.url),
      "utf8",
    ),
  );
  assert.deepEqual(stored, edition);
  assert.equal(locks[edition.id], edition.digest);
  assert.equal(edition.assessmentReleaseId, pinned.id);
  assert.equal(edition.assessmentReleaseDigest, pinned.digest);
  assert.equal(
    edition.assessmentReleaseDigest,
    "81c6e72db22f188be43634ee746264ff00d6bf4c39c02a8b3e855a37cdf3752e",
  );
  assert.equal(
    assessment.privateDigest,
    "9b6929f4e66ca03e4e5835290e1d0b075454c1bf49487080032b89f5897c48f2",
  );
  assert.deepEqual(
    Object.values(edition.lessons).map(({ competencyId }) => competencyId),
    pinned.lessons.map(({ competencyId }) => competencyId),
  );
  const edited = structuredClone(refinementSource);
  edited.title.en += " supplement";
  assert.notEqual(validate(edited).digest, locks[edition.id]);
});

test("formative module fixture preserves document order and has no milestone authority", () => {
  const { project } = validate(refinementSource);
  assert.deepEqual(project.prerequisiteLessonIds, ["cascade", "flex"]);
  assert.equal(project.verification, "formative");
  assert.equal(project.awardsXp, false);
  assert.match(project.starterHtml, /class="lookup"[\s\S]*class="reserve"[\s\S]*class="cancel"/);
  assert(!JSON.stringify(refinementSource).includes('"answers"'));
});

const invalid = [
  ["missing Uzbek", (draft) => delete draft.lessons.flex.theorySections[0].body.uz, /uz/],
  [
    "numeric locale drift",
    (draft) => {
      draft.lessons.flex.walkthrough.uz += " 900";
    },
    /numeric values/,
  ],
  [
    "wrong immutable assessment reference",
    (draft) => {
      draft.assessmentReleaseDigest = "f".repeat(64);
    },
    /locked assessment/,
  ],
  [
    "changed competency mapping",
    (draft) => {
      draft.lessons.flex.competencyId = "duplicate-skill";
    },
    /competency equivalence/,
  ],
  [
    "wrong visualization",
    (draft) => {
      draft.lessons.flex.visualizationId = "cascade-selector-lab";
    },
    /does not match/,
  ],
  [
    "arbitrary visualization parameters",
    (draft) => {
      draft.lessons.flex.params = { source: "code" };
    },
    /params/,
  ],
  [
    "missing diagram description",
    (draft) => delete draft.lessons.flex.diagram.description,
    /description/,
  ],
  [
    "untrusted project verification",
    (draft) => {
      draft.project.verification = "verified-layout";
    },
    /formative/,
  ],
  [
    "forged project XP",
    (draft) => {
      draft.project.awardsXp = true;
    },
    /false/,
  ],
  [
    "invalid project prerequisite",
    (draft) => {
      draft.project.prerequisiteLessonIds[0] = "missing";
    },
    /pinned module/,
  ],
  [
    "project with no criteria",
    (draft) => {
      draft.project.criteria = [];
    },
    /criteria/,
  ],
  [
    "executable starter HTML",
    (draft) => {
      draft.project.starterHtml += "<button autofocus>bad</button>";
    },
    /static tag/,
  ],
  [
    "external starter CSS",
    (draft) => {
      draft.project.starterCss += ".x{background:url(https://example.test)}";
    },
    /without calls/,
  ],
  [
    "hidden key included in public edition",
    (draft) => {
      draft.lessons.flex.answers = { a: true };
    },
    /answers/,
  ],
];

for (const [label, change, message] of invalid)
  test("rejects " + label, () => {
    const draft = structuredClone(refinementSource);
    change(draft);
    assert.throws(() => validate(draft), message);
  });
