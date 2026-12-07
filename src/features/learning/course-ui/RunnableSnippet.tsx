import { useEffect, useRef, useState } from "react";
import {
  Bug,
  Check,
  CircleAlert,
  FlaskConical,
  Lightbulb,
  Play,
  RotateCcw,
  Square,
} from "lucide-react";
import type { DebugTask } from "../content/course/types";
import type { Words } from "../content/expanded/types";
import { playFeedback } from "../activities/feedback-audio";
import { runnerCopy } from "../runner/copy";
import { runnerLimits } from "../runner/limits";
import { normalizeOutput } from "../runner/public-tests";
import { useCodeRunner } from "../runner/useCodeRunner";
import { local, useLanguage } from "../v2/client";
import { useActivityState } from "./use-activity-state";
import { bugNames } from "./debug-names";

type Props =
  | { mode: "example"; id: string; source: string; expected: string | undefined }
  | { mode: "debug"; id: string; task: DebugTask; onResult?: (fixed: boolean) => void };

/**
 * A small editable program that runs in the lesson's shared sandbox. "example" lets learners
 * change the worked example and compare outputs; "debug" asks them to find and fix one bug.
 * It keeps its own text: it never reads or writes the learner's challenge draft. Edited text,
 * the hint and the last verdict are kept in the lesson's `ActivityMemory`, so they survive tab
 * switches and layout changes. A verdict belongs to the exact source it judged: editing the code
 * hides stale output and lets the learner check the new answer.
 */
type Memory = { code: string; hint: boolean; checked?: { source: string; fixed: boolean } };

