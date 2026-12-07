import { lazy, Suspense, useState } from "react";
import { Code2, Lightbulb, Play } from "lucide-react";
import { auth } from "@/lib/firebase";
import { useWorkspaceTheme } from "@/components/workspace/useWorkspaceTheme";
import { useLearningScope } from "../persistence/scope";
import { learningInteractiveEnabled } from "../preview";
import { learningRunnerEnabled } from "../runner/flags";
import type { TestSummary } from "../runner/CodeRunner";
import { draftLimit, openDraft, type DraftSaveStatus } from "../workspace/drafts";
import { local, useLanguage } from "./client";
import type { Challenge } from "../content/course/types";
import type { Words } from "../content/expanded/types";
import { pythonStudyRelease } from "./python-study-id";

const CodeRunner = lazy(() => import("../runner/CodeRunner"));
const MonacoSource = lazy(() =>
  import("../workspace/MonacoSource").catch(() => ({ default: PlainSource })),
);

function PlainSource({
  label,
  initialValue,
  change,
}: {
  label: string;
  initialValue: string;
  change: (value: string) => void;
}) {
  return (
    <textarea
      aria-label={label}
      defaultValue={initialValue}
      spellCheck={false}
      maxLength={draftLimit}
      rows={10}
      onChange={({ target }) => change(target.value)}
    />
  );
}

/**
 * The challenge description, acceptance criteria, progressive code hints and the reference
 * solution (only after the last hint). Shown beside the editor, never duplicated inside it.
 */
export function ChallengeBrief({ challenge }: { challenge: Challenge }) {
  const locale = useLanguage();
  const t = local(locale);
  const word = (pair: Words) => pair[locale === "uz" ? 0 : 1];
  const [hints, setHints] = useState(0);
  return (
    <section className="lr-challenge" aria-labelledby="python-challenge">
      <h3 id="python-challenge">{t("Challenge", "Mustaqil topshiriq")}</h3>
      <p>{word(challenge.brief)}</p>
      <details className="lr-criteria" open>
        <summary>
          {t("A complete answer", "To‘liq javob mezonlari")} ({challenge.criteria.length})
        </summary>
        <ul>
          {challenge.criteria.map((item) => (
            <li key={item[1]}>{word(item)}</li>
          ))}
        </ul>
      </details>
      <div className="lv2-python-actions">
        <button
          type="button"
          className="lr-action"
          disabled={hints >= challenge.hints.length}
          onClick={() => setHints(hints + 1)}
        >
          <Lightbulb aria-hidden="true" />
          {hints
            ? t("Next code hint", "Keyingi kod ko‘rsatmasi")
            : t("Code hint", "Kod ko‘rsatmasi")}{" "}
          ({hints}/{challenge.hints.length})
        </button>
      </div>
      <ol aria-live="polite">
        {challenge.hints.slice(0, hints).map((hint) => (
          <li key={hint[1]}>
            <code>{word(hint)}</code>
          </li>
        ))}
      </ol>
      {hints >= challenge.hints.length && (
        <details>
          <summary>{t("Show a reference solution", "Namunaviy yechimni ko‘rish")}</summary>
          <p>
            {t(
              "Other solutions are fine if the tests pass.",
              "Testlardan o‘tsa, boshqa yechimlar ham to‘g‘ri.",
            )}
          </p>
          <pre className="lv2-python-snippet" tabIndex={0}>
            <code>{challenge.solution}</code>
          </pre>
        </details>
      )}
      <p className="lv2-python-muted">
        {t(
          "Hints are free. Tests are formative practice: 0 XP, 0 gems, no mastery.",
          "Ko‘rsatmalar bepul. Testlar faqat mashq uchun: 0 XP, 0 gem, mahorat berilmaydi.",
        )}
      </p>
    </section>
  );
}

