import { createHash } from "node:crypto";
import { z } from "zod";

const id = z.string().regex(/^[a-z][a-z0-9-]{0,99}$/);
const wording = z.string().trim().min(2);
const translation = z.strictObject({ en: wording, uz: wording }).superRefine((pair, context) => {
  const numbers = (text) => text.match(/\b\d+(?:[.,]\d+)?\b/g) ?? [];
  if (numbers(pair.en).join(",") !== numbers(pair.uz).join(","))
    context.addIssue({
      code: "custom",
      message: "English and Uzbek must use the same numeric examples.",
    });
  if (Object.values(pair).some((text) => /\b(TODO|TBD|Lorem ipsum)\b/i.test(text)))
    context.addIssue({
      code: "custom",
      message: "Complete both locales before freezing a release.",
    });
});
const option = z.strictObject({ id, label: translation });
const field = z.strictObject({ id, label: translation, options: z.array(option).min(2) });
const criterion = z.strictObject({
  id,
  label: translation,
  critical: z.boolean(),
  points: z.number().int().min(1).max(10),
});
const activity = z.strictObject({
  id,
  revision: id,
  lessonId: id,
  kind: z.enum(["choice", "fields"]),
  purpose: z.enum(["knowledge", "independent", "transfer"]),
  title: translation,
  prompt: translation,
  familyId: id,
  verifierVersion: z.literal("structured-v1"),
  criteria: z.array(criterion).min(1).max(10),
  options: z.array(option).min(2).optional(),
  fields: z.array(field).min(2).optional(),
});
const lesson = z.strictObject({
  id,
  revision: id,
  competencyId: id,
  title: translation,
  objective: translation,
  prerequisite: translation,
  minutes: z.number().int().positive(),
  difficulty: z.enum(["beginner", "intermediate"]),
  theory: translation,
  workedExample: translation,
  guidedPractice: translation,
  commonMistakes: translation,
  summary: translation,
  review: translation,
  activityIds: z.array(id).nonempty(),
});
const schema = z.strictObject({
  schemaVersion: z.literal(2),
  id,
  localeParityVersion: z.literal(1),
  locales: z.tuple([z.literal("en"), z.literal("uz")]),
  xpPolicyVersion: z.literal(2),
  track: z.strictObject({ id, title: translation }),
  course: z.strictObject({
    id,
    revision: id,
    title: translation,
    summary: translation,
    completion: z.literal("not-offered-without-capstone"),
    assetRefs: z.tuple([]),
  }),
  sections: z
    .array(z.strictObject({ id, title: translation, moduleIds: z.array(id).nonempty() }))
    .nonempty(),
  modules: z
    .array(
      z.strictObject({
        id,
        revision: id,
        title: translation,
        lessonIds: z.array(id).nonempty(),
        completion: z.literal("not-offered-without-checkpoint"),
      }),
    )
    .nonempty(),
  lessons: z.array(lesson).nonempty(),
  units: z
    .array(
      z.strictObject({
        id,
        type: z.literal("lesson-study"),
        lessonRevision: id,
        activityIds: z.array(id).nonempty(),
      }),
    )
    .nonempty(),
  activities: z.array(activity).nonempty(),
  competencies: z
    .array(
      z.strictObject({
        id,
        lessonRevision: id,
        trackId: id,
        requires: z.array(id),
        objective: translation,
        verifierVersions: z.tuple([z.literal("structured-v1")]),
        independentRequired: z.literal(true),
        transferRequired: z.literal(true),
        noncriticalThreshold: z.literal(80),
        xpEligible: z.literal(true),
      }),
    )
    .nonempty(),
  provenance: z.strictObject({ author: wording, basis: wording, status: z.literal("local-pilot") }),
});
const rubric = z.strictObject({
  revision: id,
  verifierVersion: z.literal("structured-v1"),
  answers: z.record(id, id),
});

function sameMembers(first, second) {
  return JSON.stringify([...first].sort()) === JSON.stringify([...second].sort());
}

function unique(values, message) {
  if (new Set(values).size !== values.length) throw new Error(message);
}

export function fingerprint(value) {
  const order = (item) =>
    Array.isArray(item)
      ? item.map(order)
      : item && typeof item === "object"
        ? Object.fromEntries(
            Object.keys(item)
              .sort()
              .map((key) => [key, order(item[key])]),
          )
        : item;
  return createHash("sha256")
    .update(JSON.stringify(order(value)))
    .digest("hex");
}

