import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Gem, Lightbulb, ListChecks, Route as RouteIcon } from "lucide-react";
import { z } from "zod";
import { learningGemsEnabled } from "../preview";
import {
  canStart,
  local,
  pilot,
  requiredLessons,
  type Bilingual,
  type Lesson,
  type Locale,
} from "./client";
import type { Owner, Progress } from "./client";
import { activityHelp } from "./lesson-help";
import "./lesson-mechanics.css";

/** Bite-sized reading: reveals one part at a time, then shows the continue action. */
export function BiteSizedTheory({
  parts,
  locale,
  render,
  children,
}: {
  parts: Bilingual[];
  locale: Locale;
  render?: (part: Bilingual, index: number) => ReactNode;
  children: ReactNode;
}) {
  const t = local(locale);
  const [shown, setShown] = useState(1);
  const latest = useRef<HTMLDivElement>(null);
  const done = shown >= parts.length;
  useEffect(() => {
    if (shown > 1) latest.current?.focus();
  }, [shown]);
  return (
    <div className="lm-bites">
      <ol className="lm-bite-dots" aria-label={t("Reading progress", "O‘qish jarayoni")}>
        {parts.map((_, i) => (
          <li key={i} data-done={i < shown ? "" : undefined}>
            <span className="sr-only">
              {i + 1} / {parts.length}
            </span>
          </li>
        ))}
      </ol>
      {parts.slice(0, shown).map((part, i) => (
        <div
          key={i}
          className="lm-bite"
          ref={i === shown - 1 ? latest : undefined}
          tabIndex={i === shown - 1 ? -1 : undefined}
        >
          {render ? render(part, i) : <p>{part[locale]}</p>}
        </div>
      ))}
      {done ? (
        children
      ) : (
        <button type="button" className="lv2-button" onClick={() => setShown(shown + 1)}>
          {t("Continue", "Davom etish")} · {shown}/{parts.length}{" "}
          <ArrowRight size={17} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

const spent = z.object({ spent: z.number(), gems: z.number(), replayed: z.boolean() });
type Tier = "hint" | "method";
type Unlocked = Partial<Record<Tier, true>> & { pending?: Partial<Record<Tier, string>> };

function helpStore(owner: Owner, revision: string) {
  const key = ["peerswap", "lv2-help", owner.scope.uid, owner.generation, revision].join(":");
  const read = (): Unlocked => {
    try {
      return (JSON.parse(localStorage.getItem(key) ?? "{}") as Unlocked) ?? {};
    } catch {
      return {};
    }
  };
  const write = (value: Unlocked) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage can be unavailable; the unlock then lasts for this view only.
    }
  };
  return { read, write };
}

/**
 * Hint ladder shown after a failed verified attempt. Tier 1 (common mistakes) is always free.
 * Tier 2 (`hint`) and tier 3 (`method`, knowledge checks only) cost gems under
 * VITE_LEARNING_GEMS through spendLearningGems and are free otherwise. Paid help stays unlocked
 * for this learner, and a reused request id keeps a repeated request from charging twice.
 */
export function HintLadder({
  owner,
  activityId,
  revision,
  knowledge,
  failures,
  commonMistakes,
  locale,
  onHint,
}: {
  owner: Owner;
  activityId: string;
  revision: string;
  knowledge: boolean;
  failures: number;
  commonMistakes: Bilingual;
  locale: Locale;
  onHint: () => void;
}) {
  const t = local(locale);
  const help = activityHelp[activityId];
  const store = helpStore(owner, revision);
  const [unlocked, setUnlocked] = useState<Unlocked>(store.read);
  const client = useQueryClient();
  const spend = useMutation({
    mutationFn: async (tier: Tier) => {
      if (!learningGemsEnabled) return tier;
      const pending = unlocked.pending?.[tier] ?? crypto.randomUUID();
      const saved = { ...unlocked, pending: { ...unlocked.pending, [tier]: pending } };
      store.write(saved);
      await owner.scope.run(
        () =>
          owner.scope.api.call(
            "spendLearningGems",
            { kind: tier === "hint" ? "hint" : "retry", requestId: pending },
            spent,
          ),
        owner.generation,
      );
      return tier;
    },
    onSuccess: (tier) => {
      const next = { ...store.read(), [tier]: true as const };
      if (next.pending) delete next.pending[tier];
      store.write(next);
      setUnlocked(next);
      onHint();
      if (learningGemsEnabled)
        void client.invalidateQueries({ queryKey: [...owner.scope.key, owner.generation, "gems"] });
    },
  });
  if (failures < 1 || !help) return null;
  const reason = (spend.error as { details?: { reason?: string } } | null)?.details?.reason;
  const price = (gems: number) =>
    learningGemsEnabled ? (
      <>
        {" "}
        · <Gem size={14} aria-hidden="true" /> {gems} {t("gems", "gem")}
      </>
    ) : (
      " · " + t("free", "bepul")
    );
  const showMethod = knowledge && help.method.length > 0 && failures >= 2;
  return (
    <section className="lm-ladder" aria-label={t("Help", "Yordam")}>
      <h3>
        <Lightbulb size={18} aria-hidden="true" />{" "}
        {t("Stuck? Help in steps", "Qiynaldingizmi? Bosqichma-bosqich yordam")}
      </h3>
      <div className="lm-rung" data-open="">
        <strong>{t("1. Common mistakes · free", "1. Ko‘p uchraydigan xatolar · bepul")}</strong>
        <p>{commonMistakes[locale]}</p>
      </div>
      <div className="lm-rung" data-open={unlocked.hint ? "" : undefined}>
        <strong>{t("2. Targeted hint", "2. Aniq ko‘rsatma")}</strong>
        {unlocked.hint ? (
          <p>{help.hint[locale]}</p>
        ) : (
          <button
            type="button"
            className="lv2-text-button"
            disabled={spend.isPending}
            onClick={() => spend.mutate("hint")}
          >
            {t("Show hint", "Ko‘rsatmani ochish")}
            {price(5)}
          </button>
        )}
      </div>
      {showMethod && (
        <div className="lm-rung" data-open={unlocked.method ? "" : undefined}>
          <strong>{t("3. Solving method", "3. Yechish yo‘li")}</strong>
          {unlocked.method ? (
            <ol>
              {help.method.map((step) => (
                <li key={step.en}>{step[locale]}</li>
              ))}
            </ol>
          ) : (
            <button
              type="button"
              className="lv2-text-button"
              disabled={spend.isPending}
              onClick={() => spend.mutate("method")}
            >
              {t("Show the steps, then retry", "Qadamlarni ko‘rib, qayta urinish")}
              {price(10)}
            </button>
          )}
        </div>
      )}
      {spend.isError && (
        <p className="lv2-feedback" data-kind="notice" role="status">
          {reason === "insufficient_gems"
            ? t("Not enough gems. Tier 1 stays free.", "Gem yetarli emas. 1-bosqich bepul qoladi.")
            : t(
                "Help could not be opened. Try again.",
                "Yordamni ochib bo‘lmadi. Qayta urinib ko‘ring.",
              )}
        </p>
      )}
      <p className="lm-note">
        {t(
          "Hints never show the answer. Retrying is always free.",
          "Ko‘rsatmalar javobni aytmaydi. Qayta urinish har doim bepul.",
        )}
      </p>
    </section>
  );
}

export type NextSearch = { release: string; edition?: "web-layout-study-r2" };

export type SessionStats = { attempts: number; failures: number; hints: number };

/** End-of-lesson recap with the learner's own numbers and a next-lesson handoff. */
export function LessonRecap({
  lesson,
  progress,
  stats,
  passedCount,
  totalChecks,
  locale,
  search,
}: {
  lesson: Lesson;
  progress: Progress;
  stats: SessionStats;
  passedCount: number;
  totalChecks: number;
  locale: Locale;
  search: NextSearch;
}) {
  const t = local(locale);
  return (
    <section className="lm-recap" aria-labelledby="lm-recap-title">
      <h3 id="lm-recap-title">
        <ListChecks size={18} aria-hidden="true" /> {t("Lesson recap", "Dars yakuni")}
      </h3>
      <dl className="lm-recap-facts">
        <div>
          <dt>{t("Verified checks", "Tasdiqlangan tekshiruvlar")}</dt>
          <dd>
            {passedCount}/{totalChecks}
          </dd>
        </div>
        <div>
          <dt>{t("Attempts this visit", "Bu safargi urinishlar")}</dt>
          <dd>{stats.attempts}</dd>
        </div>
        <div>
          <dt>{t("Hints opened", "Ochilgan ko‘rsatmalar")}</dt>
          <dd>{stats.hints}</dd>
        </div>
      </dl>
      <p>
        <strong>{t("Key takeaway", "Asosiy xulosa")}:</strong> {lesson.summary[locale]}
      </p>
      <NextLesson lesson={lesson} progress={progress} locale={locale} search={search} />
    </section>
  );
}

/** "Next lesson" handoff: opens the next pilot lesson when it is unlocked, else explains why. */
export function NextLesson({
  lesson,
  progress,
  locale,
  search,
}: {
  lesson: Lesson;
  progress: Progress;
  locale: Locale;
  search: NextSearch;
}) {
  const t = local(locale);
  const index = pilot.lessons.findIndex(({ id }) => id === lesson.id);
  const next = pilot.lessons[index + 1];
  const journey = { to: "/learn/paths/$pathId", params: { pathId: pilot.track.id } } as const;
  if (!next)
    return (
      <div className="lm-next">
        <p>{t("This is the last lesson in the pilot.", "Bu sinov kursidagi oxirgi dars.")}</p>
        <Link className="lv2-button" {...journey}>
          {t("Return to journey", "O‘quv yo‘liga qaytish")}{" "}
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>
    );
  const open = canStart(next, progress);
  return (
    <div className="lm-next">
      <p>
        <RouteIcon size={16} aria-hidden="true" /> {t("Next", "Keyingi dars")}:{" "}
        <strong>{next.title[locale]}</strong> · {next.minutes} {t("min", "daq")}
      </p>
      {open ? (
        <Link
          className="lv2-button"
          to="/learn/courses/$courseId/lessons/$lessonId"
          params={{ courseId: pilot.course.id, lessonId: next.id }}
          search={search}
        >
          {t("Start next lesson", "Keyingi darsni boshlash")}{" "}
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
      ) : (
        <p className="lm-note">
          {t("Opens after you master", "Ochilishi uchun avval o‘zlashtiring")}:{" "}
          {requiredLessons(next)
            .map(({ title }) => title[locale])
            .join(", ")}
        </p>
      )}
    </div>
  );
}