export default function PythonEditor({
  lessonId,
  owner,
  challenge,
  onTestsStart,
  onTestsDone,
}: {
  lessonId: string;
  owner: { scope: NonNullable<ReturnType<typeof useLearningScope>>; generation: string } | null;
  challenge?: Challenge | undefined;
  onTestsStart?: () => void;
  onTestsDone?: (summary: TestSummary) => void;
}) {
  const locale = useLanguage();
  const t = local(locale);
  const word = (pair: Words) => pair[locale === "uz" ? 0 : 1];
  const { dark } = useWorkspaceTheme();
  const [plain, setPlain] = useState(false);
  const [draft] = useState(() =>
    owner
      ? openDraft(
          {
            environment: owner.scope.api.key,
            uid: owner.scope.uid,
            generation: owner.generation,
            release: pythonStudyRelease,
            lesson: lessonId,
            activity: "python-source",
          },
          "",
          () => !owner.scope.closing && auth.currentUser?.uid === owner.scope.uid,
        )
      : null,
  );
  const [value, setValue] = useState(() => draft?.text || challenge?.starter || "");
  const [status, setStatus] = useState<DraftSaveStatus | undefined>();
  const change = (next: string) => {
    setValue(next);
    setStatus(draft?.save(next) ?? "unsaved");
  };
  const label = t("Python source editor", "Python kod muharriri");
  return (
    <div className="lr-editor">
      <div className="lr-editor-toolbar" data-runner-part="editor">
        <span>
          <Code2 aria-hidden="true" /> main.py
        </span>
        <span className="lr-save-status" role="status">
          {status === "saved"
            ? t("Draft saved on this device", "Qoralama shu qurilmada saqlandi")
            : status === "conflict"
              ? t("Another tab changed this draft.", "Qoralama boshqa oynada o‘zgartirilgan.")
              : status === "unsaved"
                ? t("Draft not saved", "Qoralama saqlanmadi")
                : null}
        </span>
        <button
          className="lr-action"
          type="button"
          aria-pressed={plain}
          onClick={() => setPlain(!plain)}
        >
          {t("Plain text mode", "Oddiy matn rejimi")}
        </button>
        {!learningRunnerEnabled && (
          <button
            className="lr-action lr-run"
            type="button"
            disabled
            aria-describedby="python-run-state"
          >
            <Play aria-hidden="true" />
            {t("Run Python", "Pythonni ishga tushirish")}
          </button>
        )}
      </div>
      {!learningRunnerEnabled && (
        <p id="python-run-state">
          {t(
            "A secure runner is required. No code was executed.",
            "Xavfsiz bajarish muhiti kerak. Kod bajarilmadi.",
          )}
        </p>
      )}
      <div className="lr-editor-surface" data-runner-part="editor">
        {plain ? (
          <PlainSource label={label} initialValue={value} change={change} />
        ) : (
          <Suspense fallback={<p role="status">{t("Loading editor…", "Muharrir yuklanmoqda…")}</p>}>
            <MonacoSource
              label={label}
              language="python"
              dark={dark}
              initialValue={value}
              change={change}
            />
          </Suspense>
        )}
      </div>
      {learningRunnerEnabled && (
        <Suspense fallback={<p role="status">{t("Loading…", "Yuklanmoqda…")}</p>}>
          <CodeRunner
            language="python"
            source={value}
            variant="study"
            tests={challenge ? { brief: word(challenge.brief), cases: challenge.cases } : undefined}
            onTestsStart={onTestsStart}
            onTestsDone={onTestsDone}
          />
        </Suspense>
      )}
      {learningInteractiveEnabled && !learningRunnerEnabled && (
        <section className="lr-code-results" aria-labelledby="python-output">
          <h3 id="python-output">{t("Program output", "Dastur chiqishi")}</h3>
          <p>{t("No run results yet.", "Hozircha bajarish natijasi yo‘q.")}</p>
          {lessonId === "py-project" && (
            <details>
              <summary>{t("Manual checks", "Qo‘lda tekshirish")}</summary>
              <ul>
                <li>
                  {t(
                    "Atlas (−2), Poems (0), Garden (+3) → Atlas only.",
                    "Atlas (−2), Poems (0), Garden (+3) → faqat Atlas.",
                  )}
                </li>
                <li>
                  {t(
                    "No loans → the empty-result message.",
                    "Kitob qarzlari yo‘q → bo‘sh natija xabari.",
                  )}
                </li>
                <li>
                  {t(
                    "The original records and their order stay intact.",
                    "Asl yozuvlar va ularning tartibi o‘zgarmaydi.",
                  )}
                </li>
              </ul>
            </details>
          )}
        </section>
      )}
    </div>
  );
}
