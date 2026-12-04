import { z } from "zod";
import { fingerprint } from "./validate.mjs";

const id = z.string().regex(/^[a-z][a-z0-9-]{0,99}$/);
const safeText = z
  .string()
  .trim()
  .min(2)
  .max(2_000)
  .refine(
    (value) => !/(?:<\/?[a-z][^>]*>|(?:https?|javascript|data):\S|\b(?:TODO|TBD)\b)/i.test(value),
  );
const pair = z.strictObject({ en: safeText, uz: safeText }).refine(({ en, uz }) => {
  const numbers = (text) => (text.match(/\b\d+(?:[.,]\d+)?\b/g) ?? []).join(",");
  return numbers(en) === numbers(uz);
}, "Localized examples must agree on numeric values.");
const diagram = z.strictObject({
  title: pair,
  description: pair,
  steps: z.array(pair).min(2).max(6),
});
const lesson = z.strictObject({
  lessonId: id,
  assessmentLessonRevision: id,
  competencyId: id,
  visualizationId: z.enum(["cascade-selector-lab", "flex-wrap-lab"]),
  theorySections: z
    .array(z.strictObject({ title: pair, body: pair }))
    .min(3)
    .max(8),
  diagram,
  walkthrough: pair,
  guidedVariation: pair,
  commonMistakes: pair,
  reflection: pair,
});
const staticTag = /<\/?(?:section|h2|div|button|p)(?: class="[a-z-]+")?>/g;
const starterHtml = z
  .string()
  .trim()
  .min(10)
  .max(2_000)
  .refine(
    (value) => value.replace(staticTag, "").search(/[<>]|(?:https?|javascript|data):\S/i) < 0,
    "Starter HTML uses a fixed static tag and attribute subset.",
  );
const starterCss = z
  .string()
  .trim()
  .min(10)
  .max(2_000)
  .refine((value) => {
    const rules = value.match(/[^{}]+\{[^{}]+\}/g) ?? [];
    if (!rules.length || rules.join("").trim() !== value) return false;
    return rules.every((rule) => {
      const [selector, rawBlock] = rule.trim().split("{");
      if (!/^(?:[a-z]+|\.[a-z-]+)(?:\s+(?:[a-z]+|\.[a-z-]+))*\s*$/.test(selector)) return false;
      return rawBlock
        .slice(0, -1)
        .split(";")
        .map((item) => item.trim())
        .filter(Boolean)
        .every((item) =>
          /^(?:display|flex-wrap|flex|gap|padding|background):\s*[a-z0-9# -]+$/i.test(item),
        );
    });
  }, "Starter CSS uses a fixed property subset without calls or URLs.");
const project = z.strictObject({
  id,
  moduleId: id,
  prerequisiteLessonIds: z.array(id).min(2).max(4),
  verification: z.literal("formative"),
  awardsXp: z.literal(false),
  title: pair,
  scenario: pair,
  starterHtml,
  starterCss,
  requirements: z.array(pair).min(2).max(6),
  criteria: z.array(pair).min(2).max(6),
  steps: z.array(pair).min(2).max(6),
  prompts: z.array(pair).min(2).max(6),
  reflection: pair,
});
const schema = z.strictObject({
  schemaVersion: z.literal(1),
  id,
  assessmentReleaseId: id,
  assessmentReleaseDigest: z.string().regex(/^[a-f0-9]{64}$/),
  title: pair,
  lessons: z.strictObject({ cascade: lesson, flex: lesson }),
  project,
});

export function validateRefinement(raw, assessment) {
  const edition = schema.parse(raw);
  if (
    edition.id === assessment.id ||
    edition.assessmentReleaseId !== assessment.id ||
    edition.assessmentReleaseDigest !== assessment.digest
  )
    throw new Error("Instructional edition must reference the locked assessment release.");

  for (const [key, entry] of Object.entries(edition.lessons)) {
    const original = assessment.lessons.find((item) => item.id === key);
    if (
      !original ||
      entry.lessonId !== key ||
      entry.competencyId !== original.competencyId ||
      entry.assessmentLessonRevision !== original.revision
    )
      throw new Error("Invalid lesson or competency equivalence for " + key);
    if (entry.visualizationId !== (key === "cascade" ? "cascade-selector-lab" : "flex-wrap-lab"))
      throw new Error("Visualization does not match lesson " + key);
  }

  const module = assessment.modules.find((item) => item.id === edition.project.moduleId);
  const prerequisites = edition.project.prerequisiteLessonIds;
  if (!module || module.lessonIds.join(",") !== prerequisites.join(","))
    throw new Error("Project must reference all lessons in the pinned module.");
  return { ...edition, digest: fingerprint(edition) };
}
