import type { LearningManifest, LessonReference, OutlineNode } from "./schema.ts";
import { foundationCourses, foundationPaths } from "./foundation-paths.ts";
import { expandedTracks } from "./expanded/releases.ts";

export const pilotManifest = {
  categories: [
    { id: "programming", label: { uz: "Dasturlash", en: "Programming" } },
    { id: "web-development", label: { uz: "Veb dasturlash", en: "Web Development" } },
    { id: "ai-data", label: { uz: "Sun’iy intellekt va ma’lumotlar tahlili", en: "AI and Data" } },
    { id: "cybersecurity", label: { uz: "Kiberxavfsizlik", en: "Cybersecurity" } },
    { id: "design", label: { uz: "Dizayn", en: "Design" } },
    { id: "marketing", label: { uz: "Marketing", en: "Marketing" } },
    { id: "natural-sciences", label: { uz: "Tabiiy fanlar", en: "Natural Sciences" } },
    { id: "languages", label: { uz: "Tillar", en: "Languages" } },
    { id: "other-skills", label: { uz: "Boshqa ko‘nikmalar", en: "Other Skills" } },
  ],
  skills: [
    { id: "cpp", label: { uz: "C++", en: "C++" }, aliases: ["cpp", "c plus plus"] },
    { id: "python", label: { uz: "Python", en: "Python" }, aliases: ["python 3"] },
    { id: "html-css", label: { uz: "HTML va CSS", en: "HTML & CSS" }, aliases: ["HTML", "CSS"] },
    { id: "sql", label: { uz: "SQL", en: "SQL" }, aliases: ["SQLite", "PostgreSQL"] },
    {
      id: "digital-marketing",
      label: { uz: "Raqamli marketing", en: "Digital Marketing" },
      aliases: ["Marketing"],
    },
    {
      id: "data-structures-algorithms",
      label: { uz: "Ma’lumotlar tuzilmalari va algoritmlar", en: "Data Structures and Algorithms" },
      aliases: ["DSA", "Algoritmlar"],
    },
    {
      id: "computer-networks",
      label: { uz: "Kompyuter tarmoqlari", en: "Computer Networks" },
      aliases: ["Networking", "Tarmoqlar"],
    },
    {
      id: "cybersecurity",
      label: { uz: "Kiberxavfsizlik", en: "Cybersecurity" },
      aliases: ["Cyber security", "Axborot xavfsizligi"],
    },
    {
      id: "project-management",
      label: { uz: "Loyiha boshqaruvi", en: "Project Management" },
      aliases: ["PM", "Loyiha rahbarligi"],
    },
    {
      id: "prompt-engineering",
      label: { uz: "Prompt muhandisligi", en: "Prompt Engineering" },
      aliases: ["Prompting", "Prompt yozish"],
    },
    {
      id: "interface-design",
      label: { uz: "Interfeys dizayni", en: "Interface Design" },
      aliases: ["UI", "maket"],
    },
    { id: "physics", label: { uz: "Fizika", en: "Physics" }, aliases: ["fizika"] },
    { id: "chemistry", label: { uz: "Kimyo", en: "Chemistry" }, aliases: ["kimyo", "ximiya"] },
  ],
  courses: [
    {
      courseId: "cpp-expenses",
      releaseId: "cpp-expenses-v1",
      version: 1,
      status: "published",
      title: { uz: "C++ da xarajatni hisoblash" },
      summary: { uz: "Narx va miqdorni o‘zgaruvchilarda saqlang, so‘ng jami xarajatni hisoblang." },
      outcome: {
        uz: "Bitta mahsulot narxi, miqdori va jami xarajat o‘rtasidagi bog‘lanishni C++ misolida tushuntira olasiz.",
      },
      categoryIds: ["programming"],
      skillIds: ["cpp"],
      difficulty: "beginner",
      estimatedMinutes: 8,
      prerequisites: [],
      outline: [
        {
          type: "lesson",
          id: "calculate-expense",
          revisionId: "calculate-expense-v1",
          title: { uz: "Narx, miqdor va jami xarajat" },
        },
      ],
    },
    {
      courseId: "calculator-design",
      releaseId: "calculator-design-v1",
      version: 1,
      status: "published",
      title: { uz: "Hisoblagich interfeysini loyihalash" },
      summary: { uz: "Xarajat hisoblagichida qaysi tugma asosiy ekanini bir qarashda ko‘rsating." },
      outcome: {
        uz: "Hisoblash amalini ajratib ko‘rsatadigan, natijasi oson topiladigan ekran eskizini tuza olasiz.",
      },
      categoryIds: ["design"],
      skillIds: ["interface-design"],
      difficulty: "beginner",
      estimatedMinutes: 10,
      prerequisites: [],
      outline: [
        {
          type: "section",
          id: "visual-hierarchy",
          title: { uz: "Ekrandagi amallar tartibi" },
          children: [
            {
              type: "lesson",
              id: "primary-action",
              revisionId: "primary-action-v1",
              title: { uz: "Asosiy amalni ajratib ko‘rsatish" },
            },
          ],
        },
      ],
    },
  ],
  paths: [
    {
      pathId: "expense-calculator",
      releaseId: "expense-calculator-v1",
      version: 1,
      status: "published",
      title: { uz: "Oddiy xarajat hisoblagichi" },
      summary: {
        uz: "Xarajat qanday hisoblanishini tushuning va hisoblash tugmasi aniq ko‘rinadigan ekran eskizini chizing.",
      },
      courseReleaseIds: ["cpp-expenses-v1", "calculator-design-v1"],
    },
  ],
} satisfies LearningManifest;

function practiceLesson(lesson: LessonReference): LessonReference {
  return { ...lesson, revisionId: `${lesson.id}-v2` };
}

function practiceOutline(node: OutlineNode): OutlineNode {
  if (node.type === "lesson") return practiceLesson(node);
  if (node.type === "chapter") return { ...node, children: node.children.map(practiceLesson) };
  return {
    ...node,
    children: node.children.map((child) =>
      child.type === "lesson"
        ? practiceLesson(child)
        : { ...child, children: child.children.map(practiceLesson) },
    ),
  };
}

export const learningManifest: LearningManifest = {
  ...pilotManifest,
  courses: [
    ...expandedTracks.map((track) => track.course),
    ...foundationCourses.map((course) => ({ ...course, status: "archived" as const })),
    ...pilotManifest.courses.map((course) => ({ ...course, status: "archived" as const })),
    ...pilotManifest.courses.map((course) => ({
      ...course,
      releaseId: `${course.courseId}-v2`,
      version: 2,
      estimatedMinutes: course.estimatedMinutes + 5,
      outline: course.outline.map(practiceOutline),
    })),
  ],
  paths: [
    ...expandedTracks.map((track) => track.path),
    ...foundationPaths.map((path) => ({ ...path, status: "archived" as const })),
    ...pilotManifest.paths.map((path) => ({ ...path, status: "archived" as const })),
    ...pilotManifest.paths.map((path) => ({
      ...path,
      releaseId: `${path.pathId}-v2`,
      version: 2,
      courseReleaseIds: ["cpp-expenses-v2", "calculator-design-v2"],
    })),
  ],
};