export function validatePilot(input, privateData) {
  const publicData = schema.parse(input);
  const rubrics = z.record(id, rubric).parse(privateData);
  const entities = [
    publicData.track,
    publicData.course,
    ...publicData.sections,
    ...publicData.modules,
    ...publicData.lessons,
    ...publicData.units,
    ...publicData.activities,
    ...publicData.competencies,
  ];
  unique(
    entities.map((item) => item.id),
    "Duplicate entity ID",
  );
  unique(
    entities.filter((item) => item.revision).map((item) => item.revision),
    "Duplicate revision ID",
  );
  const { activities, competencies, lessons, modules, sections, units } = publicData;
  const fail = (key, issue) => {
    throw new Error(key + ": " + issue);
  };
  if (
    !sameMembers(
      sections.flatMap((item) => item.moduleIds),
      modules.map((item) => item.id),
    )
  )
    fail("sections.moduleIds", "Every module must be placed once");
  if (
    !sameMembers(
      modules.flatMap((item) => item.lessonIds),
      lessons.map((item) => item.id),
    )
  )
    fail("modules.lessonIds", "Every lesson must be placed once");
  if (
    !sameMembers(
      units.map((item) => item.lessonRevision),
      lessons.map((item) => item.revision),
    )
  )
    fail("units.lessonRevision", "Every lesson revision must have one study unit");
  if (
    !sameMembers(
      lessons.map((item) => item.competencyId),
      competencies.map((item) => item.id),
    )
  )
    fail("lessons.competencyId", "Each competency requires exactly one mapped lesson");
  if (
    !sameMembers(
      Object.keys(rubrics),
      activities.map((item) => item.id),
    )
  )
    fail("rubrics", "Every activity requires exactly one private rubric");
  unique(
    activities.map((item) => item.familyId),
    "Ambiguous or duplicate evidence family ID",
  );

  const byCompetency = new Map(competencies.map((item) => [item.id, item]));
  const scanned = new Set();
  function walk(id, visiting = new Set()) {
    if (scanned.has(id)) return;
    if (visiting.has(id)) fail(id, "Prerequisite cycle");
    const competency = byCompetency.get(id);
    if (!competency) fail(id, "Unknown prerequisite competency");
    if (competency.trackId !== publicData.track.id)
      fail(id, "Cross-track prerequisite is unsupported");
    unique(competency.requires, id + " repeats a prerequisite");
    visiting.add(id);
    for (const prerequisite of competency.requires) walk(prerequisite, visiting);
    visiting.delete(id);
    scanned.add(id);
  }

  for (const current of lessons) {
    const subject = byCompetency.get(current.competencyId);
    walk(current.competencyId);
    if (
      subject.lessonRevision !== current.revision ||
      fingerprint(subject.objective) !== fingerprint(current.objective)
    )
      fail(current.id, "Competency revision or objective mismatch");
    const bound = activities.filter((item) => item.lessonId === current.id);
    const unit = units.find((item) => item.lessonRevision === current.revision);
    if (
      !sameMembers(
        current.activityIds,
        bound.map((item) => item.id),
      ) ||
      unit.activityIds.join() !== current.activityIds.join()
    )
      fail(
        current.id,
        "Activity references must resolve only within the lesson and match study order",
      );
    if (
      !["independent", "transfer"].every(
        (purpose) => bound.filter((item) => item.purpose === purpose).length === 1,
      )
    )
      fail(
        current.id,
        "Mastery needs one independently graded practical and one distinct transfer task",
      );
    const verifiedPrompts = bound
      .filter((item) => item.purpose !== "knowledge")
      .map((item) => fingerprint(item.prompt));
    unique(verifiedPrompts, current.id + " repeats a verified task between evidence families");
  }
  if (
    !sameMembers(
      lessons.flatMap((item) => item.activityIds),
      activities.map((item) => item.id),
    )
  )
    fail("lessons.activityIds", "Every activity must be attached once");

  for (const item of activities) {
    const privateItem = rubrics[item.id];
    if (
      item.revision !== privateItem.revision ||
      item.verifierVersion !== privateItem.verifierVersion
    )
      fail(item.id, "Private revision or verifier drift");
    const byField = new Map(
      item.fields?.map((entry) => [entry.id, entry.options]) ?? [["selected", item.options]],
    );
    if (item.kind === "choice" ? !item.options || item.fields : !item.fields || item.options)
      fail(item.id, "Response shape does not match activity kind");
    if (
      byField.size !== (item.fields?.length ?? 1) ||
      !sameMembers(
        byField.keys(),
        item.criteria.map((entry) => entry.id),
      ) ||
      !sameMembers(Object.keys(privateItem.answers), byField.keys())
    )
      fail(item.id, "Response, criterion or rubric keys disagree");
    if (
      item.purpose !== "knowledge" &&
      (item.kind !== "fields" ||
        !item.criteria.some((entry) => entry.critical) ||
        !item.criteria.some((entry) => !entry.critical))
    )
      fail(item.id, "Verified tasks must assess both critical and noncritical evidence");
    for (const [key, options] of byField) {
      unique(
        options.map((entry) => entry.id),
        item.id + "." + key + " repeats an option ID",
      );
      if (!options.some((entry) => entry.id === privateItem.answers[key]))
        fail(item.id + "." + key, "Private answer must identify a published option");
    }
  }
  return {
    publicData,
    rubrics,
    digest: fingerprint(publicData),
    privateDigest: fingerprint(rubrics),
  };
}
