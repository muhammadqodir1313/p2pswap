import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, Check, CircleAlert, GripVertical, RotateCcw } from "lucide-react";
import type { OrderingTask } from "../content/course/types";
import type { Words } from "../content/expanded/types";
import { playFeedback } from "../activities/feedback-audio";
import { local, useLanguage } from "../v2/client";
import { useActivityState } from "./use-activity-state";
import { isSolved, move, placedCount, scramble } from "./ordering";

/**
 * Arrange shuffled statements into a working program. Works with pointer drag (mouse, pen and
 * touch on the grip), and with move-up / move-down buttons for keyboard and switch users.
 * Formative only: nothing is rewarded. An unfinished order is kept in the lesson's
 * `ActivityMemory`, so it survives tab switches and layout changes; Reset restores the start.
 */
export function OrderingActivity({
  id,
  task,
  onResult,
}: {
  id: string;
  task: OrderingTask;
  onResult?: (solved: boolean) => void;
}) {
  const locale = useLanguage();
  const t = local(locale);
  const word = (pair: Words) => pair[locale === "uz" ? 0 : 1];
  const start = () => scramble(task.lines, id);
  // The verdict is stored with the order it judged, so feedback always matches the current lines.
  const [state, setState, forget] = useActivityState<{ order: number[]; verdict?: boolean }>(
    "ordering",
    () => ({ order: start() }),
  );
  const { order, verdict } = state;
  const [announce, setAnnounce] = useState("");
  const list = useRef<HTMLOListElement>(null);
  const drag = useRef<{ from: number; pointer: number } | null>(null);
  const solved = verdict === true;

  const reorder = (from: number, to: number) => {
    const next = move(order, from, to);
    setState({ order: next });
    const line = task.lines[next[to]!]!.trim();
    setAnnounce(t(`${line} moved to line ${to + 1}.`, `${line} ${to + 1}-qatorga ko‘chirildi.`));
  };

  const check = () => {
    const ok = isSolved(task.lines, order);
    setState({ order, verdict: ok });
    playFeedback(ok ? "correct" : "incorrect", Symbol());
    onResult?.(ok);
  };

  return (
    <section className="cu-activity cu-ordering" aria-labelledby={id + "-title"}>
      <p className="cu-chip" data-kind="order">
        {t("Arrange the code", "Kodni tartiblash")}
      </p>
      <h3 id={id + "-title"}>{word(task.prompt)}</h3>
      <p className="cu-muted" id={id + "-help"}>
        {t(
          "Drag a line by its grip, or use the arrow buttons. Indentation is part of the line.",
          "Satrni tutqichidan suring yoki strelka tugmalaridan foydalaning. Chekinish satrning bir qismi.",
        )}
      </p>
      <ol
        ref={list}
        className="cu-ordering-list"
        aria-describedby={id + "-help"}
        data-verdict={verdict === undefined ? undefined : verdict ? "correct" : "retry"}
      >
        {order.map((lineIndex, at) => {
          const line = task.lines[lineIndex]!;
          const placed = verdict === false && line === task.lines[at];
          return (
            <li
              key={lineIndex}
              data-placed={placed || undefined}
              data-dragging={drag.current?.from === at || undefined}
            >
              <span
                className="cu-grip"
                aria-hidden="true"
                onPointerDown={(event) => {
                  drag.current = { from: at, pointer: event.pointerId };
                  event.currentTarget.setPointerCapture(event.pointerId);
                }}
                onPointerMove={(event) => {
                  const state = drag.current;
                  const items = list.current?.children;
                  if (!state || state.pointer !== event.pointerId || !items) return;
                  for (let target = 0; target < items.length; target += 1) {
                    const rect = items[target]!.getBoundingClientRect();
                    if (
                      target !== state.from &&
                      event.clientY > rect.top &&
                      event.clientY < rect.bottom
                    ) {
                      reorder(state.from, target);
                      drag.current = { ...state, from: target };
                      break;
                    }
                  }
                }}
                onPointerUp={() => {
                  drag.current = null;
                }}
                onPointerCancel={() => {
                  drag.current = null;
                }}
              >
                <GripVertical />
              </span>
              <code className="cu-code-line">{line}</code>
              <span className="cu-order-buttons">
                <button
                  type="button"
                  className="cu-icon-button"
                  disabled={at === 0}
                  aria-label={t(`Move up: ${line.trim()}`, `Yuqoriga: ${line.trim()}`)}
                  onClick={() => reorder(at, at - 1)}
                >
                  <ArrowUp aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="cu-icon-button"
                  disabled={at === order.length - 1}
                  aria-label={t(`Move down: ${line.trim()}`, `Pastga: ${line.trim()}`)}
                  onClick={() => reorder(at, at + 1)}
                >
                  <ArrowDown aria-hidden="true" />
                </button>
              </span>
            </li>
          );
        })}
      </ol>
      <p className="cu-sr-only" aria-live="polite">
        {announce}
      </p>
      <div className="cu-actions">
        {!solved && (
          <button type="button" className="lv2-button" onClick={check}>
            {t("Check order", "Tartibni tekshirish")}
          </button>
        )}
        <button
          type="button"
          className="lr-action"
          onClick={() => {
            forget();
            setAnnounce(t("Lines shuffled again.", "Satrlar qayta aralashtirildi."));
          }}
        >
          <RotateCcw aria-hidden="true" />
          {solved ? t("Try again", "Qaytadan") : t("Reset", "Qayta boshlash")}
        </button>
      </div>
      <div
        className="cu-feedback"
        role="status"
        data-verdict={verdict === undefined ? undefined : verdict ? "correct" : "retry"}
      >
        {verdict === true && (
          <>
            <p>
              <Check aria-hidden="true" />
              <strong>{t("Correct order · Formative", "To‘g‘ri tartib · Mashq")}</strong>
            </p>
            <p>{word(task.explanation)}</p>
            <figure className="cu-output">
              <figcaption>{t("This program prints", "Bu dastur chiqaradi")}</figcaption>
              <pre>
                <code>{task.output}</code>
              </pre>
            </figure>
          </>
        )}
        {verdict === false && (
          <p>
            <CircleAlert aria-hidden="true" />
            <strong>{t("Not yet", "Hali emas")}</strong>{" "}
            {t(
              `${placedCount(task.lines, order)} of ${task.lines.length} lines are in place (marked). Trace the program from the top.`,
              `${task.lines.length} ta satrdan ${placedCount(task.lines, order)} tasi joyida (belgilangan). Dasturni yuqoridan kuzating.`,
            )}
          </p>
        )}
      </div>
    </section>
  );
}
