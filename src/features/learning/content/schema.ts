import { z } from "zod";

const id = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .max(64);
const copy = z.string().trim().min(1).max(4000);
const locale = z.string().regex(/^[a-z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/);
const localized = z.record(locale, copy).refine((value) => Boolean(value["uz"]), {
  message: "Uzbek copy is required",
});
const status = z.enum(["draft", "published", "archived", "withdrawn"]);
const unique = (ids: readonly string[]) => new Set(ids).size === ids.length;
const ids = z.array(id).max(50).refine(unique);
export const difficulties = ["beginner", "intermediate", "advanced"] as const;

const blockIdentity = { id, version: z.literal(1) };
export const lessonBlockSchema = z.discriminatedUnion("type", [
  z.strictObject({ ...blockIdentity, type: z.literal("heading"), text: copy }),
  z.strictObject({ ...blockIdentity, type: z.literal("text"), text: copy }),
  z.strictObject({ ...blockIdentity, type: z.literal("activity"), activityVersionId: id }),
  z.strictObject({
    ...blockIdentity,
    type: z.literal("comparison"),
    caption: copy,
    headers: z.tuple([copy, copy]),
    rows: z
      .array(z.tuple([copy, copy]))
      .min(1)
      .max(8),
  }),
  z.strictObject({
    ...blockIdentity,
    type: z.literal("codeExample"),
    language: z.enum(["cpp", "python", "html", "css", "sql", "text"]),
    caption: copy,
    source: z.string().min(1).max(12000),
  }),
  z.strictObject({
    ...blockIdentity,
    type: z.literal("practicalAssignment"),
    text: copy,
    steps: z.array(copy).min(1).max(8),
  }),
]);
export type LessonBlock = z.infer<typeof lessonBlockSchema>;

export const lessonContentSchema = z.strictObject({
  schemaVersion: z.literal(1),
  revisionId: id,
  locales: z
    .record(
      locale,
      z
        .array(lessonBlockSchema)
        .min(1)
        .max(40)
        .refine((blocks) => unique(blocks.map((block) => block.id)), {
          message: "Duplicate lesson block ID",
        }),
    )
    .refine((value) => Boolean(value["uz"]), { message: "Uzbek lesson blocks are required" }),
});
export type LessonContent = z.infer<typeof lessonContentSchema>;

const lesson = z.strictObject({
  type: z.literal("lesson"),
  id,
  revisionId: id,
  title: localized,
});
const chapter = z.strictObject({
  type: z.literal("chapter"),
  id,
  title: localized,
  children: z.array(lesson).min(1).max(50),
});
const section = z.strictObject({
  type: z.literal("section"),
  id,
  title: localized,
  children: z
    .array(z.discriminatedUnion("type", [lesson, chapter]))
    .min(1)
    .max(50),
});
const outlineNode = z.discriminatedUnion("type", [lesson, section, chapter]);
export type OutlineNode = z.infer<typeof outlineNode>;
export type LessonReference = z.infer<typeof lesson>;

const course = z.strictObject({
  courseId: id,
  releaseId: id,
  version: z.number().int().positive(),
  status,
  title: localized,
  summary: localized,
  outcome: localized,
  categoryIds: ids.refine((value) => value.length > 0),
  skillIds: ids,
  difficulty: z.enum(difficulties),
  estimatedMinutes: z.number().int().min(1).max(6000),
  prerequisites: ids,
  outline: z.array(outlineNode).max(50),
});
export type CourseRelease = z.infer<typeof course>;

const path = z.strictObject({
  pathId: id,
  releaseId: id,
  version: z.number().int().positive(),
  status,
  title: localized,
  summary: localized,
  courseReleaseIds: ids.refine((value) => value.length > 0),
});
export type PathRelease = z.infer<typeof path>;

const manifestSchema = z.strictObject({
  categories: z.array(z.strictObject({ id, label: localized })).max(50),
  skills: z
    .array(z.strictObject({ id, label: localized, aliases: z.array(copy).max(15) }))
    .max(100),
  courses: z.array(course).max(200),
  paths: z.array(path).max(100),
});
export type LearningManifest = z.infer<typeof manifestSchema>;

function flattenOutline(outline: readonly OutlineNode[]): OutlineNode[] {
  return outline.flatMap((node) =>
    node.type === "lesson" ? [node] : [node, ...flattenOutline(node.children)],
  );
}

export function courseLessons(courseRelease: CourseRelease): LessonReference[] {
  return flattenOutline(courseRelease.outline).filter((node) => node.type === "lesson");
}

export function validateManifest(input: unknown, lessonRevisionIds: Iterable<string>) {
  const knownRevisions = new Set(lessonRevisionIds);
  return manifestSchema
    .superRefine((manifest, context) => {
      const fail = (message: string) => context.addIssue({ code: "custom", message });
      const categories = new Set(manifest.categories.map((category) => category.id));
      const skills = new Set(manifest.skills.map((skill) => skill.id));
      const releases = new Map(manifest.courses.map((item) => [item.releaseId, item]));
      const published = new Map(
        manifest.courses
          .filter((item) => item.status === "published")
          .map((item) => [item.courseId, item]),
      );

      for (const [name, values] of [
        ["category", manifest.categories.map((item) => item.id)],
        ["skill", manifest.skills.map((item) => item.id)],
        ["release", [...manifest.courses, ...manifest.paths].map((item) => item.releaseId)],
        ["course version", manifest.courses.map((item) => `${item.courseId}/${item.version}`)],
        ["path version", manifest.paths.map((item) => `${item.pathId}/${item.version}`)],
        [
          "published course",
          manifest.courses
            .filter((item) => item.status === "published")
            .map((item) => item.courseId),
        ],
        [
          "published path",
          manifest.paths.filter((item) => item.status === "published").map((item) => item.pathId),
        ],
      ] as const) {
        if (!unique(values)) fail(`Duplicate ${name} ID`);
      }

      const revisionOwners = new Map<string, string>();
      for (const item of manifest.courses) {
        const nodes = flattenOutline(item.outline);
        const lessons = courseLessons(item);
        if (!unique(nodes.map((node) => node.id)))
          fail(`Duplicate outline ID in ${item.releaseId}`);
        if (item.categoryIds.some((value) => !categories.has(value)))
          fail(`Unknown category in ${item.releaseId}`);
        if (item.skillIds.some((value) => !skills.has(value)))
          fail(`Unknown skill in ${item.releaseId}`);
        if (
          item.prerequisites.some(
            (value) =>
              value === item.courseId ||
              !manifest.courses.some((candidate) => candidate.courseId === value),
          )
        ) {
          fail(`Invalid prerequisite in ${item.releaseId}`);
        }
        if (item.status === "published" && !lessons.length) {
          fail(`Missing published lesson in ${item.releaseId}`);
        }
        for (const entry of lessons) {
          if (!knownRevisions.has(entry.revisionId)) {
            fail(`Unknown lesson revision in ${item.releaseId}: ${entry.revisionId}`);
          }
          const owner = `${item.courseId}/${entry.id}`;
          const previous = revisionOwners.get(entry.revisionId);
          if (previous && previous !== owner)
            fail(`Duplicate lesson revision identity: ${entry.revisionId}`);
          revisionOwners.set(entry.revisionId, owner);
        }
      }
      const visiting = new Set<string>();
      const checked = new Set<string>();
      function checkPrerequisites(courseId: string) {
        if (visiting.has(courseId)) {
          fail(`Circular prerequisite at ${courseId}`);
          return;
        }
        if (checked.has(courseId)) return;
        visiting.add(courseId);
        for (const requirement of published.get(courseId)?.prerequisites ?? [])
          checkPrerequisites(requirement);
        visiting.delete(courseId);
        checked.add(courseId);
      }
      for (const courseId of published.keys()) checkPrerequisites(courseId);

      for (const path of manifest.paths) {
        if (
          path.courseReleaseIds.some(
            (value) =>
              !releases.has(value) ||
              (path.status === "published" && releases.get(value)?.status !== "published"),
          )
        ) {
          fail(`Unavailable course release in ${path.releaseId}`);
        }
      }
    })
    .safeParse(input);
}

export function parseLessonRevision(value: unknown, revisionId: string) {
  const result = lessonContentSchema.parse(value);
  if (result.revisionId !== revisionId) throw new Error("Learning revision mismatch");
  return result;
}
