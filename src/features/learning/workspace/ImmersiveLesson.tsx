import { useQueries } from "@tanstack/react-query";
import { Link, useLocation } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, BookOpen, Check, Moon, Sun, Volume2, VolumeX } from "lucide-react";
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { EnvironmentNotice } from "@/components/EnvironmentNotice";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useWorkspaceTheme } from "@/components/workspace/useWorkspaceTheme";
import { useIsMobile } from "@/hooks/use-mobile";
import { useTranslation } from "@/lib/i18n";
import { activateFeedbackAudio, setEnabled, useFeedbackSound } from "../activities/feedback-audio";
import { contentCopy } from "../content/catalog";
import {
  courseLessons,
  type CourseRelease,
  type LessonBlock,
  type LessonReference,
} from "../content/schema";
import { Outline } from "../LearningCourse";
import { PeerAssistance } from "../LearningPrimitives";
import { VerifiedCoursePanel } from "../persistence/ProgressPanels";
import type { LearningXpAward } from "../persistence/api";
import { learningXpEnabled } from "../preview";
import type { LabTask } from "../netlab/tasks.ts";
import { lessonAssessments, nextRequired, type VerifiedActivity } from "../persistence/publication";
import { useCourseEnrollment, useLearningScope, verifiedResultQuery } from "../persistence/scope";
import "./workspace.css";

const ProgrammingLab = lazy(() => import("./ProgrammingLab"));
const LearningXp =
  import.meta.env.DEV && learningXpEnabled ? lazy(() => import("../xp/LearningXp")) : null;
const CompletionXp =
  import.meta.env.DEV && learningXpEnabled
    ? lazy(() => import("../xp/LearningXp").then(({ CompletionXp }) => ({ default: CompletionXp })))
    : null;
const features = ["lesson", "reference", "submissions"] as const;
const layoutKey = "peerswap:lesson-workspace:layout";

function storedLayout() {
  try {
    const left = Number(localStorage.getItem(layoutKey));
    if (left >= 27 && left <= 55) return { theory: left, activity: 100 - left };
  } catch {
    /* Browser storage is optional. */
  }
  return { theory: 36, activity: 64 };
}

type Props = {
  course: CourseRelease;
  lesson: LessonReference;
  moduleTitle: string;
  lessonLanguage: string;
  position: number;
  total: number;
  blocks: LessonBlock[] | undefined;
  exit: ReactNode;
  render: (block: LessonBlock) => ReactNode;
  verified: VerifiedActivity | undefined;
  loading: boolean;
  retry: () => void;
  previous: LessonReference | undefined;
  next: LessonReference | undefined;
  origin: string | undefined;
  /** Network lab tasks that practise this lesson (networks course only). */
  labs?: readonly LabTask[];
};

