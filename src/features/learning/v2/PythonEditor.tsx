import { lazy, Suspense, useState } from "react";
import { Code2, Play } from "lucide-react";
import { auth } from "@/lib/firebase";
import { useWorkspaceTheme } from "@/components/workspace/useWorkspaceTheme";
import { useLearningScope } from "../persistence/scope";
import { learningInteractiveEnabled } from "../preview";
import { draftLimit, openDraft, type DraftSaveStatus } from "../workspace/drafts";
import { local, useLanguage } from "./client";
import { pythonStudyRelease } from "./python-study-id";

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

export default function PythonEditor({
  lessonId,
  owner,
  exampleOutput,
}: {
  lessonId: string;
  owner: { scope: NonNullable<ReturnType<typeof useLearningScope>>; generation: string } | null;
  exampleOutput: string | undefined;
}) {
  const t = local(useLanguage());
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
  const [value, setValue] = useState(draft?.text ?? "");
  const [status, setStatus] = useState<DraftSaveStatus | undefined>();
  const change = (next: string) => {
    setValue(next);
    setStatus(draft?.save(next) ?? "unsaved");
  };
  const label = t("Python source editor", "Python kod muharriri");
  return (
    <div className="lr-editor">
      <div className="lr-editor-toolbar">
        <span>
          <Code2 aria-hidden="true" /> main.py
        </span>
        <button
          className="lr-action"
          type="button"
          aria-pressed={plain}
          onClick={() => setPlain(!plain)}
        >
          {t("Plain text mode", "Oddiy matn rejimi")}
        </button>
        <button
          className="lr-action lr-run"
          type="button"
          disabled
          aria-describedby="python-run-state"
        >
          <Play aria-hidden="true" />
          {t("Run Python", "Pythonni ishga tushirish")}
        </button>
      </div>
      <p id="python-run-state">
        {t(
          "A secure runner is required. No code was executed.",
          "Xavfsiz bajarish muhiti kerak. Kod bajarilmadi.",
        )}
      </p>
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
      {learningInteractiveEnabled && (
        <section className="lr-code-results" aria-labelledby="python-output">
          <h3 id="python-output">{t("Program output", "Dastur chiqishi")}</h3>
          <p>{t("No run results yet.", "Hozircha bajarish natijasi yo‘q.")}</p>
          {exampleOutput && (
            <figure className="lr-example-output">
              <figcaption>
                {t("Expected output from the lesson example", "Dars misolining kutilgan chiqishi")}
              </figcaption>
              <pre className="lv2-python-snippet">
                <code>{exampleOutput}</code>
              </pre>
            </figure>
          )}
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
      <span className="lr-save-status" role="status">
        {status === "saved"
          ? t("Draft saved on this device", "Qoralama shu qurilmada saqlandi")
          : status === "conflict"
            ? t("Another tab changed this draft.", "Qoralama boshqa oynada o‘zgartirilgan.")
            : status === "unsaved"
              ? t("Draft not saved", "Qoralama saqlanmadi")
              : null}
      </span>
    </div>
  );
}
