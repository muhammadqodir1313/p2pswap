import { Bug } from "lucide-react";
import type { DebugTask } from "../content/course/types";
import type { Words } from "../content/expanded/types";
import { local, useLanguage } from "../v2/client";
import { bugNames } from "./debug-names";

/** Debugging without the runner: read, then compare with the corrected version. No execution. */
export function DebugPreview({ id, task }: { id: string; task: DebugTask }) {
  const locale = useLanguage();
  const t = local(locale);
  const word = (pair: Words) => pair[locale === "uz" ? 0 : 1];
  return (
    <section className="cu-activity cu-snippet" data-mode="debug" aria-labelledby={id + "-title"}>
      <p className="cu-chip" data-kind="debug">
        <Bug aria-hidden="true" /> {t("Debug", "Xatoni tuzatish")} · {word(bugNames[task.bug])}
      </p>
      <h3 id={id + "-title"}>{word(task.prompt)}</h3>
      <pre className="lv2-python-snippet" tabIndex={0}>
        <code>{task.source}</code>
      </pre>
      <p className="cu-hint">{word(task.hint)}</p>
      <details className="cu-reveal">
        <summary>
          {t("Compare with a corrected version", "Tuzatilgan variant bilan solishtirish")}
        </summary>
        <pre tabIndex={0}>
          <code>{task.fixed}</code>
        </pre>
        <p>{word(task.explanation)}</p>
      </details>
      <p className="cu-muted">
        {t(
          "Code is not executed here. Expected output:",
          "Bu yerda kod bajarilmaydi. Kutilgan chiqish:",
        )}{" "}
        <code>{task.output}</code>
      </p>
    </section>
  );
}