export default function ImmersiveLesson(props: Props) {
  const {
    course,
    lesson,
    moduleTitle,
    lessonLanguage,
    position,
    total,
    blocks,
    exit,
    render,
    verified,
    loading,
    retry,
    previous,
    next,
    origin,
    labs = [],
  } = props;
  const { t, i18n, interfaceLanguage } = useTranslation();
  const { dark, toggleTheme } = useWorkspaceTheme();
  const sound = useFeedbackSound();
  const mobile = useIsMobile();
  const location = useLocation();
  const scope = useLearningScope();
  const enrollment = useCourseEnrollment(course.releaseId);
  const assessments = lessonAssessments(course.releaseId, lesson.revisionId, verified);
  const required = assessments.filter((item) => item.required);
  const passedIds = enrollment.data?.verifiedActivityIds ?? [];
  const passed = required.filter((item) => passedIds.includes(item.id)).length;
  const known = enrollment.isSuccess && !scope?.closing && scope?.session?.state === "active";
  const complete = Boolean(known && required.length && passed === required.length);
  const priorComplete = useRef<boolean | undefined>(undefined);
  const newCompletion = useRef(false);
  const [completionRequested, setCompletionRequested] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const [award, setAward] = useState<LearningXpAward>();
  const [pane, setPane] = useState("lesson");
  const [layout] = useState(storedLayout);
  const initialActivity = location.hash.startsWith("verified-")
    ? "quiz"
    : blocks?.some((block) => block.type === "activity" || block.type === "practicalAssignment")
      ? "practice"
      : "quiz";
  const [chosenActivity, setChosenActivity] = useState<string>();
  const [editorOpened, setEditorOpened] = useState(false);
  const activity = chosenActivity ?? initialActivity;
  const theory = blocks?.filter((block) => block.type !== "activity") ?? [];
  const practice =
    blocks?.filter((block) => block.type === "activity" || block.type === "practicalAssignment") ??
    [];
  const authoredCode = blocks?.find(
    (block) => block.type === "codeExample" && block.language !== "text",
  );
  const skill = course.skillIds.find((id) => ["cpp", "python", "html-css", "sql"].includes(id));
  const language =
    skill === "html-css"
      ? "html"
      : skill === "cpp" || skill === "python" || skill === "sql"
        ? skill
        : undefined;
  const example =
    authoredCode?.type === "codeExample"
      ? authoredCode
      : blocks && language
        ? ({ language, source: "" } as const)
        : undefined;
  const recommendation = nextRequired(course.releaseId, passedIds);
  const nextVerified =
    recommendation && courseLessons(course).find((entry) => entry.id === recommendation.lessonId);
  const continuation = nextVerified ?? next;
  const title = contentCopy(lesson.title, interfaceLanguage);
  const activityTabs = [
    ...(practice.length ? ["practice"] : []),
    ...(example ? ["editor"] : []),
    ...(labs.length ? ["lab"] : []),
    "quiz",
  ];
  const headerTitle = useRef<HTMLHeadingElement>(null);
  const workspace = useRef<HTMLDivElement>(null);
  useEffect(() => {
    headerTitle.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    const viewport = window.visualViewport;
    const element = workspace.current;
    if (!mobile || !viewport || !element) return;
    function resize() {
      if (viewport!.scale === 1) {
        element!.style.setProperty("--workspace-visible-height", `${viewport!.height}px`);
      } else element!.style.removeProperty("--workspace-visible-height");
    }
    viewport.addEventListener("resize", resize);
    resize();
    return () => {
      viewport.removeEventListener("resize", resize);
      element.style.removeProperty("--workspace-visible-height");
    };
  }, [mobile]);

  useEffect(() => {
    if (!known) return;
    if (priorComplete.current === false && complete) newCompletion.current = true;
    priorComplete.current = complete;
    if (completionRequested && complete && newCompletion.current) {
      newCompletion.current = false;
      setCompletionRequested(false);
      setCelebrate(true);
    }
  }, [complete, completionRequested, known]);

  function lessonLink(entry: LessonReference, label: string, secondary = false, hash?: string) {
    return (
      <Button asChild variant={secondary ? "outline" : "default"}>
        <Link
          to="/learn/courses/$courseId/lessons/$lessonId"
          params={{ courseId: course.courseId, lessonId: entry.id }}
          search={{ release: course.releaseId }}
          {...(hash ? { hash } : {})}
        >
          {entry.id === previous?.id && <ArrowLeft size={15} aria-hidden="true" />}
          {label}
          {entry.id !== previous?.id && <ArrowRight size={15} aria-hidden="true" />}
        </Link>
      </Button>
    );
  }
  return (
    <div className="immersive-workspace" ref={workspace}>
      <header className="immersive-header" data-with-xp={LearningXp ? true : undefined}>
        <div className="immersive-exit">{exit}</div>
        <div className="immersive-heading">
          <div className="immersive-context">
            <p>{moduleTitle}</p>
            <EnvironmentNotice />
          </div>
          <h1 tabIndex={-1} ref={headerTitle}>
            {title}
          </h1>
        </div>
        <p className="immersive-position">
          {i18n.t("learning.workspace.position", { position, total })}
          {complete && (
            <span>
              <Check size={15} aria-hidden="true" /> {t("learning.progress.completed")}
            </span>
          )}
        </p>
        {LearningXp && (
          <Suspense fallback={null}>
            <LearningXp placement="workspace" award={award} />
          </Suspense>
        )}
        <div className="immersive-preferences">
          <Button
            size="icon"
            variant="outline"
            type="button"
            aria-label={t("learning.feedback.sound")}
            aria-pressed={sound}
            title={t(sound ? "learning.feedback.soundOn" : "learning.feedback.soundOff")}
            onClick={() => {
              setEnabled(!sound);
              if (!sound) activateFeedbackAudio();
            }}
          >
            {sound ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
          </Button>
          <Button
            size="icon"
            variant="outline"
            type="button"
            onClick={toggleTheme}
            aria-label={t(dark ? "redesign.lightTheme" : "redesign.darkTheme")}
          >
            {dark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
          </Button>
        </div>
      </header>
      <div className="immersive-body" data-pane={pane} data-mobile={mobile}>
        <ResizablePanelGroup
          orientation="horizontal"
          defaultLayout={layout}
          onLayoutChanged={(values) => {
            if (mobile || typeof values["theory"] !== "number") return;
            try {
              localStorage.setItem(layoutKey, String(values["theory"]));
            } catch {
              /* Optional preference. */
            }
          }}
        >
          <ResizablePanel
            id="theory"
            data-workspace-pane="study"
            className="immersive-education"
            style={{ overflow: "hidden" }}
            minSize="27%"
            maxSize="55%"
          >
            <Tabs
              value={pane === "activities" ? "lesson" : pane}
              onValueChange={setPane}
              className="immersive-tabs-root"
            >
              <TabsList
                aria-label={t("learning.workspace.studyMaterial")}
                className="immersive-tabs"
              >
                {features.map((feature) => (
                  <TabsTrigger value={feature} key={feature}>
                    {t(`learning.workspace.${feature}`)}
                  </TabsTrigger>
                ))}
              </TabsList>
              <div className="immersive-scroll">
                <TabsContent value="lesson" className="immersive-reading" lang={lessonLanguage}>
                  {interfaceLanguage !== lessonLanguage && (
                    <p className="immersive-muted">{t("learning.languageUz")}</p>
                  )}
                  {loading ? (
                    <p role="status">{t("learning.loadingLesson")}</p>
                  ) : blocks ? (
                    theory.map((block) => <div key={block.id}>{render(block)}</div>)
                  ) : (
                    <div role="alert">
                      <p>{t("learning.contentErrorBody")}</p>
                      <Button onClick={retry}>{t("learning.retry")}</Button>
                    </div>
                  )}
                </TabsContent>
                <TabsContent value="reference">
                  <Reference theory={theory} course={course} lesson={lesson} render={render} />
                  <PeerAssistance skillIds={course.skillIds} origin={origin} />
                </TabsContent>
                <TabsContent value="submissions">
                  <Submissions release={course.releaseId} activities={assessments} />
                </TabsContent>
              </div>
            </Tabs>
          </ResizablePanel>
          <ResizableHandle
            withHandle
            aria-label={t("learning.workspace.resize")}
            className="immersive-separator"
          />
          <ResizablePanel
            id="activity"
            data-workspace-pane="activity"
            className="immersive-activity"
            style={{ overflow: "hidden" }}
            minSize="45%"
          >
            <Tabs
              value={activity}
              onValueChange={(value) => {
                setChosenActivity(value);
                if (value === "editor") {
                  // Load the studio and its editor in parallel after an explicit tab selection.
                  void import("./MonacoSource").catch(() => undefined);
                  setEditorOpened(true);
                }
              }}
              className="immersive-tabs-root"
            >
              <TabsList aria-label={t("learning.workspace.activities")} className="immersive-tabs">
                {activityTabs.map((tab) => (
                  <TabsTrigger value={tab} key={tab}>
                    {t(`learning.workspace.${tab}`)}
                  </TabsTrigger>
                ))}
              </TabsList>
              <div className="immersive-scroll immersive-stage">
                {practice.length > 0 && (
                  <TabsContent value="practice" forceMount hidden={activity !== "practice"}>
                    {practice.map((block) => (
                      <div key={block.id}>{render(block)}</div>
                    ))}
                  </TabsContent>
                )}
                {example && (
                  <TabsContent value="editor" forceMount hidden={activity !== "editor"}>
                    {editorOpened && (
                      <Suspense
                        fallback={<p role="status">{t("learning.workspace.loadingEditor")}</p>}
                      >
                        <ProgrammingLab example={example} course={course} lesson={lesson} />
                      </Suspense>
                    )}
                  </TabsContent>
                )}
                {labs.length > 0 && (
                  <TabsContent value="lab" forceMount hidden={activity !== "lab"}>
                    <section className="immersive-netlab" aria-labelledby="immersive-netlab-title">
                      <h2 id="immersive-netlab-title">{t("lab.lessonTitle")}</h2>
                      <p>{t("lab.lessonBody")}</p>
                      {labs.map((task) => (
                        <div key={task.id}>
                          <strong>{task.title}</strong>
                          <Button asChild>
                            <Link
                              to="/learn/lab/$labId"
                              params={{ labId: task.id }}
                              aria-label={t("lab.lessonOpen") + ": " + task.title}
                            >
                              {t("lab.lessonOpen")}
                              <ArrowRight aria-hidden="true" />
                            </Link>
                          </Button>
                        </div>
                      ))}
                    </section>
                  </TabsContent>
                )}
                <TabsContent value="quiz" forceMount hidden={activity !== "quiz"}>
                  {blocks ? (
                    <VerifiedCoursePanel
                      course={course}
                      lessonRevision={lesson.revisionId}
                      assessment={verified}
                      quiz
                      quizVisible={activity === "quiz" && (!mobile || pane === "activities")}
                      onQuizFinished={() => setCompletionRequested(true)}
                      onQuizAward={(newAward) =>
                        setAward((prior) => {
                          const rewards = [
                            ...new Map(
                              [...(prior?.rewards ?? []), ...newAward.rewards].map((reward) => [
                                reward.id,
                                reward,
                              ]),
                            ).values(),
                          ];
                          return {
                            ...newAward,
                            rewards,
                            earned: rewards.reduce((sum, reward) => sum + reward.total, 0),
                          };
                        })
                      }
                    />
                  ) : (
                    <p>{t("learning.loadingLesson")}</p>
                  )}
                </TabsContent>
              </div>
              <footer className="immersive-footer">
                {previous && lessonLink(previous, t("learning.previous"), true)}
                {complete && continuation
                  ? lessonLink(
                      continuation,
                      t("learning.workspace.nextLesson"),
                      false,
                      nextVerified && recommendation ? `verified-${recommendation.id}` : undefined,
                    )
                  : next && lessonLink(next, t("learning.next"), true)}
              </footer>
            </Tabs>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
      <nav className="immersive-mobile-nav" aria-label={t("learning.workspace.mobileSections")}>
        {["lesson", "activities", "reference", "submissions"].map((section) => (
          <button
            key={section}
            type="button"
            aria-pressed={pane === section}
            onClick={() => setPane(section)}
          >
            {t(`learning.workspace.${section}`)}
          </button>
        ))}
      </nav>
      <Dialog open={celebrate} onOpenChange={setCelebrate}>
        <DialogContent
          className="immersive-completion"
          closeLabel={t("learning.workspace.close")}
          data-peer-theme={dark ? "app-dark" : "app-light"}
        >
          {!(CompletionXp && award) && (
            <span className="immersive-completion-glyph" aria-hidden="true">
              <Check size={26} />
            </span>
          )}
          <DialogTitle>{t("learning.progress.lessonComplete")}</DialogTitle>
          <DialogDescription>
            {title} · {i18n.t("learning.progress.checks", { passed, total: required.length })}
          </DialogDescription>
          {CompletionXp && award && (
            <Suspense fallback={null}>
              <CompletionXp award={award} />
            </Suspense>
          )}
          <div className="immersive-actions">
            {continuation &&
              lessonLink(
                continuation,
                t("learning.workspace.nextLesson"),
                false,
                nextVerified && recommendation ? `verified-${recommendation.id}` : undefined,
              )}
            <Button
              variant="outline"
              onClick={() => {
                setCelebrate(false);
                setPane("lesson");
              }}
            >
              {t("learning.workspace.reviewLesson")}
            </Button>
            {exit}
          </div>
          <PeerAssistance skillIds={course.skillIds} origin={origin} />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Reference({
  theory,
  course,
  lesson,
  render,
}: {
  theory: LessonBlock[];
  course: CourseRelease;
  lesson: LessonReference;
  render: (block: LessonBlock) => ReactNode;
}) {
  const { t, interfaceLanguage } = useTranslation();
  const [search, setSearch] = useState("");
  const sections: { title: string; key: string; blocks: LessonBlock[] }[] = [];
  let entry = {
    title: contentCopy(course.title, interfaceLanguage),
    key: "course",
    blocks: [] as LessonBlock[],
  };
  sections.push(entry);
  for (const block of theory) {
    if (block.type === "heading") {
      entry = { title: block.text, key: block.id, blocks: [] };
      sections.push(entry);
    } else {
      entry.blocks.push(block);
    }
  }
  const term = search.trim().toLocaleLowerCase(interfaceLanguage);
  const visible = sections.filter(
    ({ title, blocks }) =>
      blocks.length &&
      (title + " " + JSON.stringify(blocks)).toLocaleLowerCase(interfaceLanguage).includes(term),
  );
  return (
    <div className="immersive-reference">
      <h2>
        <BookOpen aria-hidden="true" size={19} />
        {t("learning.workspace.reference")}
      </h2>
      <label>
        {t("learning.workspace.searchReference")}
        <input
          type="search"
          value={search}
          maxLength={80}
          onChange={(event) => setSearch(event.target.value)}
        />
      </label>
      {visible.length ? (
        visible.map((section) => (
          <details key={section.key} open={Boolean(term) || undefined}>
            <summary>{section.title}</summary>
            {section.blocks.map((block) => (
              <div key={block.id}>{render(block)}</div>
            ))}
          </details>
        ))
      ) : (
        <p role="status">{t("learning.workspace.noReference")}</p>
      )}
      <details>
        <summary>{t("learning.pathCourses")}</summary>
        <Outline course={course} currentLessonId={lesson.id} />
      </details>
    </div>
  );
}

function Submissions({
  release,
  activities,
}: {
  release: string;
  activities: readonly VerifiedActivity[];
}) {
  const { t, i18n, interfaceLanguage } = useTranslation();
  const scope = useLearningScope();
  const enrollment = useCourseEnrollment(release);
  const generation =
    enrollment.data && enrollment.isSuccess && scope?.session?.state === "active"
      ? scope.session.generation
      : undefined;
  const results = useQueries({
    queries: activities.map((activity) =>
      verifiedResultQuery(scope, generation, release, activity.id),
    ),
  });
  const hasError = results.some((row) => row.isError);
  const rows = results.flatMap(({ data }, index) =>
    data && activities[index] ? [{ data, activity: activities[index] }] : [],
  );
  return (
    <section className="immersive-submissions">
      <h2>{t("learning.workspace.submissions")}</h2>
      <p>{t("learning.workspace.historyHelp")}</p>
      {generation && results.some((row) => row.isPending) && (
        <p role="status">{t("common.loading")}</p>
      )}
      {hasError && <p role="status">{t("learning.progress.unavailable")}</p>}
      {!hasError && !rows.length && (!generation || results.every((row) => !row.isPending)) && (
        <p>{t("learning.workspace.emptySubmissions")}</p>
      )}
      <ul role="list">
        {rows.map(({ data, activity }) => (
          <li key={activity.id}>
            <strong>
              {interfaceLanguage === "en"
                ? (activity.promptEn ?? activity.prompt)
                : activity.prompt}
            </strong>
            <p>
              {t(activity.required ? "learning.progress.required" : "learning.progress.optional")}
            </p>
            <p>
              {t(
                data.latestOutcome === "passed"
                  ? "learning.progress.passed"
                  : "learning.progress.retry",
              )}
            </p>
            <time dateTime={data.lastVerifiedAt.toDate().toISOString()}>
              {new Intl.DateTimeFormat(interfaceLanguage, {
                dateStyle: "medium",
                timeStyle: "short",
              }).format(data.lastVerifiedAt.toDate())}
            </time>
            <p>{i18n.t("learning.workspace.attemptCount", { count: data.attemptCount })}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
