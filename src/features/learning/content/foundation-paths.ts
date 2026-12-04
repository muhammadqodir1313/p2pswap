import type { CourseRelease, LessonReference, PathRelease } from "./schema.ts";

const copy = (uz: string, en: string) => ({ uz, en });

function lesson(id: string, title: ReturnType<typeof copy>): LessonReference {
  return { type: "lesson", id, revisionId: id + "-v1", title };
}

const courses: CourseRelease[] = [
  {
    courseId: "cpp-fundamentals",
    releaseId: "cpp-fundamentals-v1",
    version: 1,
    status: "published",
    title: copy("C++ asoslari", "C++ Fundamentals"),
    summary: copy(
      "Ombordagi buyumlar misolida o‘zgaruvchi va shartlar bilan ishlang.",
      "Use variables and conditions to track supplies in a shared workshop.",
    ),
    outcome: copy(
      "Qolgan buyumlar sonini hisoblang va zaxira chegarasiga yetganda ogohlantirishni yozing.",
      "Calculate remaining stock and write a warning that also handles the threshold boundary.",
    ),
    categoryIds: ["programming"],
    skillIds: ["cpp"],
    difficulty: "beginner",
    estimatedMinutes: 20,
    prerequisites: [],
    outline: [
      {
        type: "section",
        id: "values",
        title: copy("Qiymatlar va hisoblash", "Values and expressions"),
        children: [lesson("stock-count", copy("Zaxirani hisoblash", "Count the remaining stock"))],
      },
      {
        type: "section",
        id: "decisions",
        title: copy("Shartlar va chegaralar", "Conditions and boundaries"),
        children: [
          lesson("stock-warning", copy("Zaxira haqida ogohlantirish", "Decide when to restock")),
        ],
      },
    ],
  },
  {
    courseId: "interface-fundamentals",
    releaseId: "interface-fundamentals-v1",
    version: 1,
    status: "published",
    title: copy("Interfeys dizayni asoslari", "Interface Design Fundamentals"),
    summary: copy(
      "Kutubxona bron oynasini aniqroq va qulayroq qiling.",
      "Design a library booking form with a clear action and recoverable errors.",
    ),
    outcome: copy(
      "Asosiy amalni ajrating va foydalanuvchi kiritgan ma’lumotni saqlagan holda xatoni tushuntiring.",
      "Make the primary action easy to find and explain errors without losing the user’s input.",
    ),
    categoryIds: ["design"],
    skillIds: ["interface-design"],
    difficulty: "beginner",
    estimatedMinutes: 24,
    prerequisites: [],
    outline: [
      {
        type: "section",
        id: "first-impression",
        title: copy("Vizual tartib", "Visual hierarchy"),
        children: [
          lesson(
            "booking-action",
            copy("Bron qilish amalini ajratish", "Make the booking action clear"),
          ),
        ],
      },
      {
        type: "section",
        id: "recovery",
        title: copy("Holatlar va xatolar", "States and recovery"),
        children: [
          lesson("booking-errors", copy("Xatodan tiklanish", "Help users recover from an error")),
        ],
      },
    ],
  },
];

const paths: PathRelease[] = [
  { ...courses[0]!, pathId: "cpp-foundations", releaseId: "cpp-foundations-v1" },
  { ...courses[1]!, pathId: "design-foundations", releaseId: "design-foundations-v1" },
].map(({ pathId, releaseId, version, status, title, summary }, index) => ({
  pathId,
  releaseId,
  version,
  status,
  title,
  summary,
  courseReleaseIds: [courses[index]!.releaseId],
}));

export { courses as foundationCourses, paths as foundationPaths };
