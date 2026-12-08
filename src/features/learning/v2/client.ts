import { useTranslation } from "@/lib/i18n";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { useLearningScope } from "../persistence/scope";
import type { PrivateScope } from "../persistence/scope";
import data from "./pilot.json";

export type Bilingual = { en: string; uz: string };
export type Locale = keyof Bilingual;
type Option = { id: string; label: Bilingual };
export type Criterion = { id: string; label: Bilingual; critical: boolean; points: number };
export type Activity = {
  id: string;
  revision: string;
  lessonId: string;
  kind: "choice" | "fields";
  purpose: "knowledge" | "independent" | "transfer";
  title: Bilingual;
  prompt: Bilingual;
  options?: Option[];
  fields?: (Option & { options: Option[] })[];
  criteria: Criterion[];
};
export type Lesson = {
  id: string;
  revision: string;
  title: Bilingual;
  objective: Bilingual;
  competencyId: string;
  minutes: number;
  difficulty: string;
  theory: Bilingual;
  workedExample: Bilingual;
  guidedPractice: Bilingual;
  commonMistakes: Bilingual;
  summary: Bilingual;
  review: Bilingual;
  activityIds: string[];
};
type Pilot = {
  id: string;
  track: { id: string; title: Bilingual };
  course: { id: string; revision: string; title: Bilingual; summary: Bilingual };
  sections: { id: string; title: Bilingual; moduleIds: string[] }[];
  modules: { id: string; revision: string; title: Bilingual; lessonIds: string[] }[];
  lessons: Lesson[];
  activities: Activity[];
  competencies: { id: string; requires: string[]; objective: Bilingual }[];
};
export const pilot = data as unknown as Pilot;
/** Study edition of the HTML va CSS pilot lessons (lesson route `edition` search). */
export const studyEdition = "web-layout-study-r2";

const xpValue = z.number().int().nonnegative().max(1_000_000_000);
const lessonState = z.object({
  state: z.enum([
    "not-started",
    "viewed",
    "attempted",
    "guided",
    "knowledge",
    "independent",
    "transfer",
    "remediation",
    "mastered",
  ]),
  passed: z.array(z.string()).max(64),
  criteria: z.record(z.string(), z.boolean()),
  mastered: z.boolean(),
});
const snapshot = z.object({
  enrolled: z.boolean(),
  lessonStates: z.record(z.string(), lessonState),
  xp: z.object({
    epoch: z.string().nullable(),
    lifetimeXp: xpValue.nullable(),
    weeklyXp: xpValue.nullable().optional(),
  }),
});
const ticket = z.object({ attemptToken: z.string().max(4096), expiresAt: z.number() });
const result = z.object({
  outcome: z.enum(["passed", "retry"]),
  criteria: z.record(z.string(), z.boolean()),
  lessonId: z.string(),
  mastered: z.boolean(),
  masteryEarned: z.boolean().optional(),
  xp: z.object({ earned: xpValue, lifetimeXp: xpValue }).optional(),
  replayed: z.boolean(),
});
export type Progress = z.infer<typeof snapshot>;
export type Result = z.infer<typeof result>;
export type Answer = string | Record<string, string>;

export function usePilot() {
  const scope = useLearningScope();
  const generation = scope?.session?.state === "active" ? scope.session.generation : undefined;
  const owner = scope && generation && !scope.closing ? { scope, generation } : null;
  const query = useQuery({
    queryKey: [...(scope?.key ?? ["learning-disabled"]), generation, "v2", pilot.id],
    queryFn: () => pilotApi(owner!).get(),
    enabled: Boolean(owner),
    retry: false,
  });
  return {
    owner,
    query,
    progress: owner && !query.isError ? query.data : undefined,
    pending: scope?.pending || (!!owner && query.isPending),
  };
}
export type Owner = { scope: PrivateScope; generation: string };

export function pilotApi({ scope, generation }: Owner) {
  const call = <T>(name: string, input: object, schema: z.ZodType<T>) =>
    scope.run(() => scope.api.call(name, input, schema), generation);
  return {
    get: () => call("getLearningV2", { generation }, snapshot),
    enroll: () => call("enrollLearningV2", { generation }, snapshot),
    mark: (lessonId: string, action: "guided" | "viewed") =>
      call("markLearningV2", { generation, lessonId, action }, snapshot),
    begin: (activityId: string) => call("beginLearningV2", { generation, activityId }, ticket),
    submit: (attemptToken: string, answer: Answer) =>
      call("submitLearningV2", { attemptToken, answer }, result),
    cancel: (attemptToken: string) => call("cancelLearningV2", { attemptToken }, z.unknown()),
  };
}

export function requiredLessons(lesson: Lesson) {
  const prerequisite = pilot.competencies.find((row) => row.id === lesson.competencyId);
  return (prerequisite?.requires ?? []).flatMap((id) =>
    pilot.lessons.filter(({ competencyId }) => id === competencyId),
  );
}

export const canStart = (lesson: Lesson, progress?: Progress) =>
  requiredLessons(lesson).every(({ id }) => progress?.lessonStates[id]?.mastered === true);

export const useLanguage = () => useTranslation().interfaceLanguage;
export const local = (locale: Locale) => (en: string, uz: string) => (locale === "en" ? en : uz);
