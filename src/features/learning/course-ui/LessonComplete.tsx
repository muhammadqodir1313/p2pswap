import type { ReactNode } from "react";
import { Check, MonitorSmartphone, RotateCcw, ShieldCheck } from "lucide-react";
import type { Words } from "../content/expanded/types";
import { local, useLanguage } from "../v2/client";

export type CompletionStats = {
  /** Activities finished in this lesson, with whether each is done. */
  activities: { label: Words; done: boolean }[];
  /** Latest public test batch of this visit, if any. */
  tests?: { passed: number; total: number } | undefined;
  /** Knowledge-check answers that needed review and were answered again. */
  reviewed: number;
  concepts: Words;
};

/**
 * Formative lesson completion. Every number shown comes from what the learner did in this lesson;
 * nothing is graded, rewarded or sent. It states which progress is device-local, which is a
 * public test result and that no server-verified progress is recorded for this course.
 */
export function LessonComplete({
  stats,
  nextAction,
  journeyAction,
  onReview,
}: {
  stats: CompletionStats;
  /** "Continue learning" link to the recommended next lesson (router-specific, from the caller). */
  nextAction?: ReactNode;
  journeyAction: ReactNode;
  onReview: () => void;
}) {
  const locale = useLanguage();
  const t = local(locale);
  const word = (pair: Words) => pair[locale === "uz" ? 0 : 1];
  const done = stats.activities.filter(({ done }) => done).length;
  return (
    <section className="cu-complete" aria-labelledby="cu-complete-title">
      <div className="cu-complete-badge" aria-hidden="true">
        <Check />
      </div>
      <h3 id="cu-complete-title" tabIndex={-1}>
        {t("Lesson practice complete", "Dars mashqi yakunlandi")}
      </h3>
      <p className="cu-muted">{word(stats.concepts)}</p>
      <dl className="cu-complete-stats">
        <div>
          <dt>{t("Activities", "Mashg‘ulotlar")}</dt>
          <dd>
            {done}/{stats.activities.length}
          </dd>
        </div>
        <div>
          <dt>{t("Public tests", "Ochiq testlar")}</dt>
          <dd>
            {stats.tests
              ? `${stats.tests.passed}/${stats.tests.total}`
              : t("not run", "ishga tushirilmagan")}
          </dd>
        </div>
        <div>
          <dt>{t("Mistakes reviewed", "Takrorlangan xatolar")}</dt>
          <dd>{stats.reviewed}</dd>
        </div>
      </dl>
      <ul className="cu-complete-list">
        {stats.activities.map((item) => (
          <li key={item.label[1]} data-done={item.done || undefined}>
            {item.done ? <Check aria-hidden="true" /> : <span aria-hidden="true">–</span>}
            {word(item.label)}
            <span className="cu-sr-only">
              {item.done ? t("done", "bajarildi") : t("not done", "bajarilmagan")}
            </span>
          </li>
        ))}
      </ul>
      <ul className="cu-complete-sources">
        <li>
          <MonitorSmartphone aria-hidden="true" />
          {t(
            "Practice mark: saved on this device only.",
            "Mashq belgisi: faqat shu qurilmada saqlanadi.",
          )}
        </li>
        <li>
          <Check aria-hidden="true" />
          {t(
            "Public tests: run in your browser for practice; not graded or stored.",
            "Ochiq testlar: brauzeringizda mashq uchun bajariladi; baholanmaydi va saqlanmaydi.",
          )}
        </li>
        <li>
          <ShieldCheck aria-hidden="true" />
          {t(
            "Server-verified progress: none for Python yet. 0 XP, 0 gems, no mastery.",
            "Server tasdiqlagan natija: Python uchun hozircha yo‘q. 0 XP, 0 gem, mahorat berilmaydi.",
          )}
        </li>
      </ul>
      <div className="cu-actions">
        {nextAction}
        <button type="button" className="lr-action" onClick={onReview}>
          <RotateCcw aria-hidden="true" />
          {t("Review mistakes", "Xatolarni takrorlash")}
        </button>
        {journeyAction}
      </div>
    </section>
  );
}
