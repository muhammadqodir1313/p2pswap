import { useEffect, useMemo, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, BookOpen } from "lucide-react";
import { useTranslation } from "@/lib/i18n";
import { catalog, contentCopy, pathCourses } from "../content/catalog";
import { choiceIds, loadDisciplineModules } from "../content/expanded/load";
import { spread, useJump } from "../course-ui/jump";
import type { JumpQuestion } from "../course-ui/JumpQuiz";
import { verifiedRelease } from "../persistence/publication";
import { useLearningScope } from "../persistence/scope";
import type { ExpansionLesson } from "../content/expanded/types";
import { CraftedJourney, type JourneyUnit } from "../course-ui/CraftedJourney";
import type { JourneyEntry } from "../course-ui/journey-entry";
import type { NodeState } from "../course-ui/lesson-kind";
import { LearningResourceError, LearningState } from "../LearningPrimitives";
import { useJourneyProgress } from "../persistence/journey-progress";
import { local, useLanguage } from "../v2/client";
import { journeyPilots } from "./pilots";
import "../v2/v2.css";
import "../v2/learning-rebuild.css";
import "./course-journey.css";

const motif = (index: number) => index % 5;

/**
 * Adapter that shows a published expanded path (C++, SQL, networks and others) in the shared
 * Crafted Journey.
 * Lesson ids, routes and progress are the existing ones: structure from the catalog release,
 * objectives and durations from the authored course source, states and Resume from the
 * server-verified enrollment (`useJourneyProgress`). It adds no content and writes nothing.
 */