export function RunnableSnippet(props: Props) {
  const locale = useLanguage();
  const t = local(locale);
  const word = (pair: Words) => pair[locale === "uz" ? 0 : 1];
  const original = props.mode === "example" ? props.source : props.task.source;
  const expected = props.mode === "example" ? props.expected : props.task.output;
  const [memory, remember, forget] = useActivityState<Memory>(props.mode, () => ({
    code: original,
    hint: false,
  }));
  const { code, hint } = memory;
  const setCode = (next: string) => remember((old) => ({ ...old, code: next }));
  const fixed = props.mode === "debug" && memory.checked?.source === code && memory.checked.fixed;
  // Source of the program whose result is on screen; output from older text is stale.
  const ran = useRef<string>(undefined);
  const [ranSource, setRanSource] = useState<string>();
  const runner = useCodeRunner("python");
  const { phase, blocked, chunks, result } = runner;
  const busy = phase !== "idle";
  const stdout = chunks
    .filter((chunk) => chunk.stream === "stdout")
    .map((chunk) => chunk.text)
    .join("");
  const actual = normalizeOutput(stdout);
  const matches =
    result?.status === "ok" && expected !== undefined && actual === normalizeOutput(expected);
  const fresh = result !== undefined && ranSource === code;
  const stored = props.mode === "debug" && !result && memory.checked?.source === code;
  const id = props.id;

  const run = async () => {
    ran.current = code;
    setRanSource(code);
    await runner.run(code);
  };

  // Report the genuine outcome of each finished debug run once.
  const onResult = props.mode === "debug" ? props.onResult : undefined;
  const debugging = props.mode === "debug";
  useEffect(() => {
    if (!debugging || !result || ran.current === undefined) return;
    const source = ran.current;
    remember((old) => ({ ...old, checked: { source, fixed: matches } }));
    playFeedback(matches ? "correct" : "incorrect", Symbol());
    onResult?.(matches);
    // Only a new result triggers feedback.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  return (
    <section
      className="cu-activity cu-snippet"
      data-mode={props.mode}
      aria-labelledby={id + "-title"}
    >
      <p className="cu-chip" data-kind={props.mode === "debug" ? "debug" : "explore"}>
        {props.mode === "debug" ? (
          <>
            <Bug aria-hidden="true" /> {t("Debug", "Xatoni tuzatish")} ·{" "}
            {word(bugNames[props.task.bug])}
          </>
        ) : (
          <>
            <FlaskConical aria-hidden="true" /> {t("Explore", "Tadqiq qilish")}
          </>
        )}
      </p>
      <h3 id={id + "-title"}>
        {props.mode === "debug"
          ? word(props.task.prompt)
          : t(
              "Change the example and run real Python",
              "Misolni o‘zgartiring va haqiqiy Pythonda ishga tushiring",
            )}
      </h3>
      <label className="cu-sr-only" htmlFor={id + "-code"}>
        {props.mode === "debug"
          ? t("Code to fix", "Tuzatiladigan kod")
          : t("Example code", "Misol kodi")}
      </label>
      <textarea
        id={id + "-code"}
        className="cu-snippet-editor"
        value={code}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        maxLength={runnerLimits.sourceChars}
        rows={Math.min(12, Math.max(3, code.split("\n").length + 1))}
        onKeyDown={(event) => {
          // Tab inserts four spaces so indentation can be typed; Escape leaves the field.
          if (event.key !== "Tab" || event.shiftKey) return;
          event.preventDefault();
          const field = event.currentTarget;
          const { selectionStart, selectionEnd } = field;
          const next = code.slice(0, selectionStart) + "    " + code.slice(selectionEnd);
          setCode(next);
          requestAnimationFrame(() =>
            field.setSelectionRange(selectionStart + 4, selectionStart + 4),
          );
        }}
        onChange={({ target }) => setCode(target.value)}
      />
      <div className="cu-actions">
        <button type="button" className="lr-action lr-run" disabled={busy || blocked} onClick={run}>
          <Play aria-hidden="true" />
          {busy ? runnerCopy.running : runnerCopy.run}
        </button>
        {busy && (
          <button type="button" className="lr-action" onClick={runner.cancel}>
            <Square aria-hidden="true" />
            {runnerCopy.stop}
          </button>
        )}
        <button
          type="button"
          className="lr-action"
          disabled={code === original}
          onClick={() => {
            forget();
            ran.current = undefined;
            setRanSource(undefined);
            runner.clear();
          }}
        >
          <RotateCcw aria-hidden="true" />
          {props.mode === "debug"
            ? t("Restore the broken code", "Xatoli kodni qaytarish")
            : t("Restore the example", "Asl misolni tiklash")}
        </button>
        {props.mode === "debug" && !fixed && (
          <button
            type="button"
            className="lr-action"
            disabled={hint}
            onClick={() => remember((old) => ({ ...old, hint: true }))}
          >
            <Lightbulb aria-hidden="true" />
            {t("Hint", "Ko‘rsatma")}
          </button>
        )}
      </div>
      {props.mode === "debug" && hint && !fixed && (
        <p className="cu-hint">{word(props.task.hint)}</p>
      )}
      <p className="cu-muted" role="status">
        {blocked
          ? t(
              "Another program is running. Wait or stop it.",
              "Boshqa dastur bajarilmoqda. Kuting yoki to‘xtating.",
            )
          : phase === "loading"
            ? runnerCopy.loading.python
            : busy
              ? runnerCopy.running
              : result && !fresh
                ? t(
                    "The code changed since the last run. Run it again to check it.",
                    "Oxirgi ishga tushirishdan keyin kod o‘zgardi. Tekshirish uchun qayta ishga tushiring.",
                  )
                : result
                  ? runnerCopy.status[result.status === "ok" ? "ok" : result.status]
                  : stored
                    ? t("Checked earlier in this lesson.", "Bu darsda avval tekshirilgan.")
                    : t("Not run yet.", "Hali ishga tushirilmagan.")}
      </p>
      {(fresh || expected !== undefined) && (
        <div className="cu-compare">
          {expected !== undefined && (
            <figure className="cu-output">
              <figcaption>
                {props.mode === "debug"
                  ? t("Expected output", "Kutilgan chiqish")
                  : t("Original example output", "Asl misol chiqishi")}
              </figcaption>
              <pre tabIndex={0}>
                <code>{expected}</code>
              </pre>
            </figure>
          )}
          {fresh && result && (
            <figure className="cu-output" data-match={matches ? "true" : "false"}>
              <figcaption>{t("Your output", "Sizning chiqishingiz")}</figcaption>
              <pre tabIndex={0}>
                <code>
                  {stdout || (result.status === "ok" ? runnerCopy.silent : "")}
                  {result.error && <span data-stream="stderr">{result.error}</span>}
                </code>
              </pre>
            </figure>
          )}
        </div>
      )}
      {stored && (
        <div className="cu-feedback" role="status" data-verdict={fixed ? "correct" : "retry"}>
          {fixed ? (
            <>
              <p>
                <Check aria-hidden="true" />
                <strong>{t("Fixed · Formative · 0 XP", "Tuzatildi · Mashq · 0 XP")}</strong>
              </p>
              <p>{props.mode === "debug" && word(props.task.explanation)}</p>
            </>
          ) : (
            <p>
              <CircleAlert aria-hidden="true" />
              <strong>{t("Not fixed yet", "Hali tuzatilmadi")}</strong>{" "}
              {t(
                "Run the code to see its output.",
                "Natijani ko‘rish uchun kodni ishga tushiring.",
              )}
            </p>
          )}
        </div>
      )}
      {fresh && result && (
        <div
          className="cu-feedback"
          role="status"
          data-verdict={matches ? "correct" : props.mode === "debug" ? "retry" : "info"}
        >
          {props.mode === "example" ? (
            <p>
              {matches
                ? t("Same output as the original example.", "Natija asl misol bilan bir xil.")
                : t(
                    "Different output: compare it with the original to see what your change did.",
                    "Natija farq qiladi: o‘zgarishingiz nimaga ta’sir qilganini asl misol bilan solishtiring.",
                  )}
            </p>
          ) : matches ? (
            <>
              <p>
                <Check aria-hidden="true" />
                <strong>{t("Fixed · Formative · 0 XP", "Tuzatildi · Mashq · 0 XP")}</strong>
              </p>
              <p>{word(props.task.explanation)}</p>
            </>
          ) : (
            <p>
              <CircleAlert aria-hidden="true" />
              <strong>{t("Not fixed yet", "Hali tuzatilmadi")}</strong>{" "}
              {result.error
                ? t(
                    "Read the last line of the error: it names the problem.",
                    "Xatoning oxirgi satrini o‘qing: unda muammo nomi bor.",
                  )
                : t(
                    "The program runs, but its output differs from the expected output.",
                    "Dastur ishlaydi, lekin chiqishi kutilganidan farq qiladi.",
                  )}
            </p>
          )}
        </div>
      )}
      {props.mode === "debug" && (hint || fixed) && (
        <details className="cu-reveal">
          <summary>
            {t("Compare with a corrected version", "Tuzatilgan variant bilan solishtirish")}
          </summary>
          <pre tabIndex={0}>
            <code>{props.task.fixed}</code>
          </pre>
        </details>
      )}
    </section>
  );
}
