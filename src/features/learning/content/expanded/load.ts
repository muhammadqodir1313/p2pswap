import { expandedTracks } from "./releases.ts";
import { bilingual, type ExpansionModule, type Words } from "./types.ts";
import type { LessonBlock, LessonContent } from "../schema.ts";
import { chapterPractice } from "./practice.ts";

const loadDiscipline = {
  cpp: () => import("./cpp.ts").then((content) => content.cppModules),
  python: () => import("./python.ts").then((content) => content.pythonModules),
  web: () => import("./web.ts").then((content) => content.webModules),
  design: () => import("./design.ts").then((content) => content.designModules),
  sql: () => import("./sql.ts").then((content) => content.sqlModules),
  marketing: () => import("./marketing.ts").then((content) => content.marketingModules),
  networks: () => import("./networks.ts").then((content) => content.networksModules),
  cyber: () => import("./cyber.ts").then((content) => content.cyberModules),
  dsa: () => import("./dsa.ts").then((content) => content.dsaModules),
  prompt: () => import("./prompt.ts").then((content) => content.promptModules),
  pm: () => import("./pm.ts").then((content) => content.pmModules),
  physics: () => import("./physics.ts").then((content) => content.physicsModules),
  chemistry: () => import("./chemistry.ts").then((content) => content.chemistryModules),
} satisfies Record<string, () => Promise<ExpansionModule[]>>;

/** Authored modules of one expanded discipline (objectives, examples), loaded on demand. */
export const loadDisciplineModules = (discipline: keyof typeof loadDiscipline) =>
  loadDiscipline[discipline]();

const metadata = new Map(
  expandedTracks.flatMap((track) =>
    track.course.outline.flatMap((module) =>
      module.type === "section"
        ? module.children.flatMap((lesson) =>
            lesson.type === "lesson"
              ? [[lesson.revisionId, { track, lessonId: lesson.id }] as const]
              : [],
          )
        : [],
    ),
  ),
);

export const expandedRevisionIds = metadata.keys();
export const hasExpandedLesson = (revisionId: string) => metadata.has(revisionId);
export const choiceIds = ["a", "b", "c"] as const;
export const assessmentId = (lessonId: string) => lessonId + "-check";

export async function loadExpandedLesson(revisionId: string) {
  const entry = metadata.get(revisionId);
  if (!entry) throw new Error("Learning revision unavailable");
  const { track, lessonId } = entry;
  const modules = await loadDiscipline[track.discipline as keyof typeof loadDiscipline]();
  const authored = modules
    .flatMap((module) => module.lessons)
    .find((lesson) => lesson.id === lessonId);
  if (!authored) throw new Error("Published Learning content missing");
  const practice = chapterPractice[lessonId];
  const example = authored.example;

  function blocks(locale: 0 | 1): LessonBlock[] {
    const heading = (id: string, label: Words): LessonBlock => ({
      id,
      version: 1,
      type: "heading",
      text: label[locale],
    });
    const paragraph = (id: string, copy: Words): LessonBlock => ({
      id,
      version: 1,
      type: "text",
      text: copy[locale],
    });
    return [
      heading("objective", ["Maqsad", "Objective"]),
      paragraph("objective-copy", authored!.objective),
      paragraph("explanation", authored!.explanation),
      "source" in example
        ? {
            id: "worked-example",
            version: 1,
            type: "codeExample",
            language: authored!.language ?? track.language ?? "text",
            caption: example.caption[locale],
            source: example.source,
          }
        : {
            id: "worked-example",
            version: 1,
            type: "comparison",
            caption: example.caption[locale],
            headers: locale === 0 ? ["Holat", "Izoh"] : ["Case", "Explanation"],
            rows: example.rows.map(([left, right]) => [left[locale], right[locale]]),
          },
      heading("guided-task", ["Amaliy mashq", "Try it"]),
      paragraph("task", authored!.activity),
      ...(practice
        ? [
            {
              id: "formative",
              version: 1,
              type: "activity",
              activityVersionId: practice.activity.versionId,
            } as const,
          ]
        : []),
      heading("takeaway", ["Xulosa", "Takeaway"]),
      paragraph("summary", authored!.summary),
    ];
  }
  const id = assessmentId(lessonId);
  const lesson: LessonContent = {
    revisionId,
    schemaVersion: 1,
    locales: { uz: blocks(0), en: blocks(1) },
  };
  return {
    default: lesson,
    estimatedMinutes: authored.minutes,
    activities: practice ? [practice.activity] : [],
    publicPracticeRules: practice?.rule ? [practice.rule] : [],
    assessment: {
      id,
      version: id + "-v1",
      lessonId,
      lessonRevision: revisionId,
      required: true,
      kind: "single" as const,
      prompt: authored.question.prompt[0],
      promptEn: authored.question.prompt[1],
      success: bilingual(authored.question.explanation),
      options: choiceIds.map((choice, i) => ({
        id: choice,
        label: authored.question.options[i]![0],
        labelEn: authored.question.options[i]![1],
      })),
    },
  };
}
