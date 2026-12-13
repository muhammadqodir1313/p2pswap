import { useEffect, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Check,
  FastForward,
  LayoutGrid,
  List,
  LockKeyhole,
  Play,
  Sparkles,
} from "lucide-react";
import { local, useLanguage } from "../v2/client";
import { JourneyConnectors } from "./JourneyConnectors";
import { JumpQuiz, type JumpQuestion } from "./JumpQuiz";
import {
  finishedState as finished,
  firstSentence,
  kindIcon,
  pathShift,
  type JourneyEntry,
  type LessonLink,
} from "./journey-entry";
import "./course-ui.css";
import "../v2/python-journey-polish.css";
import "../v2/python-journey-crafted.css";

/**
 * Course-agnostic Crafted Journey pieces shared by Python and SQL. Adapters turn their own
 * course data and progress source into `JourneyEntry` values (`journey-entry.ts`); these
 * components only render them and navigate through the existing lesson route. Nothing here knows
 * a course, a progress store or a reward.
 */

function LessonAnchor({
  link,
  className,
  onClick,
  children,
}: {
  link: LessonLink;
  className: string;
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  children: ReactNode;
}) {
  return (
    <Link
      className={className}
      to="/learn/courses/$courseId/lessons/$lessonId"
      params={{ courseId: link.courseId, lessonId: link.lessonId }}
      {...(link.search ? { search: link.search } : {})}
      onClick={onClick}
    >
      {children}
    </Link>
  );
}

/** One lesson node with a compact preview popover (Escape and outside clicks close it). */
function JourneyNode({
  entry,
  idPrefix,
  outline,
  shift,
  cue,
  onSelect,
}: {
  entry: JourneyEntry;
  idPrefix: string;
  outline: boolean;
  shift?: number | undefined;
  cue?: string | undefined;
  onSelect?: () => void | undefined;
}) {
  const t = local(useLanguage());
  const minutes = (value: number) => " · " + value + " " + t("min", "daqiqa");
  const previewId = idPrefix + entry.id;
  const Icon = kindIcon[entry.kind];
  const { state } = entry;
  return (
    <li
      style={shift !== undefined ? ({ "--shift": shift } as CSSProperties) : undefined}
      data-reached={entry.reached ? "" : undefined}
    >
      <button
        className="lr-node"
        type="button"
        id={"node-" + previewId}
        data-state={state}
        data-kind={entry.kind}
        data-project={entry.project ? "" : undefined}
        aria-label={entry.title + " · " + entry.stateLabel}
        aria-current={state === "current" ? "step" : undefined}
        aria-describedby={state === "locked" ? previewId + "-lock" : undefined}
        popoverTarget={previewId}
        onClick={onSelect}
      >
        <span className="lr-node-face" aria-hidden="true">
          {state === "locked" ? <LockKeyhole /> : <Icon />}
        </span>
        {(finished(state) || state === "recommended") && (
          <span className="lr-node-badge" data-badge={state} aria-hidden="true">
            {finished(state) ? <Check /> : <Sparkles />}
          </span>
        )}
        <span className="lr-node-number" aria-hidden="true">
          {entry.number}
        </span>
      </button>
      {state === "current" && !outline && cue && (
        <span className="lr-node-cue" aria-hidden="true">
          {cue}
        </span>
      )}
      <span className="lr-node-label">
        {entry.title}{" "}
        <small>
          {entry.stateLabel}
          {entry.minutes !== undefined ? minutes(entry.minutes) : ""}
        </small>
      </span>
      <div
        id={previewId}
        popover="auto"
        role="group"
        aria-labelledby={previewId + "-title"}
        className="lr-node-preview"
        data-state={state}
      >
        <span className="lr-preview-kind">
          <Icon aria-hidden="true" />
          {entry.kindLabel}
          {entry.minutes !== undefined && minutes(entry.minutes)}
        </span>
        <h3 id={previewId + "-title"}>{entry.title}</h3>
        {state === "locked" ? (
          <p id={previewId + "-lock"}>{entry.lockReason}</p>
        ) : (
          <>
            {entry.objective && <p className="lr-preview-goal">{firstSentence(entry.objective)}</p>}
            <p className="lr-preview-state" data-state={state}>
              {entry.stateLabel}
            </p>
            <LessonAnchor
              className="lv2-button"
              link={entry.link}
              onClick={(event) =>
                event.currentTarget.closest<HTMLElement>("[popover]")?.hidePopover()
              }
            >
              {entry.actionLabel}
              <ArrowRight aria-hidden="true" />
            </LessonAnchor>
          </>
        )}
      </div>
    </li>
  );
}

