import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  Bug,
  Check,
  CircleAlert,
  Code2,
  FlaskConical,
  Lightbulb,
  ListChecks,
  ListOrdered,
  Map,
} from "lucide-react";
import { auth } from "@/lib/firebase";
import { LearningCode } from "../LearningCode";
import { courseQuestions } from "../content/python-course/course";
import type { CourseLesson } from "../content/course/types";
import type { Words } from "../content/expanded/types";
import { useLearningScope } from "../persistence/scope";
import { openDraft } from "../workspace/drafts";
import { learningInteractiveEnabled } from "../preview";
import { learningRunnerEnabled } from "../runner/flags";
import { RunnerScope } from "../runner/runner-scope";
import type { TestSummary } from "../runner/CodeRunner";
import { playFeedback } from "../activities/feedback-audio";
import { SplitPane } from "../course-ui/SplitPane";
import { ActivityMemory } from "../course-ui/ActivityMemory";
import { OrderingActivity } from "../course-ui/OrderingActivity";
import { DebugPreview } from "../course-ui/DebugPreview";

import { LessonComplete } from "../course-ui/LessonComplete";
import { useDesktop } from "../course-ui/useDesktop";
import PythonEditor, { ChallengeBrief } from "./PythonEditor";
import { local, useLanguage } from "./client";
import { advanceRecovery, readRecovery } from "./python-recovery";
import { pythonStudyCourse, pythonStudyRelease } from "./python-study-id";
import "../course-ui/course-ui.css";

// The runnable snippet pulls in the runner session; load it only when a learner opens one.
const RunnableSnippet = lazy(() =>
  import("../course-ui/RunnableSnippet").then((module) => ({ default: module.RunnableSnippet })),
);

type StudyOwner = { scope: NonNullable<ReturnType<typeof useLearningScope>>; generation: string };
type View = "theory" | "check" | "code" | "results";

const courseParams = { courseId: pythonStudyCourse };
const lessonRoute = "/learn/courses/$courseId/lessons/$lessonId" as const;

const projectSteps: Words[] = [
  [
    "Har yozuvda title va days_left bo‘lsin. Uchta kitob bilan boshlang.",
    "Give every record a title and days_left. Start with three books.",
  ],
  [
    "Sikl bilan yozuvlarni ko‘ring. Faqat manfiy kunli kitob nomlarini yig‘ing.",
    "Loop over the records and collect titles with negative days only.",
  ],
  [
    "Har kechikkan kitobni bir marta ko‘rsating. Bo‘sh ro‘yxatga alohida xabar yozing.",
    "Show each overdue book once. Write a separate message for an empty result.",
  ],
  [
    "−2, 0, +3 hamda bo‘sh ma’lumotlar bilan qoidani qo‘lda tekshiring.",
    "Trace the rule with −2, 0, +3 and an empty input. Check that input records stay intact.",
  ],
];

/**
 * Immersive Python lesson workspace. Desktop: the lesson (Learn, Practice, Challenge) on the left
 * and the editor, console and public tests on the right, in a resizable split. Mobile: one
 * column with Learn, Practice, Code and Results views. Views are switched with CSS, so the editor
 * and its draft stay mounted while the learner moves between them.
 */