export default function CourseJourney({
  pathId,
  current,
}: {
  pathId: string;
  /** `releaseId:lessonId` of the lesson the learner came back from. */
  current?: string | undefined;
}) {
  const { t: i18n, i18n: translator, interfaceLanguage } = useTranslation();
  const locale = useLanguage();
  const t = local(locale);
  const pilot = journeyPilots[pathId];
  const path = catalog.success
    ? catalog.data.paths.find((item) => item.pathId === pathId && item.status === "published")
    : undefined;
  const courses = catalog.success && path ? pathCourses(catalog.data, path) : [];
  const map = useJourneyProgress(courses);
  const content = useQuery({
    queryKey: ["learning-journey-content", pilot?.discipline],
    enabled: Boolean(pilot),
    queryFn: () => loadDisciplineModules(pilot!.discipline),
    staleTime: Infinity,
    retry: false,
  });
  const heading = useRef<HTMLHeadingElement>(null);
  const scope = useLearningScope();
  const cache = useQueryClient();
  const firstModules = map.courseRows[0]?.modules;
  const unitIds = useMemo(
    () => (firstModules ?? []).map((module) => module.key.replace(/^module:/, "")),
    [firstModules],
  );
  const [jumped, setJumped] = useJump(scope?.uid, pathId, unitIds);
  const returning = Boolean(current);
  useEffect(() => {
    if (!returning) heading.current?.focus({ preventScroll: true });
  }, [returning]);

  if (!catalog.success) return <LearningResourceError />;
  const row = map.courseRows[0];
  if (!pilot || !path || !row) return <LearningState title={i18n("learning.pathUnavailable")} />;
  const { course } = row;
  const word = (pair: readonly [string, string]) => pair[locale === "uz" ? 0 : 1];
  const authored = new Map<string, ExpansionLesson>(
    (content.data ?? []).flatMap((module) => module.lessons.map((lesson) => [lesson.id, lesson])),
  );
  const target = map.primary;
  const resumeId = target?.course.releaseId === course.releaseId ? target.lesson.id : undefined;
  const loading = map.state === "loading";
  const search = course.status === "archived" ? { release: course.releaseId } : undefined;
  const focusId = current?.startsWith(course.releaseId + ":")
    ? current.slice(course.releaseId.length + 1)
    : undefined;
  // Step by step (founder, 13 December 2026): only the first unfinished required lesson is open.
  // Units before the one the learner jumped to stay open; the jumped unit starts fresh.
  const gated = new Set<string>();
  const jumpAt = jumped ? unitIds.indexOf(jumped) : -1;
  if (row.source?.state === "known") {
    let open = true;
    row.modules.forEach((module, m) => {
      if (m < jumpAt) return;
      if (m === jumpAt) open = true;
      for (const node of module.nodes) {
        if (node.state === "verified") continue;
        if (!open) gated.add(node.lesson.id);
        else if (node.activityId) open = false;
      }
    });
  }
  const activities = verifiedRelease(course.releaseId)?.activities ?? [];
  let enrolled = Boolean(row.source?.enrollment);
  /** Answers go to the server check: a correct one verifies that lesson for real. */
  const check = async (activityId: string, choice: number) => {
    const generation = scope?.session?.state === "active" ? scope.session.generation : null;
    const activity = activities.find(({ id }) => id === activityId);
    const answer = choiceIds[choice];
    if (!scope || !generation || !activity || !answer) throw new Error("unavailable");
    if (!enrolled) {
      await scope.run(() => scope.api.enroll(generation, course.releaseId), generation);
      enrolled = true;
    }
    const { attemptToken } = await scope.run(
      () =>
        scope.api.begin({
          generation,
          courseReleaseId: course.releaseId,
          activityId,
          activityVersionId: activity.version,
          lessonRevisionId: activity.lessonRevision,
        }),
      generation,
    );
    const ack = await scope.run(() => scope.api.submit(attemptToken, answer), generation);
    void cache.invalidateQueries({ queryKey: [...scope.key, generation] });
    return ack.outcome === "passed";
  };
  const jumpQuestions = (unitIndex: number): JumpQuestion[] =>
    spread(
      row.modules
        .slice(0, unitIndex)
        .flatMap((module) => module.nodes)
        .flatMap((node) => {
          const lesson = authored.get(node.lesson.id);
          const activityId = node.activityId;
          return node.state !== "verified" && activityId && lesson
            ? [{ id: node.lesson.id, activityId, question: lesson.question }]
            : [];
        }),
      5,
    ).map(({ id, activityId, question }) => ({
      id,
      prompt: word(question.prompt),
      choices: question.options.map(word),
      check: (choice) => check(activityId, choice),
    }));
  let number = 0;

  const units: JourneyUnit[] = row.modules.map((module, index) => {
    const id = module.key.replace(/^module:/, "");
    const entries = module.nodes.map(({ lesson, state: progress }): JourneyEntry => {
      const lessonContent = authored.get(lesson.id);
      const state: NodeState =
        progress === "verified"
          ? "verified"
          : progress === "unavailable" || gated.has(lesson.id)
            ? "locked"
            : lesson.id === resumeId
              ? "current"
              : "available";
      const stateLabel =
        state === "verified"
          ? i18n("learning.journey.verified")
          : state === "current"
            ? t("Up next", "Navbatdagi")
            : progress === "unknown"
              ? loading
                ? i18n("learning.progress.loadingCourse")
                : i18n("learning.journey.unknown")
              : state === "locked"
                ? t("Closed", "Yopiq")
                : i18n("learning.journey.available");
      const code = lessonContent ? "source" in lessonContent.example : false;
      number += 1;
      return {
        id: lesson.id,
        title: contentCopy(lesson.title, interfaceLanguage),
        ...(lessonContent ? { objective: word(lessonContent.objective) } : {}),
        ...(lessonContent ? { minutes: lessonContent.minutes } : {}),
        kind: code ? "code" : "theory",
        state,
        stateLabel,
        kindLabel: code
          ? t("Lesson with code", "Kod bilan dars")
          : t("Concept lesson", "Tushuncha darsi"),
        actionLabel:
          state === "verified"
            ? i18n("learning.journey.review")
            : state === "current" && target?.action === "resume"
              ? t("Continue lesson", "Darsni davom ettirish")
              : t("Start lesson", "Darsni boshlash"),
        lockReason: gated.has(lesson.id)
          ? t("Finish the previous lesson first.", "Avval oldingi darsni tugating.")
          : i18n("learning.journey.unavailable"),
        reached: state === "verified" || state === "current",
        number,
        link: { courseId: course.courseId, lessonId: lesson.id, ...(search ? { search } : {}) },
      };
    });
    const total = entries.length;
    const done = entries.filter(({ state }) => state === "verified").length;
    const minutes = entries.reduce((sum, entry) => sum + (entry.minutes ?? 0), 0);
    return {
      id,
      title: contentCopy(module.title, interfaceLanguage),
      motif: motif(index),
      meta:
        (module.verified === null
          ? t("Progress loading", "Natijalar yuklanmoqda")
          : `${done}/${total} ${t("verified", "tasdiqlangan")}`) +
        (minutes ? ` · ${minutes} ${t("min", "daqiqa")}` : ""),
      share: total ? Math.round((done / total) * 100) : 0,
      jump:
        index > 0 && module.nodes[0] && gated.has(module.nodes[0].lesson.id)
          ? () => jumpQuestions(index)
          : undefined,
      done,
      total,
      entries,
    };
  });
  const resumeEntry = units.flatMap(({ entries }) => entries).find(({ id }) => id === resumeId);
  const resumeLabel =
    target?.action === "resume"
      ? i18n("learning.journey.resume")
      : target?.action === "start"
        ? i18n("learning.journey.start")
        : target?.action === "review"
          ? i18n("learning.journey.review")
          : i18n("learning.journey.open");
  const verified = map.verified;

  return (
    <article
      className="lv2 lv2-page lv2-course-journey"
      data-rebuild="journey"
      data-interactive=""
      data-course={pilot.discipline}
      aria-labelledby="course-journey-title"
    >
      <nav className="lv2-course-nav" aria-label={t("Course navigation", "Kurs navigatsiyasi")}>
        <Link className="lr-action" to="/learn/catalog">
          <ArrowLeft size={17} aria-hidden="true" />{" "}
          <span className="lr-nav-label">{t("Learning catalog", "O‘quv katalogi")}</span>
        </Link>
        <Link
          className="lr-action"
          to="/learn/courses/$courseId"
          params={{ courseId: course.courseId }}
        >
          <BookOpen aria-hidden="true" />
          <span className="lr-nav-label">{t("Course outline", "Kurs rejasi")}</span>
        </Link>
      </nav>
      <header className="lv2-course-intro lr-hero">
        <p className="lr-kicker">{pilot.kicker}</p>
        <h1 id="course-journey-title" ref={heading} tabIndex={-1}>
          {contentCopy(path.title, interfaceLanguage)}
        </h1>
        <p>{contentCopy(path.summary, interfaceLanguage)}</p>
      </header>
      {content.isError ? (
        <p role="alert">
          {t("The course map could not load.", "Kurs xaritasi yuklanmadi.")}{" "}
          <button className="lr-action" type="button" onClick={() => void content.refetch()}>
            {i18n("learning.retry")}
          </button>
        </p>
      ) : content.isPending ? (
        <p role="status">{i18n("learning.progress.loadingCourse")}</p>
      ) : (
        <CraftedJourney
          idPrefix={pilot.discipline + "-preview-"}
          cardId="course-journey-card"
          labelledBy="course-journey-title"
          kicker={pilot.kicker}
          title={contentCopy(course.title, interfaceLanguage)}
          progress={
            verified === null
              ? map.state === "unavailable"
                ? i18n("learning.progress.unavailable")
                : i18n("learning.progress.loadingCourse")
              : translator.t("learning.journey.verifiedCount", {
                  passed: verified,
                  total: map.required,
                })
          }
          share={verified && map.required ? Math.round((verified / map.required) * 100) : 0}
          resume={
            target && resumeEntry
              ? { link: resumeEntry.link, label: resumeLabel, title: resumeEntry.title }
              : undefined
          }
          units={units}
          onJumped={setJumped}
          {...(focusId ? { focus: focusId } : {})}
          cue={
            target?.action === "resume"
              ? i18n("learning.journey.resumeHint")
              : i18n("learning.journey.startHint")
          }
          note={t(
            "Lessons count once their check question is verified. Queries you try in a lesson run only in your browser on sample tables and are not graded: 0 XP.",
            "Dars oxiridagi tekshiruv savoli tasdiqlangach dars hisoblanadi. Darsda sinab ko‘rgan so‘rovlaringiz faqat brauzeringizda, namunaviy jadvallarda ishlaydi va baholanmaydi: 0 XP.",
          )}
        />
      )}
    </article>
  );
}
