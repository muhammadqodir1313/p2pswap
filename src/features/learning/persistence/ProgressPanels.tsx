import * as Progress from "@radix-ui/react-progress";
import { useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { lazy, Suspense, useId, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n";
import { AnswerFeedback, AnswerMark } from "../activities/feedback";
import { assessmentOutcome, type FeedbackState } from "../activities/feedback-state";
import { activateFeedbackAudio, playFeedback } from "../activities/feedback-audio";
import {
  readReviewEvidence,
  reviewEvidenceKey,
  writeReviewEvidence,
} from "../workspace/mistake-review";
import { catalog, contentCopy } from "../content/catalog";
import { LearningCode } from "../LearningCode";
import type { CourseRelease, PathRelease } from "../content/schema";
import { persistenceError, type Enrollment, type LearningXpAward, type VerifiedAck } from "./api";
import { learningXpEnabled } from "../preview";
import {
  lessonAssessments,
  lessonProgress,
  nextRequired,
  verifiedRelease,
  type VerifiedActivity,
} from "./publication";
import {
  useCourseEnrollment,
  useEnrollments,
  useLearningScope,
  verifiedResultQuery,
} from "./scope";

type Scope = NonNullable<ReturnType<typeof useLearningScope>>;
const QuizXp =
  import.meta.env.DEV && learningXpEnabled
    ? lazy(() => import("../xp/LearningXp").then(({ QuizXp }) => ({ default: QuizXp })))
    : null;
type ReleaseStatus = "published" | "archived" | "withdrawn" | null | undefined;

const cannotGrade = (status: ReleaseStatus) => status !== "published" && status !== "archived";

function PublicationNotice({ status }: { status: ReleaseStatus }) {
  const { t } = useTranslation();
  if (status === "published") return null;
  return (
    <p role="status">
      {status === "archived"
        ? t("learning.progress.archived")
        : status === "withdrawn"
          ? t("learning.progress.withdrawn")
          : t("learning.progress.unpublished")}
    </p>
  );
}

function ReleaseProgress({
  item,
  countLessons = false,
}: {
  item: Enrollment;
  countLessons?: boolean;
}) {
  const { t, i18n } = useTranslation();
  const required = verifiedRelease(item.courseReleaseId)?.activities.filter((a) => a.required);
  if (!required?.length) return null;
  const passed = required.filter((a) => item.verifiedActivityIds.includes(a.id)).length;
  const lessons = lessonProgress(item.courseReleaseId, item.verifiedActivityIds);
  const percent = Math.round(
    countLessons
      ? (lessons.completed.size / lessons.total) * 100
      : (passed / required.length) * 100,
  );
  return (
    <>
      <p>
        {countLessons
          ? i18n.t("learning.progress.pathLessons", {
              passed: lessons.completed.size,
              total: lessons.total,
              percent,
            })
          : i18n.t("learning.progress.checks", { passed, total: required.length })}
      </p>
      <Progress.Root
        className="relative h-2 w-full overflow-hidden rounded-full bg-primary/20"
        value={percent}
        aria-label={t("learning.progress.progressLabel")}
      >
        <Progress.Indicator
          className="h-full bg-primary transition-transform motion-reduce:transition-none"
          style={{ transform: `translateX(${percent - 100}%)` }}
        />
      </Progress.Root>
      {item.status === "completed" && (
        <>
          <p role="status">{t("learning.progress.courseComplete")}</p>
          <Link to="/learn/certificates/$releaseId" params={{ releaseId: item.courseReleaseId }}>
            {t("learning.certificate.open")}
          </Link>
        </>
      )}
    </>
  );
}

function ResumeLink({
  item,
  status,
  reviewPath,
}: {
  item: Enrollment;
  status: ReleaseStatus;
  reviewPath?: boolean;
}) {
  const { t } = useTranslation();
  const publication = verifiedRelease(item.courseReleaseId);
  const next = nextRequired(item.courseReleaseId, item.verifiedActivityIds);
  const target = next ?? publication?.activities[0];
  if (!target) return null;
  const path = catalog.success
    ? catalog.data.paths.find(
        (entry) =>
          entry.courseReleaseIds.includes(item.courseReleaseId) &&
          (entry.status === "published" || entry.status === "archived"),
      )
    : undefined;
  if (reviewPath && item.status === "completed" && path)
    return (
      <Button variant="outline" asChild>
        <Link
          to="/learn/paths/$pathId"
          params={{ pathId: path.pathId }}
          search={path.status === "archived" ? { release: path.releaseId } : {}}
        >
          {t("learning.expansion.reviewPath")}
        </Link>
      </Button>
    );
  return (
    <Button variant="outline" asChild>
      <Link
        to="/learn/courses/$courseId/lessons/$lessonId"
        params={{ courseId: item.courseId, lessonId: target.lessonId }}
        search={{ release: item.courseReleaseId }}
        hash={`verified-${target.id}`}
      >
        {cannotGrade(status) || !next
          ? t("learning.progress.review")
          : t("learning.progress.resume")}
      </Link>
    </Button>
  );
}

export function LearningProgressHome({ compact = false }: { compact?: boolean }) {
  const { t } = useTranslation();
  const scope = useLearningScope();
  if (!scope) return null;
  if (compact) {
    return scope.session?.state === "active" && !scope.closing ? (
      <EnrollmentList scope={scope} generation={scope.session.generation} compact />
    ) : null;
  }
  return (
    <section className="learning-panel learning-verified" aria-label={t("learning.progress.home")}>
      <h2>{t("learning.progress.home")}</h2>
      {scope.pending && <p role="status">{t("common.loading")}</p>}
      {scope.error != null && (
        <>
          <p role="status">{persistenceError(scope.error)}</p>
          <Button variant="outline" onClick={() => void scope.refresh()}>
            {t("learning.progress.reload")}
          </Button>
        </>
      )}
      {scope.session?.state === "active" && !scope.closing && (
        <EnrollmentList
          key={scope.session.generation}
          scope={scope}
          generation={scope.session.generation}
        />
      )}
      {scope.session && <ErasePanel key={scope.key[3]} scope={scope} />}
    </section>
  );
}

function EnrollmentList({
  scope,
  generation,
  compact = false,
}: {
  scope: Scope;
  generation: string;
  compact?: boolean;
}) {
  const { t, i18n, interfaceLanguage } = useTranslation();
  const scopeStatus = scope.session?.state === "active" ? scope.session.releases : {};
  const rows = useEnrollments(scope, generation);
  if (compact && !rows.data) return null;
  if (rows.isPending) return <p role="status">{t("learning.progress.loadingCourses")}</p>;
  if (rows.isError)
    return compact ? null : (
      <div>
        <p role="status">{persistenceError(rows.error)}</p>
        <Button variant="outline" onClick={() => void rows.refetch()}>
          {t("learning.progress.reload")}
        </Button>
      </div>
    );
  const saved = (rows.data?.pages ?? []).flatMap((page) => page.rows);
  const resumable = saved.find(
    (item) => item.status === "active" && !cannotGrade(scopeStatus[item.courseReleaseId]),
  );
  if (compact)
    return resumable ? (
      <ResumeLink item={resumable} status={scopeStatus[resumable.courseReleaseId]} />
    ) : null;
  const findPath = (release: string) =>
    catalog.success
      ? catalog.data.paths.find(
          (path) =>
            path.courseReleaseIds.includes(release) &&
            (path.status === "published" || path.status === "archived"),
        )
      : undefined;
  const currentTitle = (item: Enrollment) =>
    catalog.success
      ? contentCopy(
          findPath(item.courseReleaseId)?.title ??
            catalog.data.courses.find((course) => course.releaseId === item.courseReleaseId)
              ?.title ?? { uz: item.courseReleaseId },
          interfaceLanguage,
        )
      : item.courseReleaseId;

  const history = new Map<string, { path?: PathRelease; items: Enrollment[] }>();
  for (const item of saved) {
    const path = findPath(item.courseReleaseId);
    const key = path?.releaseId ?? item.courseReleaseId;
    const entry = history.get(key);
    if (entry) entry.items.push(item);
    else history.set(key, path ? { path, items: [item] } : { items: [item] });
  }
  const groups = {
    active: [] as Array<NonNullable<ReturnType<typeof history.get>>>,
    completed: [] as Array<NonNullable<ReturnType<typeof history.get>>>,
  };
  for (const entry of history.values()) {
    const total = entry.path?.courseReleaseIds.length ?? 1;
    groups[
      entry.items.filter((item) => item.status === "completed").length === total
        ? "completed"
        : "active"
    ].push(entry);
  }
  const completedLessons = saved.reduce(
    (sum, item) =>
      sum + lessonProgress(item.courseReleaseId, item.verifiedActivityIds).completed.size,
    0,
  );
  const date = new Intl.DateTimeFormat(interfaceLanguage, { dateStyle: "medium" });
  return (
    <>
      {resumable && (
        <div className="learning-continue">
          <span>{t("learning.expansion.pickUp")}</span>
          <h3>{currentTitle(resumable)}</h3>
          <ResumeLink item={resumable} status={scopeStatus[resumable.courseReleaseId]} />
        </div>
      )}
      {saved.length === 0 ? (
        <p>{t("learning.progress.none")}</p>
      ) : (
        <p>
          {i18n.t("learning.expansion.dashboardSummary", {
            active: groups.active.length,
            complete: groups.completed.length,
            lessons: completedLessons,
          })}
        </p>
      )}
      {(["active", "completed"] as const).map(
        (state) =>
          groups[state].length > 0 && (
            <section
              key={state}
              className="learning-dashboard-group"
              aria-label={t("learning.expansion." + state)}
            >
              <h3>{t("learning.expansion." + state)}</h3>
              <ul className="learning-verified-list">
                {groups[state].map(({ path, items }) => {
                  const item = items[0]!;
                  const current = items.find(
                    (row) =>
                      row.status === "active" && !cannotGrade(scopeStatus[row.courseReleaseId]),
                  );
                  const multiCourse = (path?.courseReleaseIds.length ?? 1) > 1;
                  return (
                    <li key={path?.releaseId ?? item.courseReleaseId}>
                      <h4>{currentTitle(item)}</h4>
                      {path?.status === "archived" && (
                        <small>
                          {t("learning.expansion.historical")} · v{path.version}
                        </small>
                      )}
                      <p>
                        {t("learning.expansion.lastActivity")}{" "}
                        <time dateTime={item.updatedAt.toDate().toISOString()}>
                          {date.format(item.updatedAt.toDate())}
                        </time>
                      </p>
                      {multiCourse && path ? (
                        <VerifiedPathProgress releases={path.courseReleaseIds} />
                      ) : (
                        <>
                          <PublicationNotice status={scopeStatus[item.courseReleaseId]} />
                          <ReleaseProgress item={item} countLessons />
                        </>
                      )}
                      {current ? (
                        <ResumeLink item={current} status={scopeStatus[current.courseReleaseId]} />
                      ) : state === "completed" || !path || !multiCourse ? (
                        <ResumeLink
                          item={item}
                          status={scopeStatus[item.courseReleaseId]}
                          reviewPath
                        />
                      ) : (
                        <Button variant="outline" asChild>
                          <Link
                            to="/learn/paths/$pathId"
                            params={{ pathId: path.pathId }}
                            search={{}}
                          >
                            {t("learning.outline")}
                          </Link>
                        </Button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ),
      )}
      <Button variant="outline" asChild>
        <Link to="/learn/catalog" search={{}}>
          {t("learning.expansion.exploreMore")}
        </Link>
      </Button>
      {rows.hasNextPage && (
        <Button
          variant="outline"
          disabled={rows.isFetchingNextPage}
          onClick={() => void rows.fetchNextPage()}
        >
          {t("learning.progress.loadMore")}
        </Button>
      )}
    </>
  );
}

function ErasePanel({ scope }: { scope: Scope }) {
  const { t } = useTranslation();
  const [confirm, setConfirm] = useState(false);
  const [message, setMessage] = useState("");
  const lock = useRef(false);
  const generation = scope.session?.generation;
  const erasing = scope.session?.state === "erasing";
  if (!generation) return null;
  async function erase() {
    if (!generation || lock.current) return;
    lock.current = true;
    setMessage("");
    try {
      const action = await scope.erase(generation);
      setConfirm(false);
      setMessage(
        action === "complete" ? t("learning.progress.erased") : t("learning.progress.erasing"),
      );
    } catch (error) {
      setMessage(persistenceError(error));
    } finally {
      lock.current = false;
    }
  }
  return (
    <div className="learning-verified-reset">
      {scope.closing && <p role="status">O‘rganish natijalari o‘chirilmoqda…</p>}
      {erasing ? (
        <Button variant="outline" disabled={scope.closing} onClick={() => void erase()}>
          {t("learning.progress.continueErase")}
        </Button>
      ) : confirm ? (
        <>
          <p>{t("learning.progress.eraseNote")}</p>
          <Button variant="destructive" disabled={scope.closing} onClick={() => void erase()}>
            {t("learning.progress.confirmErase")}
          </Button>
          <Button variant="outline" disabled={scope.closing} onClick={() => setConfirm(false)}>
            {t("common.cancel")}
          </Button>
        </>
      ) : (
        <Button variant="outline" disabled={scope.closing} onClick={() => setConfirm(true)}>
          {t("learning.progress.erase")}
        </Button>
      )}
      {message && <p role="status">{message}</p>}
    </div>
  );
}

export function VerifiedCoursePanel({
  course,
  lessonRevision,
  assessment,
  quiz,
  quizVisible,
  onQuizFinished,
  onQuizAward,
}: {
  course: CourseRelease;
  lessonRevision?: string | undefined;
  assessment?: VerifiedActivity | undefined;
  quiz?: boolean;
  quizVisible?: boolean;
  onQuizFinished?: () => void;
  onQuizAward?: (award: LearningXpAward) => void;
}) {
  const { t } = useTranslation();
  const scope = useLearningScope();
  const publication = verifiedRelease(course.releaseId);
  if (!scope || !publication) return null;
  if (scope.error != null || scope.closing || scope.session?.state === "erasing") {
    return (
      <section
        className="learning-panel learning-verified"
        aria-label={t("learning.progress.checksTitle")}
      >
        <p role="status">
          {scope.error ? persistenceError(scope.error) : t("learning.progress.deleting")}
        </p>
        {scope.error != null && (
          <Button variant="outline" onClick={() => void scope.refresh()}>
            {t("learning.progress.reload")}
          </Button>
        )}
      </section>
    );
  }
  if (scope.session?.state !== "active")
    return <p role="status">{t("learning.progress.loadingChecks")}</p>;
  return (
    <EnrolledCourse
      key={`${scope.session.generation}:${course.releaseId}:${lessonRevision ?? ""}`}
      scope={scope}
      generation={scope.session.generation}
      course={course}
      status={scope.session.releases[course.releaseId]}
      lessonRevision={lessonRevision}
      assessment={assessment}
      quiz={quiz}
      quizVisible={quizVisible}
      onQuizFinished={onQuizFinished}
      onQuizAward={onQuizAward}
    />
  );
}

export function VerifiedPathProgress({
  releases,
  path,
}: {
  releases: readonly string[];
  path?: PathRelease;
}) {
  const scope = useLearningScope();
  if (!scope || scope.closing || scope.session?.state !== "active") return null;
  return (
    <PathProgress
      scope={scope}
      generation={scope.session.generation}
      releases={releases}
      path={path}
    />
  );
}

function PathProgress({
  scope,
  generation,
  releases,
  path,
}: {
  scope: Scope;
  generation: string;
  releases: readonly string[];
  path: PathRelease | undefined;
}) {
  const { t, i18n } = useTranslation();
  const progress = useEnrollments(scope, generation);
  const statuses = scope.session?.state === "active" ? scope.session.releases : {};
  if (progress.isError) return <p role="status">{t("learning.progress.unavailable")}</p>;
  if (!progress.data || releases.some((release) => !verifiedRelease(release))) return null;
  const saved = progress.data.pages
    .flatMap((page) => page.rows)
    .filter((item) => releases.includes(item.courseReleaseId));
  if (progress.hasNextPage && saved.length !== releases.length) return null;
  if (!saved.length && releases.some((release) => statuses[release] !== "published"))
    return <PublicationNotice status={statuses[releases[0]!]} />;
  const lessons = releases.map((release) =>
    lessonProgress(
      release,
      saved.find((item) => item.courseReleaseId === release)?.verifiedActivityIds ?? [],
    ),
  );
  const total = lessons.reduce((sum, entry) => sum + entry.total, 0);
  const nextEnrollment = saved.find(
    (item) => item.status === "active" && !cannotGrade(statuses[item.courseReleaseId]),
  );
  const passed = lessons.reduce((sum, entry) => sum + entry.completed.size, 0);
  const percent = total ? Math.round((passed / total) * 100) : 0;
  const state =
    total > 0 && passed === total ? "completed" : saved.length > 0 ? "active" : "notStarted";
  return (
    <div className="learning-progress-summary">
      <strong>{t("learning.progress." + state)}</strong>
      <p>{i18n.t("learning.progress.pathLessons", { passed, total, percent })}</p>
      <Progress.Root
        className="learning-progress-track"
        value={percent}
        aria-label={t("learning.progress.progressLabel")}
      >
        <Progress.Indicator style={{ width: percent + "%" }} />
      </Progress.Root>
      {path && nextEnrollment && (
        <ResumeLink item={nextEnrollment} status={statuses[nextEnrollment.courseReleaseId]} />
      )}
      {path && state !== "active" && (
        <Button variant="outline" asChild>
          <Link to="/learn/paths/$pathId" params={{ pathId: path.pathId }} search={{}}>
            {t(state === "completed" ? "learning.expansion.reviewPath" : "learning.progress.start")}
          </Link>
        </Button>
      )}
    </div>
  );
}

function EnrolledCourse({
  scope,
  generation,
  course,
  status,
  lessonRevision,
  assessment,
  quiz,
  quizVisible,
  onQuizFinished,
  onQuizAward,
}: {
  scope: Scope;
  generation: string;
  course: CourseRelease;
  status: ReleaseStatus;
  lessonRevision: string | undefined;
  assessment: VerifiedActivity | undefined;
  quiz: boolean | undefined;
  quizVisible: boolean | undefined;
  onQuizFinished: (() => void) | undefined;
  onQuizAward: ((award: LearningXpAward) => void) | undefined;
}) {
  const { t } = useTranslation();
  const [message, setMessage] = useState("");
  const [waiting, setWaiting] = useState(false);
  const lock = useRef(false);
  const current = useCourseEnrollment(course.releaseId);
  async function enroll() {
    if (lock.current) return;
    lock.current = true;
    setWaiting(true);
    setMessage("");
    try {
      await scope.run(() => scope.api.enroll(generation, course.releaseId), generation);
      await scope.refresh();
    } catch (error) {
      setMessage(persistenceError(error));
    } finally {
      lock.current = false;
      setWaiting(false);
    }
  }
  const activities = lessonAssessments(course.releaseId, lessonRevision, assessment);
  return (
    <section
      className="learning-panel learning-verified"
      aria-label={t("learning.progress.checksTitle")}
    >
      <h2>{t("learning.progress.checksTitle")}</h2>
      {assessment && <p>{t("learning.expansion.requiredNote")}</p>}
      <PublicationNotice status={status} />
      {current.isPending ? (
        <p role="status">{t("learning.progress.loadingCourse")}</p>
      ) : current.isError ? (
        <p role="status">{persistenceError(current.error)}</p>
      ) : current.data ? (
        <>
          {quiz && activities.length > 0 ? (
            <VerifiedQuiz
              scope={scope}
              generation={generation}
              release={course.releaseId}
              activities={activities}
              closed={cannotGrade(status)}
              passed={current.data.verifiedActivityIds}
              visible={quizVisible ?? true}
              onFinished={onQuizFinished}
              onAward={onQuizAward}
            />
          ) : (
            <>
              <ReleaseProgress item={current.data} />
              {lessonRevision &&
                activities?.some((activity) => activity.required) &&
                activities.every(
                  (activity) =>
                    !activity.required || current.data?.verifiedActivityIds.includes(activity.id),
                ) && <p role="status">{t("learning.progress.lessonComplete")}</p>}
              {!lessonRevision && <ResumeLink item={current.data} status={status} />}
              {activities?.map((activity) => (
                <VerifiedQuestion
                  key={activity.version}
                  scope={scope}
                  generation={generation}
                  release={course.releaseId}
                  activity={activity}
                  closed={cannotGrade(status)}
                  passed={current.data?.verifiedActivityIds.includes(activity.id) === true}
                />
              ))}
            </>
          )}
        </>
      ) : status === "published" ? (
        <Button disabled={waiting} onClick={() => void enroll()}>
          {waiting
            ? t("common.saving")
            : t(course.title["en"] ? "learning.progress.start" : "learning.progress.legacyEnroll")}
        </Button>
      ) : (
        <p>{t("learning.progress.closed")}</p>
      )}
      {message && <p role="status">{message}</p>}
    </section>
  );
}

function VerifiedQuestion({
  scope,
  generation,
  release,
  activity,
  closed,
  passed,
  interactive = false,
  visible = true,
  onOutcome,
}: {
  scope: Scope;
  generation: string;
  release: string;
  activity: VerifiedActivity;
  closed: boolean;
  passed: boolean;
  interactive?: boolean;
  visible?: boolean;
  onOutcome?: (ack: VerifiedAck) => void;
}) {
  const { t, interfaceLanguage } = useTranslation();
  const group = useId();
  const cache = useQueryClient();
  const form = useRef<HTMLFormElement>(null);
  const view = useRef(0);
  const mounted = useRef(false);
  useLayoutEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useLayoutEffect(() => {
    view.current++;
  }, [visible]);
  const [choice, setChoice] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [pending, setPending] = useState<{ token: string; answer: string | string[] } | null>(null);
  const [ack, setAck] = useState<VerifiedAck | null>(null);
  const [message, setMessage] = useState("");
  const [waiting, setWaiting] = useState(false);
  const lock = useRef(false);
  const result = useQuery(verifiedResultQuery(scope, generation, release, activity.id));
  const bestPassed = passed || result.data?.bestOutcome === "passed";
  const reached =
    scope.session?.state === "active" &&
    (result.data?.attemptCount ?? 0) >= scope.session.attemptsPerActivity;
  const disabled = waiting || closed || bestPassed || reached || result.isPending || result.isError;
  const answer = activity.kind === "multiple" ? selected : choice;
  const feedback: FeedbackState = waiting
    ? "checking"
    : message
      ? "error"
      : ack
        ? ack.outcome === "passed"
          ? "correct"
          : "incorrect"
        : answer.length
          ? "selected"
          : "idle";
  const outcome = interactive ? assessmentOutcome(feedback) : undefined;
  function refreshProgress() {
    const prefix = [...scope.key, generation];
    return Promise.all([
      cache.invalidateQueries({ queryKey: [...prefix, "course", release], exact: true }),
      cache.invalidateQueries({
        queryKey: [...prefix, "result", release, activity.id],
        exact: true,
      }),
      cache.invalidateQueries({ queryKey: [...prefix, "enrollments"] }),
    ]);
  }

  async function submit() {
    if (lock.current || disabled || (interactive && outcome === "incorrect")) return;
    const epoch = view.current;
    const current = () => mounted.current && view.current === epoch;
    if (interactive) activateFeedbackAudio();
    lock.current = true;
    setWaiting(true);
    setMessage("");
    setAck(null);
    try {
      const attempt = pending ?? {
        token: (
          await scope.run(
            () =>
              scope.api.begin({
                generation,
                courseReleaseId: release,
                activityId: activity.id,
                activityVersionId: activity.version,
                lessonRevisionId: activity.lessonRevision,
              }),
            generation,
          )
        ).attemptToken,
        answer,
      };
      if (!current()) return;
      setPending(attempt);
      const accepted = await scope.run(
        () => scope.api.submit(attempt.token, attempt.answer),
        generation,
      );
      if (mounted.current) {
        setPending(null);
        setWaiting(false);
      }
      if (current()) {
        setAck(accepted);
        onOutcome?.(accepted);
        if (interactive)
          playFeedback(accepted.outcome === "passed" ? "correct" : "incorrect", accepted.attemptId);
      }
      if (learningXpEnabled && accepted.outcome === "passed")
        void cache.invalidateQueries({ queryKey: [...scope.key, generation, "xp"], exact: true });
      if (interactive) void refreshProgress().catch(() => undefined);
      else await scope.refresh();
    } catch (error) {
      const reason = (error as { details?: { reason?: string } } | null)?.details?.reason;
      if (
        reason === "attempt_expired" ||
        reason === "quota" ||
        reason === "answer" ||
        reason === "generation" ||
        reason === "release"
      )
        if (mounted.current) setPending(null);
      if (current()) setMessage(persistenceError(error));
      if (reason === "generation" || reason === "release")
        await scope.refresh().catch(() => undefined);
    } finally {
      lock.current = false;
      if (mounted.current) setWaiting(false);
    }
  }
  return (
    <form
      id={`verified-${activity.id}`}
      className="learning-verified-question"
      ref={form}
      data-feedback={interactive ? feedback : undefined}
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <fieldset disabled={disabled || pending !== null || outcome === "incorrect"}>
        <legend>
          {activity.required ? t("learning.progress.required") : t("learning.progress.optional")}
        </legend>
        <p>
          {interfaceLanguage === "en" ? (activity.promptEn ?? activity.prompt) : activity.prompt}
        </p>
        {interactive && <AnswerFeedback state={feedback} detail={message} />}
        {QuizXp && outcome === "correct" && ack?.xp && (
          <Suspense fallback={null}>
            <QuizXp award={ack.xp} />
          </Suspense>
        )}
        {activity.kind === "output" ? (
          <>
            <LearningCode
              language="cpp"
              source={activity.example}
              caption={t("learning.progress.required")}
            />
            <label data-answer-outcome={outcome}>
              {t("learning.progress.number")}{" "}
              <input
                value={choice}
                onChange={(event) => setChoice(event.target.value)}
                inputMode="numeric"
                pattern="[0-9]{1,12}"
                maxLength={12}
              />
              {interactive && <AnswerMark state={feedback} />}
            </label>
          </>
        ) : (
          activity.options.map((option) => {
            const checked =
              activity.kind === "multiple" ? selected.includes(option.id) : choice === option.id;
            return (
              <label key={option.id} data-answer-outcome={checked ? outcome : undefined}>
                <input
                  type={activity.kind === "multiple" ? "checkbox" : "radio"}
                  name={group}
                  checked={checked}
                  onChange={(event) =>
                    activity.kind === "multiple"
                      ? setSelected(
                          event.target.checked
                            ? [...selected, option.id]
                            : selected.filter((value) => value !== option.id),
                        )
                      : setChoice(option.id)
                  }
                />
                <span data-assessment-option>
                  {interfaceLanguage === "en" ? (option.labelEn ?? option.label) : option.label}
                </span>
                {interactive && checked && <AnswerMark state={feedback} />}
              </label>
            );
          })
        )}
      </fieldset>
      {outcome === "incorrect" ? (
        <Button
          type="button"
          onClick={(event) => {
            event.preventDefault();
            setAck(null);
            requestAnimationFrame(() =>
              form.current?.querySelector<HTMLInputElement>("input:checked, input")?.focus(),
            );
          }}
        >
          {t("learning.feedback.tryAgain")}
        </Button>
      ) : (
        outcome !== "correct" && (
          <Button disabled={disabled || answer.length === 0} type="submit">
            {waiting
              ? t("learning.progress.checking")
              : pending
                ? t("learning.progress.resend")
                : t("learning.progress.submit")}
          </Button>
        )
      )}
      {(!interactive || (bestPassed && !ack && feedback !== "checking")) &&
        (bestPassed || ack?.feedbackKey === "verified_pass" ? (
          <p role="status">
            {t("learning.progress.passed")} {activity.success?.[interfaceLanguage]}
          </p>
        ) : ack?.feedbackKey === "verified_retry" ? (
          <p role="status">
            {t("learning.progress.retry")}{" "}
            {activity.retry?.[interfaceLanguage] ??
              (activity.success && t("learning.expansion.verifiedRetry"))}
          </p>
        ) : (
          <p>{t("learning.progress.awaiting")}</p>
        ))}
      {reached && <p role="status">{t("learning.progress.quota")}</p>}
      {result.isError && <p role="status">{persistenceError(result.error)}</p>}
      {result.isError && (
        <Button type="button" variant="outline" onClick={() => void result.refetch()}>
          {t("learning.retry")}
        </Button>
      )}
      {!interactive && message && <p role="status">{message}</p>}
    </form>
  );
}

export function VerifiedQuiz({
  scope,
  generation,
  release,
  activities,
  passed,
  closed,
  visible,
  onFinished,
  onAward,
}: {
  scope: Scope;
  generation: string;
  release: string;
  activities: VerifiedActivity[];
  passed: string[];
  closed: boolean;
  visible: boolean;
  onFinished: (() => void) | undefined;
  onAward?: ((award: LearningXpAward) => void) | undefined;
}) {
  const { t, i18n, interfaceLanguage } = useTranslation();
  const [step, setStep] = useState<number | null>(null);
  const [review, setReview] = useState(false);
  const [recent, setRecent] = useState<Record<string, VerifiedAck["outcome"]>>({});
  const reviewKey = reviewEvidenceKey(
    scope.uid,
    scope.api.key,
    generation,
    release,
    activities[0]?.lessonRevision ?? "",
  );
  const [mistakes, setMistakes] = useState(() =>
    readReviewEvidence(
      reviewKey,
      activities.map((activity) => activity.id),
    ),
  );
  useLayoutEffect(() => {
    writeReviewEvidence(reviewKey, mistakes);
  }, [reviewKey, mistakes]);
  const results = useQueries({
    queries: activities.map((activity) =>
      verifiedResultQuery(scope, generation, release, activity.id),
    ),
  });
  const hasMistake = (id: string, index: number) =>
    Object.hasOwn(mistakes, id) || results[index]?.data?.latestOutcome === "retry";
  const required = activities.filter((activity) => activity.required);
  const completed = required.filter((activity) => passed.includes(activity.id)).length;
  const current = step === null ? undefined : activities[step];
  return (
    <div
      className="immersive-quiz"
      data-quiz-state={step === null ? "idle" : current ? "active" : "continuing"}
    >
      {step === null ? (
        <>
          <h3>{t("learning.workspace.quizIntro")}</h3>
          <p>{i18n.t("learning.workspace.quizCount", { count: activities.length })}</p>
          <p>{t("learning.workspace.quizHelp")}</p>
          <Button
            onClick={() => {
              activateFeedbackAudio();
              setStep(0);
            }}
          >
            {t("learning.workspace.startQuiz")}
          </Button>
        </>
      ) : current ? (
        <div className="immersive-quiz-progress">
          <p role="status">
            {i18n.t("learning.workspace.question", {
              position: step + 1,
              total: activities.length,
            })}
          </p>
          <progress
            aria-label={i18n.t("learning.workspace.question", {
              position: step + 1,
              total: activities.length,
            })}
            max={activities.length}
            value={step + 1}
          />
        </div>
      ) : (
        <section aria-label={t("learning.workspace.quizSummary")}>
          <h3>{t("learning.workspace.quizSummary")}</h3>
          <p>{i18n.t("learning.progress.checks", { passed: completed, total: required.length })}</p>
          {completed !== required.length && <p>{t("learning.expansion.requiredNote")}</p>}
          <Button variant="outline" onClick={() => setStep(0)}>
            {t("learning.workspace.reviewQuiz")}
          </Button>
        </section>
      )}
      {activities.map((activity, index) => (
        <div hidden={step !== index || review} key={activity.version}>
          <VerifiedQuestion
            scope={scope}
            generation={generation}
            release={release}
            activity={activity}
            closed={closed || step !== index}
            passed={passed.includes(activity.id)}
            interactive
            visible={visible && step === index && !review}
            onOutcome={(ack) => {
              if (ack.xp && learningXpEnabled) onAward?.(ack.xp);
              setRecent((old) => ({ ...old, [activity.id]: ack.outcome }));
              if (ack.outcome === "retry")
                setMistakes((old) =>
                  Object.hasOwn(old, activity.id)
                    ? old
                    : { ...old, [activity.id]: ack.attemptNumber === 1 },
                );
            }}
          />
        </div>
      ))}
      {review && (
        <section className="immersive-review" aria-label={t("learning.workspace.mistakes")}>
          <h3>{t("learning.workspace.mistakes")}</h3>
          <ul>
            {activities
              .filter((activity, index) => hasMistake(activity.id, index))
              .map((activity) => (
                <li key={activity.id}>
                  <strong>
                    {interfaceLanguage === "en"
                      ? (activity.promptEn ?? activity.prompt)
                      : activity.prompt}
                  </strong>
                  <p>
                    {activity.retry?.[interfaceLanguage] ?? t("learning.expansion.verifiedRetry")}
                  </p>
                  <p>
                    {t(
                      passed.includes(activity.id) || recent[activity.id] === "passed"
                        ? "learning.workspace.corrected"
                        : "learning.workspace.unresolved",
                    )}
                  </p>
                  {mistakes[activity.id] && <p>{t("learning.feedback.firstWrong")}</p>}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setStep(activities.indexOf(activity));
                      setReview(false);
                    }}
                  >
                    {t("learning.feedback.openQuestion")}
                  </Button>
                </li>
              ))}
          </ul>
          <Button variant="outline" onClick={() => setReview(false)}>
            {t("learning.workspace.reviewQuiz")}
          </Button>
        </section>
      )}
      {step !== null && !review && (
        <div className="immersive-actions">
          {step > 0 && current && (
            <Button variant="ghost" onClick={() => setStep(step - 1)}>
              {t("learning.workspace.previousQuestion")}
            </Button>
          )}
          {activities.some((activity, index) => hasMistake(activity.id, index)) && (
            <Button variant="outline" onClick={() => setReview(true)}>
              {t("learning.workspace.mistakes")}
            </Button>
          )}
          {current &&
            (!current.required ||
              passed.includes(current.id) ||
              recent[current.id] === "passed") && (
              <Button
                type="button"
                onClick={() => {
                  setStep(step + 1);
                  if (step === activities.length - 1) onFinished?.();
                }}
              >
                {t("learning.workspace.continueQuiz")}
              </Button>
            )}
        </div>
      )}
    </div>
  );
}
