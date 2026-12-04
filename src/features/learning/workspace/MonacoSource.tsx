import { useEffect, useRef, useState } from "react";
import { editor } from "monaco-editor/editor/editor.api.js";
import "monaco-editor/editor/contrib/find/browser/findController.js";
import "monaco-editor/editor/contrib/bracketMatching/browser/bracketMatching.js";
import "monaco-editor/editor/contrib/clipboard/browser/clipboard.js";
import "monaco-editor/editor/contrib/format/browser/formatActions.js";
import "monaco-editor/languages/definitions/cpp/register.js";
import "monaco-editor/languages/definitions/python/register.js";
import "monaco-editor/languages/definitions/html/register.js";
import "monaco-editor/languages/definitions/css/register.js";
import "monaco-editor/languages/definitions/sql/register.js";
import { draftLimit } from "./drafts";

type Props = {
  label: string;
  language: string;
  dark: boolean;
  initialValue: string;
  change: (value: string) => void;
};

const workerEnvironment = {
  getWorker(_module: string, label: string) {
    if (label === "html")
      return new Worker(new URL("./monaco-html.worker.ts", import.meta.url), { type: "module" });
    if (label === "css")
      return new Worker(new URL("./monaco-css.worker.ts", import.meta.url), { type: "module" });
    return new Worker(new URL("./monaco.worker.ts", import.meta.url), { type: "module" });
  },
};

function languageService(language: string) {
  if (language === "html") return import("./monaco-html");
  if (language === "css") return import("./monaco-css");
  return null;
}

export default function MonacoSource({ label, initialValue, change, language, dark }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const instance = useRef<ReturnType<typeof editor.create> | undefined>(undefined);
  const starter = useRef(initialValue);
  const live = useRef({ change, label });
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    live.current = { change, label };
  }, [change, label]);
  useEffect(() => {
    if (!host.current) return;
    globalThis.MonacoEnvironment = workerEnvironment;
    const service = languageService(language);
    const model = editor.createModel(starter.current, service ? "plaintext" : language);
    void service?.then(
      () => {
        if (!model.isDisposed()) editor.setModelLanguage(model, language);
      },
      () => {
        if (!model.isDisposed()) editor.setModelLanguage(model, language);
      },
    );
    try {
      const view = editor.create(host.current, {
        model,
        ariaLabel: live.current.label,
        automaticLayout: true,
        lineNumbers: "on",
        fontSize: 14,
        tabSize: 2,
        wordWrap: "on",
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        folding: false,
        quickSuggestions: false,
        suggestOnTriggerCharacters: false,
        bracketPairColorization: { enabled: true },
        // Keep editing and undo on Monaco's established textarea input path.
        editContext: false,
        accessibilitySupport: "auto",
      });
      instance.current = view;
      const edits = model.onDidChangeContent(() => {
        const code = model.getValue();
        if (code.length > draftLimit) {
          model.setValue(code.slice(0, draftLimit));
          return;
        }
        live.current.change(code);
      });
      setReady(true);
      return () => {
        edits.dispose();
        view.dispose();
        model.dispose();
        instance.current = undefined;
      };
    } catch {
      model.dispose();
      setFailed(true);
      return undefined;
    }
  }, [language]);
  useEffect(() => {
    instance.current?.updateOptions({ ariaLabel: label });
  }, [label]);
  useEffect(() => {
    editor.setTheme(dark ? "vs-dark" : "vs");
  }, [dark]);
  return failed ? (
    <textarea
      className="immersive-source-text"
      aria-label={label}
      defaultValue={initialValue}
      maxLength={draftLimit}
      onChange={(event) => change(event.target.value)}
      spellCheck={false}
    />
  ) : (
    <div className="immersive-monaco" ref={host} data-editor-ready={ready || undefined} />
  );
}
