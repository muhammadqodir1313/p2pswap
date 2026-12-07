import { Copy, RotateCcw } from "lucide-react";
import { lazy, Suspense, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useWorkspaceTheme } from "@/components/workspace/useWorkspaceTheme";
import { useTranslation } from "@/lib/i18n";
import { auth } from "@/lib/firebase";
import type { CourseRelease, LessonBlock, LessonReference } from "../content/schema";
import { useLearningScope } from "../persistence/scope";
import { draftLimit, openDraft, type DraftSaveStatus, type DraftScope } from "./drafts";
import { previewDocument } from "./preview-document";
import { learningRunnerEnabled } from "../runner/flags";

const Monaco = lazy(() => import("./MonacoSource").catch(() => ({ default: TextSource })));
const SqlPractice = lazy(() => import("./SqlPractice"));
const CodeRunner = lazy(() => import("../runner/CodeRunner"));
const htmlStarter = '<main class="lesson-card">\n  <h1>PeerSwap</h1>\n</main>';
const cssStarter =
  ".lesson-card { padding: 1rem; border: 1px solid #a3af85; border-radius: 12px; }";
const selectStarter = "SELECT title, shelf\nFROM books;";

type Example = Pick<Extract<LessonBlock, { type: "codeExample" }>, "language" | "source">;
type SourceProps = {
  label: string;
  value?: string;
  initialValue?: string;
  change: (value: string) => void;
};

function TextSource({ label, value, initialValue, change }: SourceProps) {
  return (
    <textarea
      className="immersive-source-text"
      aria-label={label}
      value={value}
      defaultValue={initialValue}
      maxLength={draftLimit}
      spellCheck={false}
      onChange={(event) => change(event.target.value)}
    />
  );
}

export default function ProgrammingLab({
  example,
  course,
  lesson,
}: {
  example: Example;
  course: CourseRelease;
  lesson: LessonReference;
}) {
  const scope = useLearningScope();
  const { t } = useTranslation();
  if (scope?.pending) return <p role="status">{t("learning.workspace.loadingEditor")}</p>;
  const active =
    scope && !scope.closing && scope.session?.state === "active"
      ? {
          environment: scope.api.key,
          uid: scope.uid,
          generation: scope.session.generation,
          release: course.releaseId,
          lesson: lesson.id,
        }
      : null;
  return (
    <EditorLab
      key={
        active
          ? `${active.uid}:${active.generation}:${active.release}:${active.lesson}`
          : "temporary"
      }
      example={example}
      scope={active}
    />
  );
}

function useCodeDraft(scope: DraftScope | null, starter: string) {
  const [draft] = useState(() =>
    scope ? openDraft(scope, starter, () => auth.currentUser?.uid === scope.uid) : null,
  );
  const [value, setValue] = useState(draft?.text ?? starter);
  const [status, setStatus] = useState<DraftSaveStatus>(draft?.status ?? "saved");
  const pending = useRef<string | undefined>(draft?.migrates ? draft.text : undefined);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    const flush = () => {
      if (pending.current === undefined || !draft) return;
      setStatus(draft.save(pending.current));
      pending.current = undefined;
    };
    const onHidden = () => {
      if (document.visibilityState === "hidden") flush();
    };
    if (draft?.migrates) flush();
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onHidden);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onHidden);
      clearTimeout(timer.current);
      if (draft && pending.current !== undefined) draft.save(pending.current);
    };
  }, [draft]);
  return {
    value,
    status,
    change(next: string) {
      setValue(next);
      if (!draft) return;
      pending.current = next;
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        if (pending.current === undefined) return;
        setStatus(draft.save(pending.current));
        pending.current = undefined;
      }, 275);
    },
  };
}