/** One module's lesson list with measured connectors (none in the outline view). */
function JourneyLessonPath({
  version,
  outline,
  children,
}: {
  version: string;
  outline: boolean;
  children: ReactNode;
}) {
  const t = local(useLanguage());
  return (
    <div className="lr-path">
      {!outline && <JourneyConnectors version={version} />}
      <ol
        className="lr-map"
        data-outline={outline}
        aria-label={t("Module lessons", "Modul darslari")}
      >
        {children}
      </ol>
    </div>
  );
}

export type JourneyUnit = {
  id: string;
  title: string;
  goal?: string | undefined;
  /** SVG path for the unit illustration, if the course has one. */
  art?: string | undefined;
  motif: number;
  /** e.g. "2/3 verified · 28 min". */
  meta: string;
  /** Completed share, 0–100. */
  share: number;
  done: number;
  total: number;
  entries: JourneyEntry[];
  /** Quiz that opens this locked unit ("Jump here"); absent when the unit is open. */
  jump?: (() => JumpQuestion[]) | undefined;
};

/**
 * The Crafted Journey page body: a course card with progress, Continue and module navigation,
 * then one section per module. Learners switch to an accessible outline with one button.
 */
export function CraftedJourney({
  idPrefix,
  cardId,
  labelledBy,
  kicker,
  title,
  progress,
  share,
  resume,
  units,
  focus,
  note,
  extra,
  cue,
  onJumped,
}: {
  idPrefix: string;
  /** Id of the course card heading. */
  cardId: string;
  /** Id of the page heading that names this Journey. */
  labelledBy: string;
  kicker: string;
  title: string;
  progress: ReactNode;
  share: number;
  resume?: { link: LessonLink; label: string; title: string } | undefined;
  units: JourneyUnit[];
  /** Lesson to bring into view and focus on arrival, e.g. the lesson the learner came from. */
  focus?: string | undefined;
  note: string;
  extra?: ReactNode | undefined;
  cue?: string | undefined;
  /** Called after the learner passes a unit's jump quiz. */
  onJumped?: ((unitId: string) => void) | undefined;
}) {
  const t = local(useLanguage());
  const [outline, setOutline] = useState(false);
  const [active, setActive] = useState(
    () =>
      units.find(({ entries }) => entries.some(({ id }) => id === focus))?.id ??
      units.find(({ entries }) => entries.some(({ state }) => state === "current"))?.id ??
      units[0]?.id,
  );
  useEffect(() => {
    if (!focus) return;
    const node = document.getElementById("node-" + idPrefix + focus);
    node?.focus({ preventScroll: true });
    node?.scrollIntoView({
      block: "center",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
    // Focus once on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [quiz, setQuiz] = useState<{ unit: JourneyUnit; questions: JumpQuestion[] }>();
  // One unit at a time, with the next one peeking in; the outline view lists every unit.
  const activeIndex = Math.max(
    0,
    units.findIndex(({ id }) => id === active),
  );
  const shown = outline ? units : units.slice(activeIndex, activeIndex + 2);
  const go = (id: string) => {
    setActive(id);
    // The unit may mount only after this render, so look for its heading on the next frame.
    requestAnimationFrame(() => {
      const heading = document.getElementById("chapter-" + id);
      const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
      heading?.scrollIntoView({ block: "start", behavior: smooth ? "smooth" : "auto" });
      heading?.focus({ preventScroll: true });
    });
  };

  return (
    <section className="lr-journey" data-polished="" data-crafted="" aria-labelledby={labelledBy}>
      <div className="lr-journey-grid">
        <aside className="lr-course" aria-labelledby={cardId}>
          <p className="lr-kicker">{kicker}</p>
          <h2 id={cardId}>{title}</h2>
          <div className="lr-course-progress">
            <span>{progress}</span>
            <span className="lr-course-bar" aria-hidden="true">
              <span style={{ inlineSize: share + "%" }} />
            </span>
          </div>
          {resume && (
            <LessonAnchor className="lv2-button lr-course-continue" link={resume.link}>
              <Play aria-hidden="true" />
              <span>
                {resume.label}
                <small>{resume.title}</small>
              </span>
            </LessonAnchor>
          )}
          {extra}
          <nav aria-label={t("Units", "Bo‘limlar")}>
            <ol className="lr-course-units">
              {units.map((unit, index) => (
                <li key={unit.id}>
                  <button
                    type="button"
                    aria-current={unit.id === active ? "location" : undefined}
                    onClick={() => go(unit.id)}
                  >
                    <span className="lr-course-unit-index" aria-hidden="true">
                      {unit.total > 0 && unit.done === unit.total ? <Check /> : index + 1}
                    </span>
                    <span>{unit.title}</span>
                    <small>
                      {unit.done}/{unit.total}
                    </small>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
          <button
            className="lr-action"
            type="button"
            aria-pressed={outline}
            onClick={() => setOutline(!outline)}
          >
            {outline ? <LayoutGrid aria-hidden="true" /> : <List aria-hidden="true" />}
            {t("Outline view", "Ro‘yxat ko‘rinishi")}
          </button>
          <p className="lr-course-note">{note}</p>
        </aside>
        <div className="lr-chapters">
          {shown.map((unit, position) => {
            const index = units.indexOf(unit);
            const peek = !outline && position === 1;
            return (
              <section
                key={unit.id}
                data-chapter={unit.id}
                data-motif={unit.motif}
                data-peek={peek ? "" : undefined}
                aria-label={unit.title}
              >
                {unit.jump && onJumped && (
                  <div className="lr-jump-marker">
                    <button
                      type="button"
                      className="lv2-button"
                      onClick={() => {
                        const questions = unit.jump?.() ?? [];
                        if (questions.length) setQuiz({ unit, questions });
                      }}
                    >
                      <FastForward aria-hidden="true" />
                      {t("Jump here?", "Shu yerga o‘tasizmi?")}
                    </button>
                  </div>
                )}
                <div className="lr-unit-body" inert={peek}>
                  <header className="lr-unit">
                    <div>
                      <p className="lr-unit-index">{t("Unit", "Bo‘lim") + " " + (index + 1)}</p>
                      <h2 id={"chapter-" + unit.id} tabIndex={-1}>
                        {unit.title}
                      </h2>
                      {unit.goal && <p className="lr-unit-goal">{unit.goal}</p>}
                      <p className="lr-unit-meta">{unit.meta}</p>
                      <span className="lr-unit-bar" aria-hidden="true">
                        <span style={{ inlineSize: unit.share + "%" }} />
                      </span>
                    </div>
                    {!outline && unit.art && (
                      <svg className="lr-unit-art" aria-hidden="true" viewBox="0 0 128 128">
                        <path d={unit.art} />
                      </svg>
                    )}
                  </header>
                  <JourneyLessonPath
                    version={[outline, unit.id, ...unit.entries.map((entry) => entry.state)].join(
                      "|",
                    )}
                    outline={outline}
                  >
                    {unit.entries.map((entry) => (
                      <JourneyNode
                        key={entry.id}
                        entry={entry}
                        idPrefix={idPrefix}
                        outline={outline}
                        shift={pathShift[(entry.number - 1) % pathShift.length]}
                        cue={cue}
                        onSelect={() => setActive(unit.id)}
                      />
                    ))}
                  </JourneyLessonPath>
                </div>
              </section>
            );
          })}
          {!outline && activeIndex + 2 < units.length && (
            <p className="lr-unit-more">
              {t("More units ahead", "Keyingi bo‘limlar")}: {units.length - activeIndex - 2}
            </p>
          )}
        </div>
      </div>
      {quiz && (
        <JumpQuiz
          title={quiz.unit.title}
          questions={quiz.questions}
          onPass={() => {
            onJumped?.(quiz.unit.id);
            go(quiz.unit.id);
          }}
          onClose={() => setQuiz(undefined)}
        />
      )}
    </section>
  );
}