export function PythonWorkspace({
  lesson,
  practiced,
  onPractice,
  owner,
  nextLesson,
  exampleOutput,
}: {
  lesson: CourseLesson;
  practiced: boolean;
  onPractice: () => void;
  owner: StudyOwner | null;
  nextLesson: CourseLesson | undefined;
  exampleOutput: string | undefined;
}) {
  const locale = useLanguage();
  const t = local(locale);
  const word = (pair: Words) => pair[locale === "uz" ? 0 : 1];
  const desktop = useDesktop();
  const [view, setView] = useState<View>(lesson.id === "py-project" ? "code" : "theory");
  const [codeOpened, setCodeOpened] = useState(desktop || view === "code");
  const [ordered, setOrdered] = useState(false);
  const [debugged, setDebugged] = useState(false);
  const [tests, setTests] = useState<TestSummary>();
  const [explore, setExplore] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const focusTitle = useRef(false);
  const shownView: View = desktop && view === "results" ? "code" : view;

  useEffect(() => {
    if (focusTitle.current) title.current?.focus();
  }, [shownView]);

  const choose = (next: View) => {
    focusTitle.current = true;
    if (next === "code" || next === "results") setCodeOpened(true);
    setView(next);
  };

  // ---- Knowledge check (formative), with recovery of missed items.
  const questions = courseQuestions(lesson.id);
  const questionIds = questions.map(({ id }) => id);
  const [recoveryDraft] = useState(() =>
    learningInteractiveEnabled && owner && questions.length
      ? openDraft(
          {
            environment: owner.scope.api.key,
            uid: owner.scope.uid,
            generation: owner.generation,
            release: pythonStudyRelease,
            lesson: lesson.id,
            activity: "formative-recovery-v1",
          },
          "",
          () => !owner.scope.closing && auth.currentUser?.uid === owner.scope.uid,
        )
      : null,
  );
  const [recovery, setRecovery] = useState(() =>
    readRecovery(recoveryDraft?.text ?? "", questionIds),
  );
  const [reviewed, setReviewed] = useState<ReadonlySet<string>>(new Set());
  const inReview = recovery.next >= questions.length && recovery.missed.length > 0;
  const activeQuestion =
    questions[recovery.next] ?? questions.find(({ id }) => id === recovery.missed[0]);
  const exercise = learningInteractiveEnabled ? activeQuestion?.question : lesson.practice;
  const quizReady = learningInteractiveEnabled && questions.length > 0 && !activeQuestion;
  const finished = quizReady && practiced;
  const [recoverySaved, setRecoverySaved] = useState(true);
  const [answer, setAnswer] = useState("");
  const [hintCount, setHintCount] = useState(0);
  const [verdict, setVerdict] = useState<boolean>();
  const changeAnswer = (value: string) => {
    setAnswer(value);
    setVerdict(undefined);
  };
  const continueQuiz = () => {
    if (verdict === undefined) return;
    if (inReview && verdict && activeQuestion)
      setReviewed((old) => new Set(old).add(activeQuestion.id));
    const updated = advanceRecovery(recovery, questionIds, verdict);
    setRecovery(updated);
    setRecoverySaved(recoveryDraft?.save(JSON.stringify(updated)) === "saved");
    setHintCount(0);
    changeAnswer("");
    title.current?.focus();
  };
  const restartQuiz = () => {
    const reset = readRecovery("", questionIds);
    setRecovery(reset);
    setRecoverySaved(recoveryDraft?.save(JSON.stringify(reset)) === "saved");
    choose("check");
  };
  const kinds = {
    predict: t("Predict the output", "Chiqishni taxmin qiling"),
    complete: t("Complete the code", "Kodni to‘ldiring"),
    repair: t("Fix the error", "Xatoni tuzating"),
    choose: t("Check your understanding", "Tushunchani tekshiring"),
  };

  const nextLink = nextLesson && (
    <Link
      className="lv2-button"
      to={lessonRoute}
      params={{ ...courseParams, lessonId: nextLesson.id }}
    >
      {t("Continue to next lesson", "Keyingi darsga o‘tish")}
      <ArrowRight aria-hidden="true" />
    </Link>
  );

  const tabs: { id: View; label: string; icon: typeof BookOpen; mobileOnly?: boolean }[] = [
    { id: "theory", label: t("Learn", "O‘rganish"), icon: BookOpen },
    { id: "check", label: t("Try it", "Sinab ko‘ring"), icon: Lightbulb },
    { id: "code", label: t("Code", "Kod yozish"), icon: Code2 },
    ...(learningRunnerEnabled && lesson.challenge
      ? [
          {
            id: "results" as const,
            label: t("Results", "Natijalar"),
            icon: ListChecks,
            mobileOnly: true,
          },
        ]
      : []),
  ];

  const guide = (
    <div className="lr-guide">
      {shownView === "theory" && renderTheory()}
      {shownView === "check" && renderCheck()}
      {(shownView === "code" || shownView === "results") && renderChallenge()}
    </div>
  );

  const code =
    codeOpened || desktop ? (
      <div className="lr-code-pane">
        <PythonEditor
          lessonId={lesson.id}
          owner={owner}
          challenge={lesson.challenge}
          onTestsStart={() => {
            if (!desktop) return setView("results");
            // Desktop: scroll only the editor pane so the results are in view; the page stays put.
            requestAnimationFrame(() => {
              const tests = document.querySelector<HTMLElement>(
                '.lr-ws [data-runner-part="tests"]',
              );
              const pane = tests?.closest<HTMLElement>(".cu-pane");
              if (!tests || !pane) return;
              pane.scrollTo({
                top:
                  pane.scrollTop +
                  tests.getBoundingClientRect().top -
                  pane.getBoundingClientRect().top -
                  8,
                behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                  ? "auto"
                  : "smooth",
              });
            });
          }}
          onTestsDone={setTests}
        />
      </div>
    ) : null;

  return (
    <RunnerScope language="python">
      <ActivityMemory
        scope={{
          learner: owner?.scope.uid ?? "guest",
          course: pythonStudyCourse,
          lesson: lesson.id,
        }}
      >
        <div
          className="lv2-python-workbench lr-ws"
          data-activity={shownView}
          data-layout={desktop ? "split" : "stack"}
        >
          <nav className="lr-activities" aria-label={t("Lesson activities", "Dars mashg‘ulotlari")}>
            {tabs
              .filter((tab) => !(tab.mobileOnly && desktop))
              .map((tab) => (
                <button
                  key={tab.id}
                  className="lr-action"
                  type="button"
                  aria-pressed={shownView === tab.id}
                  onClick={() => choose(tab.id)}
                >
                  <tab.icon aria-hidden="true" />
                  {tab.label}
                  {tab.id === "results" && tests && (
                    <small className="lr-tab-count">
                      {tests.passed}/{tests.total}
                    </small>
                  )}
                </button>
              ))}
          </nav>
          {desktop ? (
            <SplitPane
              label={t("Resize lesson and editor", "Dars va muharrir kengligini o‘zgartirish")}
              start={guide}
              end={code}
            />
          ) : (
            <div className="lr-stack">
              <div className="lr-stack-guide">{guide}</div>
              <div className="lr-stack-code">{code}</div>
            </div>
          )}
        </div>
      </ActivityMemory>
    </RunnerScope>
  );

  function heading(
    id: string,
    text: string,
    chip?: { kind: string; label: string },
    lead?: ReactNode,
  ) {
    return (
      <header className="lr-pane-head">
        {chip && (
          <p className="cu-chip" data-kind={chip.kind}>
            {chip.label}
          </p>
        )}
        <h2 id={id} tabIndex={-1} ref={title}>
          {text}
        </h2>
        {lead}
      </header>
    );
  }

  function renderTheory() {
    return (
      <section className="lv2-python-panel lr-theory-panel" aria-labelledby="python-learn">
        {heading(
          "python-learn",
          t("Learn", "O‘rganish"),
          undefined,
          <p className="lr-objective">
            <strong>{t("Goal", "Maqsad")}:</strong> {word(lesson.objective)}
          </p>,
        )}
        <p>{word(lesson.explanation)}</p>
        {"source" in lesson.example && (
          <LearningCode
            language="python"
            source={lesson.example.source}
            caption={word(lesson.example.caption)}
          />
        )}
        {"rows" in lesson.example && (
          <dl>
            {lesson.example.rows.map(([key, value]) => (
              <div key={word(key)}>
                <dt>{word(key)}</dt>
                <dd>{word(value)}</dd>
              </div>
            ))}
          </dl>
        )}
        {exampleOutput && (
          <figure className="lr-example-output">
            <figcaption>{t("Expected example output", "Misolning kutilgan chiqishi")}</figcaption>
            <pre className="lv2-python-snippet" tabIndex={0}>
              <code>{exampleOutput}</code>
            </pre>
          </figure>
        )}
        {learningRunnerEnabled &&
          "source" in lesson.example &&
          (explore ? (
            <Suspense fallback={null}>
              <RunnableSnippet
                mode="example"
                id={"explore-" + lesson.id}
                source={lesson.example.source}
                expected={exampleOutput}
              />
            </Suspense>
          ) : (
            <button type="button" className="lr-action" onClick={() => setExplore(true)}>
              <FlaskConical aria-hidden="true" />
              {t("Edit and run this example", "Misolni o‘zgartirib ishga tushirish")}
            </button>
          ))}
        <details>
          <summary>{t("Common mistake", "Ko‘p uchraydigan xato")}</summary>
          <p>{word(lesson.mistake)}</p>
        </details>
        <p>{word(lesson.summary)}</p>
        <button type="button" className="lv2-button" onClick={() => choose("check")}>
          {t("Continue to practice", "Mashqqa o‘tish")}
          <ArrowRight aria-hidden="true" />
        </button>
      </section>
    );
  }

  function renderCheck() {
    const steps = [
      {
        label: t("Questions", "Savollar"),
        done: quizReady || (!learningInteractiveEnabled && verdict === true),
      },
      ...(lesson.ordering ? [{ label: t("Arrange", "Tartiblash"), done: ordered }] : []),
      ...(lesson.debug ? [{ label: t("Debug", "Xatoni tuzatish"), done: debugged }] : []),
    ];
    const quizDone = steps[0]!.done;
    return (
      <section className="lv2-python-panel" aria-labelledby="python-try">
        {heading("python-try", t("Try it", "Sinab ko‘ring"), {
          kind: inReview ? "review" : "practice",
          label: inReview
            ? t("Review", "Takrorlash")
            : t("Guided practice", "Yo‘naltirilgan mashq"),
        })}
        {steps.length > 1 && (
          <ol className="cu-steps" aria-label={t("Practice steps", "Mashq bosqichlari")}>
            {steps.map((step, index) => (
              <li key={step.label} data-done={step.done || undefined}>
                <span aria-hidden="true">{step.done ? <Check /> : index + 1}</span>
                {step.label}
                <span className="cu-sr-only">
                  {step.done ? t("done", "bajarildi") : t("not done", "bajarilmagan")}
                </span>
              </li>
            ))}
          </ol>
        )}
        {learningInteractiveEnabled && activeQuestion && (
          <p className="lv2-python-muted" role="status">
            {inReview
              ? t("Review remaining", "Takrorlash uchun qoldi") + " · " + recovery.missed.length
              : t("Question", "Savol") + " " + (recovery.next + 1) + " / " + questions.length}
          </p>
        )}
        {learningInteractiveEnabled && !recoverySaved && (
          <p role="status">
            {t(
              "Quiz progress could only be kept for this visit.",
              "Savollar holati faqat shu tashrif uchun saqlandi.",
            )}
          </p>
        )}
        {exercise && renderQuestion(exercise)}
        {quizDone && lesson.ordering && (
          <OrderingActivity
            id={"order-" + lesson.id}
            task={lesson.ordering}
            onResult={(solved) => solved && setOrdered(true)}
          />
        )}
        {quizDone &&
          lesson.debug &&
          (learningRunnerEnabled ? (
            <Suspense fallback={null}>
              <RunnableSnippet
                mode="debug"
                id={"debug-" + lesson.id}
                task={lesson.debug}
                onResult={(fixed) => fixed && setDebugged(true)}
              />
            </Suspense>
          ) : (
            <DebugPreview id={"debug-" + lesson.id} task={lesson.debug} />
          ))}
        {quizReady && !finished && (
          <button
            className="lv2-button"
            type="button"
            onClick={() => {
              onPractice();
              title.current?.focus();
            }}
          >
            <Check aria-hidden="true" /> {t("Finish practice", "Mashqni yakunlash")}
          </button>
        )}
        {finished && (
          <>
            <LessonComplete
              stats={{
                activities: [
                  { label: ["Bilim tekshiruvi", "Knowledge check"], done: true },
                  ...(lesson.ordering
                    ? [{ label: ["Kodni tartiblash", "Arrange the code"] as Words, done: ordered }]
                    : []),
                  ...(lesson.debug
                    ? [{ label: ["Xatoni tuzatish", "Debugging"] as Words, done: debugged }]
                    : []),
                  ...(lesson.challenge
                    ? [
                        {
                          label: ["Mustaqil topshiriq testlari", "Challenge tests"] as Words,
                          done: !!tests && tests.passed === tests.total,
                        },
                      ]
                    : []),
                ],
                tests,
                reviewed: reviewed.size,
                concepts: lesson.title,
              }}
              nextAction={
                <>
                  {nextLink}
                  {nextLesson && (
                    <p className="cu-muted cu-next">
                      {t("Recommended next", "Tavsiya etilgan keyingi dars")}:{" "}
                      {word(nextLesson.title)}
                    </p>
                  )}
                </>
              }
              journeyAction={
                <Link
                  className="lr-action"
                  to="/learn/paths/$pathId"
                  params={{ pathId: pythonStudyCourse }}
                >
                  <Map aria-hidden="true" />
                  {t("Return to Journey", "O‘quv yo‘liga qaytish")}
                </Link>
              }
              onReview={restartQuiz}
            />
            <p className="lv2-python-muted" role="status">
              {t("Practice complete · 0 XP", "Mashq yakunlandi · 0 XP")}
            </p>
          </>
        )}
        {(finished || (!learningInteractiveEnabled && verdict === true)) && (
          <div className="lv2-python-actions">
            {!finished && nextLink}
            <button type="button" className="lr-action" onClick={() => choose("code")}>
              <Code2 aria-hidden="true" />
              {t("Open code practice", "Kod mashqini ochish")}
            </button>
          </div>
        )}
      </section>
    );
  }

  function renderQuestion(item: NonNullable<typeof exercise>) {
    const state = verdict === undefined ? undefined : verdict ? "correct" : "retry";
    return (
      <form
        className="cu-question"
        data-verdict={state}
        onSubmit={(event) => {
          event.preventDefault();
          if (!answer.trim() || (learningInteractiveEnabled && verdict !== undefined)) return;
          const correct = item.answers.includes(answer.trim());
          setVerdict(correct);
          playFeedback(correct ? "correct" : "incorrect", Symbol());
          if (correct && !learningInteractiveEnabled) onPractice();
        }}
      >
        <h3>{kinds[item.kind]}</h3>
        <pre className="lv2-python-snippet" tabIndex={0}>
          <code>{item.source}</code>
        </pre>
        {item.choices ? (
          <fieldset>
            <legend>{word(item.prompt)}</legend>
            {item.choices.map((choice) => (
              <label
                className="lv2-python-choice"
                key={choice}
                data-verdict={answer === choice ? state : undefined}
              >
                <input
                  type="radio"
                  name="python-answer"
                  value={choice}
                  checked={answer === choice}
                  disabled={learningInteractiveEnabled && verdict !== undefined}
                  onChange={() => changeAnswer(choice)}
                />
                <code>{choice}</code>
              </label>
            ))}
          </fieldset>
        ) : (
          <>
            <label htmlFor="python-prediction">{word(item.prompt)}</label>
            <input
              id="python-prediction"
              value={answer}
              maxLength={120}
              autoComplete="off"
              spellCheck={false}
              data-verdict={state}
              aria-invalid={verdict === false || undefined}
              readOnly={learningInteractiveEnabled && verdict !== undefined}
              onChange={({ target }) => changeAnswer(target.value)}
            />
          </>
        )}
        <div className="lv2-python-actions">
          {learningInteractiveEnabled && verdict !== undefined ? (
            <button type="button" className="lv2-button" onClick={continueQuiz}>
              {t("Continue", "Davom etish")} <ArrowRight aria-hidden="true" />
            </button>
          ) : (
            <button type="submit" className="lv2-button" disabled={!answer.trim()}>
              {t("Check answer", "Javobni tekshirish")}
            </button>
          )}
          <button
            type="button"
            className="lr-action"
            disabled={hintCount >= item.hints.length}
            onClick={() => setHintCount(hintCount + 1)}
          >
            {hintCount
              ? t("Next hint", "Keyingi ko‘rsatma")
              : t("Show a hint", "Ko‘rsatmani ochish")}
          </button>
        </div>
        <ol aria-live="polite">
          {item.hints.slice(0, hintCount).map((hint) => (
            <li key={hint[1]}>{word(hint)}</li>
          ))}
        </ol>
        <div role="status" className="lv2-python-result" data-verdict={state}>
          {verdict === true && (
            <p>
              <Check size={18} aria-hidden="true" />
              <strong>{t("Correct · Formative · 0 XP", "To‘g‘ri · Mashq · 0 XP")}</strong>{" "}
              {word(item.feedback)}
            </p>
          )}
          {verdict === false && (
            <p>
              <CircleAlert size={18} aria-hidden="true" />
              {learningInteractiveEnabled ? (
                <>
                  <strong>{t("Review this answer", "Javobni tahlil qiling")}</strong>{" "}
                  {word(item.feedback)}{" "}
                  {t(
                    "This question will come back in review.",
                    "Bu savol takrorlashda yana chiqadi.",
                  )}
                </>
              ) : (
                t(
                  "Try again. Trace the snippet or open a hint.",
                  "Yana urinib ko‘ring. Kodni qadam bilan kuzating yoki ko‘rsatmani oching.",
                )
              )}
            </p>
          )}
        </div>
      </form>
    );
  }

  function renderChallenge() {
    return (
      <section className="lv2-python-panel lr-challenge-panel" aria-labelledby="python-code">
        {heading(
          "python-code",
          lesson.id === "py-project"
            ? t("Build a book loan report", "Kitob qarzlari hisobotini tuzing")
            : t("Write your own version", "O‘z variantingizni yozing"),
          {
            kind: lesson.project ? "project" : "code",
            label: lesson.project
              ? t("Project", "Loyiha")
              : t("Independent challenge", "Mustaqil topshiriq"),
          },
        )}
        {lesson.activity && <p>{word(lesson.activity)}</p>}
        {lesson.id === "py-project" && (
          <ol>
            {projectSteps.map((step) => (
              <li key={step[1]}>{word(step)}</li>
            ))}
          </ol>
        )}
        {lesson.project && (
          <div className="lr-project">
            <p>
              <strong>{t("Goal", "Maqsad")}:</strong> {word(lesson.project.goal)}
            </p>
            <h3>{t("Milestones", "Bosqichlar")}</h3>
            <ol>
              {lesson.project.milestones.map((step) => (
                <li key={step[1]}>{word(step)}</li>
              ))}
            </ol>
          </div>
        )}
        {lesson.challenge && <ChallengeBrief challenge={lesson.challenge} />}
        {!desktop && (
          <button
            type="button"
            className="lr-action lr-to-results"
            onClick={() => choose("results")}
            hidden={!learningRunnerEnabled || !lesson.challenge}
          >
            <ListOrdered aria-hidden="true" />
            {t("Show test results", "Test natijalarini ko‘rish")}
          </button>
        )}
        {(exampleOutput || "source" in lesson.example) && (
          <details className="lr-reference" open={!learningRunnerEnabled || undefined}>
            <summary>{t("Lesson example", "Dars misoli")}</summary>
            {"source" in lesson.example && (
              <pre className="lv2-python-snippet" tabIndex={0}>
                <code>{lesson.example.source}</code>
              </pre>
            )}
            {exampleOutput && (
              <figure className="lr-example-output">
                <figcaption>
                  {t(
                    "Expected output from the lesson example",
                    "Dars misolining kutilgan chiqishi",
                  )}
                </figcaption>
                <pre className="lv2-python-snippet" tabIndex={0}>
                  <code>{exampleOutput}</code>
                </pre>
              </figure>
            )}
          </details>
        )}
        {lesson.project && (
          <details>
            <summary>{t("Ideas to improve it", "Yaxshilash g‘oyalari")}</summary>
            <ul>
              {lesson.project.improvements.map((idea) => (
                <li key={idea[1]}>{word(idea)}</li>
              ))}
            </ul>
          </details>
        )}
        {lesson.debug && (
          <p className="cu-muted">
            <Bug aria-hidden="true" />{" "}
            {t(
              "This lesson also has a debugging task in Try it.",
              "Bu darsda «Sinab ko‘ring» bo‘limida xatoni tuzatish topshirig‘i ham bor.",
            )}
          </p>
        )}
      </section>
    );
  }
}