function EditorLab({
  example,
  scope,
}: {
  example: Example;
  scope: Omit<DraftScope, "activity"> | null;
}) {
  const { t, interfaceLanguage } = useTranslation();
  const { dark } = useWorkspaceTheme();
  const language = example.language;
  const web = language === "html" || language === "css";
  const sql = language === "sql";
  const runnable = learningRunnerEnabled && language === "python";
  const mainLanguage = web ? "html" : language;
  const mainStarter = web
    ? language === "html" && example.source
      ? example.source
      : htmlStarter
    : sql && !/^\s*SELECT\b/i.test(example.source)
      ? selectStarter
      : example.source;
  const styleStarter = language === "css" ? example.source : cssStarter;
  const mainScope = scope ? { ...scope, activity: "editor-" + mainLanguage } : null;
  const styleScope = scope ? { ...scope, activity: "editor-css" } : null;
  const mainDraft = useCodeDraft(mainScope, mainStarter);
  const cssDraft = useCodeDraft(web ? styleScope : null, web ? styleStarter : "");
  const main = mainDraft.value;
  const css = cssDraft.value;
  const [file, setFile] = useState<"main" | "style">("main");
  const [mobileSize, setMobileSize] = useState(false);
  const [reset, setReset] = useState(false);
  const [notice, setNotice] = useState("");
  const [revision, refresh] = useState(0);
  const [editorRevision, resetEditor] = useState(0);
  const deferredMain = useDeferredValue(main);
  const deferredCss = useDeferredValue(css);
  const preview = useMemo(
    () => (web ? previewDocument(deferredMain, deferredCss, interfaceLanguage) : null),
    [deferredMain, deferredCss, interfaceLanguage, web],
  );
  const editingCss = file === "style";
  const activeDraft = editingCss ? cssDraft : mainDraft;
  const value = editingCss ? css : main;
  const syntax = editingCss ? "css" : mainLanguage;
  const label =
    t("learning.workspace.codeEditor") + " · " + (syntax === "cpp" ? "C++" : syntax.toUpperCase());
  const source = {
    label,
    value,
    change: (next: string) => {
      setNotice("");
      activeDraft.change(next);
    },
  };
  return (
    <section
      className="immersive-lab"
      data-output={web || sql || runnable || undefined}
      aria-label={t("learning.workspace.editor")}
    >
      <div className="immersive-lab-heading">
        <div>
          <h2>{t("learning.workspace.editor")}</h2>
          <p>
            {t(
              web
                ? "learning.workspace.webHelp"
                : sql
                  ? "learning.workspace.sqlHelp"
                  : runnable
                    ? "learning.workspace.runnerHelp"
                    : "learning.workspace.noExecution",
            )}
          </p>
        </div>
        <div className="immersive-actions">
          <Button
            variant="outline"
            type="button"
            onClick={() => {
              void navigator.clipboard.writeText(value).then(
                () => setNotice(t("learning.copiedCode")),
                () => setNotice(t("learning.copyUnavailable")),
              );
            }}
          >
            <Copy size={15} aria-hidden="true" />
            {t("learning.copyCode")}
          </Button>
          <Button variant="ghost" type="button" onClick={() => setReset(true)}>
            <RotateCcw size={15} aria-hidden="true" />
            {t("learning.workspace.resetCode")}
          </Button>
        </div>
      </div>
      {notice && <p role="status">{notice}</p>}
      {activeDraft.status !== "saved" && (
        <p role="status">
          {t(
            activeDraft.status === "conflict"
              ? "learning.feedback.draftConflict"
              : "learning.feedback.draftUnsaved",
          )}
        </p>
      )}
      {web && (
        <div
          className="immersive-file-switch"
          role="group"
          aria-label={t("learning.workspace.files")}
        >
          <Button
            variant={editingCss ? "ghost" : "outline"}
            aria-pressed={!editingCss}
            onClick={() => setFile("main")}
          >
            HTML
          </Button>
          <Button
            variant={editingCss ? "outline" : "ghost"}
            aria-pressed={editingCss}
            onClick={() => setFile("style")}
          >
            CSS
          </Button>
        </div>
      )}
      <Suspense fallback={<TextSource {...source} />}>
        <Monaco
          key={`${syntax}:${editorRevision}`}
          initialValue={value}
          label={label}
          change={source.change}
          language={syntax}
          dark={dark}
        />
      </Suspense>
      {web && (
        <section className="immersive-output" aria-label={t("learning.workspace.preview")}>
          <div className="immersive-lab-heading">
            <h3>{t("learning.workspace.preview")}</h3>
            <div className="immersive-actions">
              <Button
                variant="outline"
                aria-pressed={mobileSize}
                onClick={() => setMobileSize((current) => !current)}
              >
                {t("learning.workspace.narrowPreview")}
              </Button>
              <Button variant="ghost" onClick={() => refresh((value) => value + 1)}>
                {t("learning.workspace.refreshPreview")}
              </Button>
            </div>
          </div>
          {preview === null ? (
            <p role="alert">{t("learning.workspace.unsafePreview")}</p>
          ) : (
            <iframe
              key={revision}
              title={t("learning.workspace.preview")}
              sandbox=""
              referrerPolicy="no-referrer"
              data-narrow={mobileSize || undefined}
              srcDoc={preview}
            />
          )}
        </section>
      )}
      {sql && (
        <Suspense fallback={<p role="status">{t("common.loading")}</p>}>
          <SqlPractice source={main} />
        </Suspense>
      )}
      {runnable && (
        <Suspense fallback={<p role="status">{t("common.loading")}</p>}>
          <CodeRunner language="python" source={main} />
        </Suspense>
      )}
      <Dialog open={reset} onOpenChange={setReset}>
        <DialogContent
          data-peer-theme={dark ? "app-dark" : "app-light"}
          closeLabel={t("common.cancel")}
        >
          <DialogTitle>{t("learning.workspace.resetCode")}</DialogTitle>
          <DialogDescription>{t("learning.workspace.resetCodeConfirm")}</DialogDescription>
          <div className="immersive-actions">
            <Button type="button" variant="outline" onClick={() => setReset(false)}>
              {t("common.cancel")}
            </Button>
            <Button
              type="button"
              onClick={() => {
                source.change(editingCss ? styleStarter : mainStarter);
                resetEditor((current) => current + 1);
                setReset(false);
              }}
            >
              {t("learning.workspace.restoreStarter")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
