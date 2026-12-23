import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { lazy, Suspense, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth";
import { useTranslation } from "@/lib/i18n";
import { LessonActivity } from "./activities/LessonActivity";
import { localPracticeAdapter } from "./activities/attempt";
import { catalog, contentCopy, courseForLesson, loadLesson } from "./content/catalog";
import { journeyNodeKey } from "./journey-model";
import { courseLessons, type LessonBlock } from "./content/schema";
import {
  LearningHeading,
  LearningResourceError,
  LearningState,
  PeerAssistance,
} from "./LearningPrimitives";
import { VerifiedCoursePanel } from "./persistence/ProgressPanels";
import { LearningCode } from "./LearningCode";
import { LessonCurriculum } from "./LessonCurriculum";
import { useCourseEnrollment, useLearningJourneyAccess } from "./persistence/scope";
import { lessonProgress } from "./persistence/publication";
import { learningCtfEnabled, learningProductionBuild, learningWorkspaceEnabled } from "./preview";
import { tasksForLesson } from "./netlab/tasks.ts";
import { challengesForLesson } from "./ctf/challenges.ts";
import { networksSteps } from "./content/expanded/networks-steps.ts";
import { cyberSteps } from "./content/expanded/cyber-steps.ts";
import { physicsSteps } from "./content/expanded/physics-steps.ts";
import { chemistrySteps } from "./content/expanded/chemistry-steps.ts";
import type { LessonStep } from "./content/course/types";
import { LessonSteps } from "./course-ui/LessonSteps";
import "./v2/v2.css";
import "./v2/learning-rebuild.css";
import "./activities/activity.css";

const ImmersiveLesson =
  (import.meta.env.DEV || learningProductionBuild) && learningWorkspaceEnabled
    ? lazy(() => import("./workspace/ImmersiveLesson"))
    : null;

/** Step lessons shown above the published text, by course. */
const courseSteps: Readonly<Record<string, Readonly<Record<string, readonly LessonStep[]>>>> = {
  "networks-fundamentals": networksSteps,
  "cyber-fundamentals": cyberSteps,
  "physics-fundamentals": physicsSteps,
  "chemistry-fundamentals": chemistrySteps,
};

type BlockContext = {
  practiceLabel: string;
  activity: (versionId: string) => ReactNode;
};

type RendererMap = {
  [Type in LessonBlock["type"]]: (
    block: Extract<LessonBlock, { type: Type }>,
    context: BlockContext,
  ) => ReactNode;
};

const blockRenderers: RendererMap = {
  heading: (block) => <h2>{block.text}</h2>,
  text: (block) => <p>{block.text}</p>,
  activity: (block, context) => context.activity(block.activityVersionId),
  codeExample: (block) => (
    <LearningCode language={block.language} source={block.source} caption={block.caption} />
  ),
  comparison: (block) => (
    <table className="learning-comparison">
      <caption>{block.caption}</caption>
      <thead>
        <tr>
          {block.headers.map((label, index) => (
            <th scope="col" key={index}>
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {block.rows.map(([left, right], index) => (
          <tr key={index}>
            <td>{left}</td>
            <td>{right}</td>
          </tr>
        ))}
      </tbody>
    </table>
  ),
  practicalAssignment: (block, { practiceLabel }) => (
    <section className="learning-practice" aria-labelledby={`practice-${block.id}`}>
      <h2 id={`practice-${block.id}`}>{practiceLabel}</h2>
      <p>{block.text}</p>
      <ol>
        {block.steps.map((step, index) => (
          <li key={index}>{step}</li>
        ))}
      </ol>
    </section>
  ),
};

function renderBlock<T extends LessonBlock["type"]>(
  block: Extract<LessonBlock, { type: T }>,
  context: BlockContext,
) {
  return blockRenderers[block.type as T](block, context);
}

export function LearningLesson({
  courseId,
  lessonId,
  releaseId,
}: {
  courseId: string;
  lessonId: string;
  releaseId?: string | undefined;
}) {
  const { t, interfaceLanguage } = useTranslation();
  const { user } = useAuth();
  const journeyAccess = useLearningJourneyAccess();
  const course = catalog.success
    ? courseForLesson(catalog.data, courseId, lessonId, releaseId)
    : undefined;
  const enrollment = useCourseEnrollment(course?.releaseId ?? "");
  const lessons = course ? courseLessons(course) : [];
  const index = lessons.findIndex((item) => item.id === lessonId);
  const lesson = lessons[index];
  const labTasks = courseId === "networks-fundamentals" ? tasksForLesson(lessonId) : [];
  const ctfTasks =
    learningCtfEnabled && courseId === "cyber-fundamentals" ? challengesForLesson(lessonId) : [];
  const steps = courseSteps[courseId]?.[lessonId];
  const query = useQuery({
    queryKey: ["learning-content", lesson?.revisionId],
    enabled: Boolean(lesson),
    queryFn: () => loadLesson(lesson!.revisionId),
    retry: false,
    staleTime: Infinity,
  });

  if (!catalog.success) return <LearningResourceError />;
  if (!course || !lesson) return <LearningState title={t("learning.lessonUnavailable")} />;

  const previous = lessons[index - 1];
  const next = lessons[index + 1];
  const lessonLanguage = query.data?.locales[interfaceLanguage] ? interfaceLanguage : "uz";
  const blocks = query.data?.locales[lessonLanguage];
  const module = course.outline.find(
    (node) =>
      node.type !== "lesson" &&
      node.children.some(
        (child) =>
          child.id === lesson.id ||
          (child.type === "chapter" && child.children.some((entry) => entry.id === lesson.id)),
      ),
  );
  const path = catalog.data.paths.find(
    (entry) =>
      (entry.status === "published" || entry.status === "archived") &&
      entry.courseReleaseIds.includes(course.releaseId),
  );
  const context: BlockContext = {
    practiceLabel: t("learning.practice"),
    activity(versionId) {
      const activity = query.data?.activities.get(versionId);
      if (!activity) return <p role="status">{t("learning.activities.unavailable")}</p>;
      return (
        <LessonActivity
          activity={activity}
          adapter={localPracticeAdapter(query.data?.publicRules.get(versionId), lessonLanguage)}
        />
      );
    },
  };
  const exit =
    path && (journeyAccess || course.title["en"]) ? (
      <Link
        className="learning-back"
        to="/learn/paths/$pathId"
        params={{ pathId: path.pathId }}
        search={{
          ...(path.status === "archived" ? { release: path.releaseId } : {}),
          ...(journeyAccess ? { current: journeyNodeKey(course, lesson) } : {}),
        }}
      >
        <ArrowLeft size={16} aria-hidden="true" />{" "}
        {t(journeyAccess ? "learning.journey.back" : "learning.backCurriculum")}
      </Link>
    ) : (
      <Link
        className="learning-back"
        to="/learn/courses/$courseId"
        params={{ courseId }}
        search={course.status === "archived" ? { release: course.releaseId } : {}}
      >
        <ArrowLeft size={16} aria-hidden="true" /> {t("learning.backCourse")}
      </Link>
    );
  if (ImmersiveLesson) {
    return (
      <Suspense fallback={<p role="status">{t("learning.loadingLesson")}</p>}>
        <ImmersiveLesson
          key={`${user?.uid}:${course.releaseId}:${lesson.id}`}
          course={course}
          lesson={lesson}
          position={index + 1}
          total={lessons.length}
          moduleTitle={contentCopy(module?.title ?? course.title, interfaceLanguage)}
          lessonLanguage={lessonLanguage}
          blocks={blocks}
          exit={exit}
          render={(block) => renderBlock(block, context)}
          verified={query.data?.assessment}
          loading={query.isPending}
          retry={() => void query.refetch()}
          previous={previous}
          next={next}
          origin={path?.pathId}
          labs={labTasks}
        />
      </Suspense>
    );
  }
  return (
    <>
      {exit}
      <div className="learning-workspace-header">
        <LearningHeading
          title={contentCopy(lesson.title, interfaceLanguage)}
          description={
            module
              ? contentCopy(module.title, interfaceLanguage)
              : contentCopy(course.title, interfaceLanguage)
          }
        />
        <p className="learning-muted">
          {t("learning.expansion.lessonPosition")} {index + 1} / {lessons.length}
        </p>
        {enrollment.data &&
          (() => {
            const progress = lessonProgress(course.releaseId, enrollment.data.verifiedActivityIds);
            return (
              <p className="learning-micro-progress">
                {progress.completed.size} / {progress.total}{" "}
                {t("learning.expansion.lessonsVerified")}
              </p>
            );
          })()}
      </div>
      <div className="learning-workspace">
        <LessonCurriculum course={course} lessonId={lesson.id} />
        <div className="learning-workspace-content">
          {interfaceLanguage === "en" && blocks && lessonLanguage === "uz" && (
            <p className="learning-muted">{t("learning.languageUz")}</p>
          )}
          {steps && (
            <div className="lv2 learning-steps" data-rebuild="lesson">
              <LessonSteps
                key={lesson.id}
                steps={steps}
                title={[contentCopy(lesson.title, "uz"), contentCopy(lesson.title, "en")]}
                onFinish={() => {}}
                done={<p className="learning-muted">{t("learning.steps.done")}</p>}
              />
            </div>
          )}
          {query.isPending ? (
            <div className="learning-reading" role="status">
              <p>{t("learning.loadingLesson")}</p>
              <Skeleton className="h-32 w-full" aria-hidden="true" />
            </div>
          ) : query.isError || !blocks ? (
            <div className="learning-panel">
              <p role="alert">{t("learning.contentErrorBody")}</p>
              <Button onClick={() => void query.refetch()}>{t("learning.retry")}</Button>
            </div>
          ) : (
            <article
              className="learning-reading"
              lang={lessonLanguage}
              key={`${user?.uid ?? ""}:${lesson.revisionId}:${lessonLanguage}`}
            >
              {blocks.map((block) => (
                <div key={block.id}>{renderBlock(block, context)}</div>
              ))}
            </article>
          )}
          {blocks && (
            <VerifiedCoursePanel
              course={course}
              lessonRevision={lesson.revisionId}
              assessment={query.data?.assessment}
            />
          )}
          {labTasks.length > 0 && (
            <section
              className="learning-panel learning-lab-card"
              aria-labelledby="learning-lab-title"
            >
              <h2 id="learning-lab-title">{t("lab.lessonTitle")}</h2>
              <p>{t("lab.lessonBody")}</p>
              {labTasks.map((labTask) => (
                <div key={labTask.id} className="grid gap-2">
                  <p>
                    <strong>{labTask.title}</strong>
                  </p>
                  <Button asChild className="justify-self-start">
                    <Link
                      to="/learn/lab/$labId"
                      params={{ labId: labTask.id }}
                      aria-label={t("lab.lessonOpen") + ": " + labTask.title}
                    >
                      {t("lab.lessonOpen")}
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              ))}
            </section>
          )}
          {ctfTasks.length > 0 && (
            <section
              className="learning-panel learning-lab-card"
              aria-labelledby="learning-ctf-title"
            >
              <h2 id="learning-ctf-title">{t("ctf.lessonTitle")}</h2>
              <p>{t("ctf.lessonBody")}</p>
              {ctfTasks.map((ctf) => (
                <div key={ctf.id} className="grid gap-2">
                  <p>
                    <strong>{ctf.title}</strong>
                  </p>
                  <Button asChild className="justify-self-start">
                    <Link
                      to="/learn/ctf/$ctfId"
                      params={{ ctfId: ctf.id }}
                      aria-label={t("ctf.lessonOpen") + ": " + ctf.title}
                    >
                      {t("ctf.lessonOpen")}
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              ))}
            </section>
          )}
          <PeerAssistance skillIds={course.skillIds} origin={path?.pathId} />
          {(previous || next) && (
            <nav className="learning-lesson-nav" aria-label={t("learning.lessonNavigation")}>
              {previous && (
                <Button asChild variant="outline">
                  <Link
                    to="/learn/courses/$courseId/lessons/$lessonId"
                    params={{ courseId, lessonId: previous.id }}
                    search={{ release: course.releaseId }}
                  >
                    {t("learning.previous")}
                  </Link>
                </Button>
              )}
              {next && (
                <Button asChild>
                  <Link
                    to="/learn/courses/$courseId/lessons/$lessonId"
                    params={{ courseId, lessonId: next.id }}
                    search={{ release: course.releaseId }}
                  >
                    {t("learning.next")}
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              )}
            </nav>
          )}
        </div>
      </div>
    </>
  );
}
