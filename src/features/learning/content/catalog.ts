import { learningManifest } from "./manifest.ts";
import { expandedRevisionIds, hasExpandedLesson, loadExpandedLesson } from "./expanded/load.ts";
import type { VerifiedActivity } from "../persistence/publication.ts";
import { parsePracticePublication } from "../activities/schema.ts";
import {
  courseLessons,
  difficulties,
  parseLessonRevision,
  validateManifest,
  type CourseRelease,
  type LearningManifest,
  type PathRelease,
} from "./schema.ts";

type LessonModule = {
  default: unknown;
  estimatedMinutes?: number;
  activities?: unknown;
  publicPracticeRules?: unknown;
  assessment?: VerifiedActivity;
};
const lessonLoaders = new Map<string, () => Promise<LessonModule>>([
  ["calculate-expense-v1", () => import("./lessons/calculate-expense-v1.ts")],
  ["primary-action-v1", () => import("./lessons/primary-action-v1.ts")],
  ["calculate-expense-v2", () => import("./lessons/calculate-expense-v2.ts")],
  ["primary-action-v2", () => import("./lessons/primary-action-v2.ts")],
  [
    "stock-count-v1",
    async () => {
      const { stockCount, stockPractice, stockRule } =
        await import("./lessons/foundation-lessons.ts");
      return { default: stockCount, activities: [stockPractice], publicPracticeRules: [stockRule] };
    },
  ],
  [
    "stock-warning-v1",
    async () => ({ default: (await import("./lessons/foundation-lessons.ts")).stockWarning }),
  ],
  [
    "booking-action-v1",
    async () => {
      const { bookingAction, bookingPractice } = await import("./lessons/foundation-lessons.ts");
      return { default: bookingAction, activities: [bookingPractice] };
    },
  ],
  [
    "booking-errors-v1",
    async () => ({ default: (await import("./lessons/foundation-lessons.ts")).bookingErrors }),
  ],
]);

export const catalog = validateManifest(learningManifest, [
  ...lessonLoaders.keys(),
  ...expandedRevisionIds,
]);

export async function loadLesson(revisionId: string) {
  const loader =
    lessonLoaders.get(revisionId) ??
    (hasExpandedLesson(revisionId) ? () => loadExpandedLesson(revisionId) : undefined);
  if (!loader) throw new Error("Learning revision unavailable");
  const module = await loader();
  const lesson = parseLessonRevision(module.default, revisionId);
  const references = (lesson.locales["uz"] ?? [])
    .filter((block) => block.type === "activity")
    .map((block) => block.activityVersionId);
  const known = new Set(references);
  for (const blocks of Object.values(lesson.locales)) {
    const versions = blocks
      .filter((block) => block.type === "activity")
      .map((block) => block.activityVersionId);
    if (
      new Set(versions).size !== versions.length ||
      versions.length !== known.size ||
      versions.some((version) => !known.has(version))
    ) {
      throw new Error("Duplicate or unlocalized activity reference");
    }
  }
  const practice = parsePracticePublication(known, module.activities, module.publicPracticeRules);
  return {
    ...lesson,
    ...practice,
    assessment: module.assessment,
    estimatedMinutes: module.estimatedMinutes,
  };
}

export const searchLimit = 80;

export function normalizeLearningSearch(value: string) {
  return value
    .normalize("NFKC")
    .toLocaleLowerCase("uz")
    .replace(/[‘’ʻʼ`]/g, "'")
    .trim()
    .replace(/\s+/g, " ");
}

export type CatalogFilters = {
  category?: string;
  skill?: string;
  difficulty?: (typeof difficulties)[number];
  q?: string;
};

export function readCatalogFilters(raw: Record<string, unknown>): CatalogFilters {
  const { category, skill, difficulty, q } = raw;
  const result: CatalogFilters = {};
  if (typeof q === "string" && q.trim()) result.q = q.slice(0, searchLimit).trim();
  if (
    typeof category === "string" &&
    learningManifest.categories.some((item) => item.id === category)
  )
    result.category = category;
  if (typeof skill === "string" && learningManifest.skills.some((item) => item.id === skill))
    result.skill = skill;
  const level = difficulties.find((item) => item === difficulty);
  if (level) result.difficulty = level;
  return result;
}

export function findCourses(manifest: LearningManifest, filters: CatalogFilters) {
  const query = normalizeLearningSearch(filters.q ?? "");
  return manifest.courses.filter((course) => {
    if (
      course.status !== "published" ||
      (filters.category && !course.categoryIds.includes(filters.category)) ||
      (filters.skill && !course.skillIds.includes(filters.skill)) ||
      (filters.difficulty && course.difficulty !== filters.difficulty)
    )
      return false;
    if (!query) return true;

    const searchTerms = [
      ...Object.values(course.title),
      ...Object.values(course.summary),
      ...manifest.categories
        .filter((category) => course.categoryIds.includes(category.id))
        .flatMap((category) => Object.values(category.label)),
      ...manifest.skills
        .filter((skill) => course.skillIds.includes(skill.id))
        .flatMap((skill) => [...Object.values(skill.label), ...skill.aliases]),
    ];
    return normalizeLearningSearch(searchTerms.join(" ")).includes(query);
  });
}

export function contentCopy(value: Record<string, string>, language: "uz" | "en") {
  return value[language] ?? value["uz"] ?? "";
}

export function pathCourses(manifest: LearningManifest, path: PathRelease) {
  return path.courseReleaseIds.flatMap((releaseId) =>
    manifest.courses.filter(
      (course) =>
        course.releaseId === releaseId &&
        (course.status === "published" ||
          (path.status === "archived" && course.status === "archived")),
    ),
  );
}

export function findPaths(manifest: LearningManifest, filters: CatalogFilters) {
  const { q, ...metadata } = filters;
  const matchingCourses = findCourses(manifest, metadata);
  const matchingText = findCourses(manifest, filters);
  const query = normalizeLearningSearch(q ?? "");
  return manifest.paths.filter((path) => {
    if (path.status !== "published") return false;
    const matched = matchingCourses.filter((course) =>
      path.courseReleaseIds.includes(course.releaseId),
    );
    if (matched.length === 0) return false;
    const copy = [...Object.values(path.title), ...Object.values(path.summary)].join(" ");
    return (
      !query ||
      normalizeLearningSearch(copy).includes(query) ||
      matched.some((course) => matchingText.includes(course))
    );
  });
}

export function pinnedReleaseSearch(search: Record<string, unknown>): { release?: string } {
  const release = search["release"];
  return typeof release === "string" && /^[a-z0-9-]{1,64}$/.test(release) ? { release } : {};
}

export function courseForLesson(
  manifest: LearningManifest,
  courseId: string,
  lessonId: string,
  releaseId?: string,
) {
  const available = manifest.courses.filter(
    (course) =>
      course.courseId === courseId &&
      course.status !== "draft" &&
      course.status !== "withdrawn" &&
      courseLessons(course).some((lesson) => lesson.id === lessonId),
  );
  if (releaseId) return available.find((course) => course.releaseId === releaseId);
  return (
    available.find((course) => course.status === "published") ??
    available.reduce<CourseRelease | undefined>(
      (latest, course) => (!latest || course.version > latest.version ? course : latest),
      undefined,
    )
  );
}

export function publishedCourse(
  manifest: LearningManifest,
  courseId: string,
): CourseRelease | undefined {
  return manifest.courses.find(
    (course) => course.courseId === courseId && course.status === "published",
  );
}
