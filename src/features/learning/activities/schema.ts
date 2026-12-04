import { z } from "zod";

export const assessmentModes = ["practice", "verified", "selfReported", "peerReviewed"] as const;
export type AssessmentMode = (typeof assessmentModes)[number];

const id = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .max(64);
const text = z.string().trim().min(1).max(1600);
const localized = z
  .record(z.string().regex(/^[a-z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/), text)
  .refine((value) => Boolean(value["uz"]), { message: "Uzbek copy is required" });
const options = z
  .array(z.strictObject({ id, label: localized }))
  .min(2)
  .max(8)
  .refine((items) => new Set(items.map((item) => item.id)).size === items.length, {
    message: "Duplicate option ID",
  });

const single = z.strictObject({ format: z.literal("singleChoice"), options });
const multiple = z
  .strictObject({
    format: z.literal("multipleSelect"),
    options,
    maxSelections: z.number().int().min(1).max(8),
  })
  .refine((value) => value.maxSelections <= value.options.length);
const integer = z.strictObject({ format: z.literal("integer") });
const order = z.strictObject({ format: z.literal("order"), options });
const shortText = z.strictObject({ format: z.literal("shortText"), caseSensitive: z.boolean() });
const enumeration = z.strictObject({ format: z.literal("enum"), options });
const fixed = z.strictObject({ format: z.literal("fixedText"), pattern: z.literal("integerPair") });
const reflection = z.strictObject({
  format: z.literal("reflection"),
  maxLength: z.number().int().min(1).max(500),
});

const common = {
  id,
  version: z.number().int().positive().max(9999),
  versionId: id,
  title: localized,
  prompt: localized,
  hintSteps: z.array(localized).max(5),
  retry: z.literal("editAndRetry"),
};
const deterministic = { ...common, mode: z.literal("practice") };
export const activityDefinitionSchema = z
  .discriminatedUnion("kind", [
    z.strictObject({ ...deterministic, kind: z.literal("singleChoice"), answer: single }),
    z.strictObject({ ...deterministic, kind: z.literal("multipleSelect"), answer: multiple }),
    z.strictObject({ ...deterministic, kind: z.literal("ordering"), answer: order }),
    z.strictObject({
      ...deterministic,
      kind: z.literal("codeOutput"),
      code: z.strictObject({
        language: z.enum(["cpp", "python", "html", "css", "sql", "text"]),
        source: z.string().min(1).max(4000),
        caption: localized,
      }),
      answer: z.discriminatedUnion("format", [single, fixed, integer]),
    }),
    z.strictObject({
      ...deterministic,
      kind: z.literal("shortAnswer"),
      answer: z.discriminatedUnion("format", [integer, enumeration, fixed, shortText]),
    }),
    z.strictObject({
      ...common,
      kind: z.literal("practicalAssignment"),
      mode: z.literal("selfReported"),
      answer: reflection,
      criteria: z.array(localized).min(1).max(8),
      acknowledgeCriteria: z.literal(true).optional(),
      acknowledgment: localized,
    }),
  ])
  .refine((activity) => activity.versionId === `${activity.id}-v${activity.version}`, {
    message: "Activity version ID does not match its identity",
  });

export type ActivityDefinition = z.infer<typeof activityDefinitionSchema>;
export type AnswerContract = ActivityDefinition["answer"];
export type AnswerInput = string | string[];

export const publicPracticeRuleSchema = z.strictObject({
  activityVersionId: id,
  match: z.union([z.string().max(100), z.array(id).min(1).max(8)]),
  feedback: z.strictObject({ correct: localized, incorrect: localized }),
});
export type PublicPracticeRule = z.infer<typeof publicPracticeRuleSchema>;

export const practiceResultSchema = z.discriminatedUnion("mode", [
  z.strictObject({
    mode: z.literal("practice"),
    result: z.enum(["correct", "incorrect"]),
    explanation: text,
  }),
  z.strictObject({
    mode: z.literal("selfReported"),
    result: z.literal("reported"),
    explanation: text,
  }),
]);
export type PracticeResult = z.infer<typeof practiceResultSchema>;

const wholeNumber = /^(?:0|-?[1-9][0-9]{0,8})$/;
const integerPair = /^(?:0|-?[1-9][0-9]{0,8}) (?:0|-?[1-9][0-9]{0,8})$/;

/** Normalize only the documented format. Option IDs keep their exact spelling. */
export function normalizeAnswer(contract: AnswerContract, input: unknown): AnswerInput | undefined {
  if (contract.format === "multipleSelect" || contract.format === "order") {
    if (
      !Array.isArray(input) ||
      input.length === 0 ||
      (contract.format === "order"
        ? input.length !== contract.options.length
        : input.length > contract.maxSelections)
    )
      return;
    const optionsById = new Set(contract.options.map((option) => option.id));
    const selections = new Set<string>();
    for (const value of input) {
      if (typeof value !== "string" || !optionsById.has(value) || selections.has(value)) return;
      selections.add(value);
    }
    return contract.format === "order" ? [...selections] : [...selections].sort();
  }

  if (typeof input !== "string") return;
  if (contract.format === "reflection") {
    return input.length <= contract.maxLength ? input.trim() : undefined;
  }
  if (input.length > 100) return;

  if (contract.format === "singleChoice" || contract.format === "enum") {
    return contract.options.some((option) => option.id === input) ? input : undefined;
  }

  if (contract.format === "shortText") {
    const canonical = input.normalize("NFC").trim().replace(/ +/g, " ");
    if (!/^[\p{L}\p{N}_ -]{1,80}$/u.test(canonical)) return;
    return contract.caseSensitive ? canonical : canonical.toLocaleLowerCase("en");
  }
  const canonical = input.trim();
  const pattern = contract.format === "integer" ? wholeNumber : integerPair;
  return pattern.test(canonical) ? canonical : undefined;
}

export function parsePracticePublication(
  referencedVersions: Iterable<string>,
  definitions: unknown,
  rules: unknown,
) {
  const required = new Set(referencedVersions);
  const activities = z
    .array(activityDefinitionSchema)
    .max(40)
    .parse(definitions ?? []);
  const practiceRules = z
    .array(publicPracticeRuleSchema)
    .max(40)
    .parse(rules ?? []);
  const byVersion = new Map(activities.map((activity) => [activity.versionId, activity]));
  const byActivity = new Set(activities.map((activity) => activity.id));
  const publicRules = new Map(practiceRules.map((rule) => [rule.activityVersionId, rule]));

  if (
    byVersion.size !== activities.length ||
    byActivity.size !== activities.length ||
    publicRules.size !== practiceRules.length ||
    required.size !== byVersion.size ||
    [...required].some((versionId) => !byVersion.has(versionId))
  ) {
    throw new Error("Invalid activity publication links");
  }

  for (const [versionId, rule] of publicRules) {
    const activity = byVersion.get(versionId);
    if (
      activity?.mode !== "practice" ||
      normalizeAnswer(activity.answer, rule.match) === undefined
    ) {
      throw new Error("Invalid public practice rule");
    }
  }
  if (
    activities.some(
      (activity) => activity.mode === "practice" && !publicRules.has(activity.versionId),
    )
  ) {
    throw new Error("Missing public practice rule");
  }
  return { activities: byVersion, publicRules };
}

export function nextHint(shown: number, total: number) {
  return Math.min(shown + 1, total);
}
