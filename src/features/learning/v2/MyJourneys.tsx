import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, BarChart3, GraduationCap, Zap } from "lucide-react";
import type { CourseRelease } from "../content/schema";
import { courseLessons as pythonLessons } from "../content/python-course/course";
import { useJourneyProgress } from "../persistence/journey-progress";
import { useLearningScope } from "../persistence/scope";
import { openDraft } from "../workspace/drafts";
import { local, useLanguage } from "./client";
import { readPythonPractice } from "./python-marks";
import { pythonStudyCourse, pythonStudyRelease } from "./python-study-id";

type Track = { pathId: string; kicker: string; course: CourseRelease };

const pythonIds = new Set(pythonLessons.map(({ id }) => id));

/** Python practice is a local formative draft (same key PythonStudy writes); read-only here. */
function usePythonPracticed() {
  const scope = useLearningScope();
  const generation = scope?.session?.state === "active" ? scope.session.generation : null;
  // Re-read once the learning session is ready; a first render has no scope yet.
  return useMemo(() => {
    if (!scope || !generation || scope.closing) return 0;
    const draft = openDraft(
      {
        environment: scope.api.key,
        uid: scope.uid,
        generation,
        release: pythonStudyRelease,
        lesson: "course",
        activity: "formative-study",
      },
      "",
      () => false,
    );
    return new Set([
      ...readPythonPractice(scope.uid, pythonIds),
      ...draft.text.split(",").filter((id) => pythonIds.has(id)),
    ]).size;
  }, [scope, generation]);
}

/**
 * "My journeys": courses the learner has started, from server-verified enrollments (journey
 * tracks) and the local Python practice draft. Hidden until something is started.
 */
export function MyJourneys({ tracks }: { tracks: readonly Track[] }) {
  const locale = useLanguage();
  const t = local(locale);
  const map = useJourneyProgress(tracks.map(({ course }) => course));
  const python = usePythonPracticed();
  const rows = [
    ...(python > 0
      ? [
          {
            pathId: pythonStudyCourse,
            kicker: "Python",
            title: t("Python for beginners", "Boshlovchilar uchun Python"),
            done: python,
            total: pythonIds.size,
            unit: t("practised", "mashq qilingan"),
          },
        ]
      : []),
    ...map.courseRows.flatMap((row, index) => {
      const track = tracks[index];
      if (!track || !row.source?.enrollment) return [];
      return [
        {
          pathId: track.pathId,
          kicker: track.kicker,
          title: row.course.title[locale] ?? row.course.title["uz"] ?? track.kicker,
          done: row.completed,
          total: row.required,
          unit: t("verified", "tasdiqlangan"),
        },
      ];
    }),
  ];
  if (!rows.length) return null;
  const finished = rows.filter(({ done, total }) => total > 0 && done >= total).length;
  const doneAll = rows.reduce((sum, { done }) => sum + done, 0);
  const totalAll = rows.reduce((sum, { total }) => sum + total, 0);
  const stats = [
    [GraduationCap, rows.length - finished, t("Active courses", "Faol kurslar")],
    [BarChart3, finished, t("Finished courses", "Tugatilgan kurslar")],
    [
      Zap,
      (totalAll ? Math.round((doneAll / totalAll) * 100) : 0) + "%",
      t("Overall progress", "Umumiy progress"),
    ],
  ] as const;
  return (
    <section className="lv2-my-journeys" aria-labelledby="lv2-my-journeys">
      <ul className="lv2-my-stats" aria-label={t("Learning summary", "O‘qish qisqacha")}>
        {stats.map(([Icon, value, label]) => (
          <li key={label}>
            <span aria-hidden="true">
              <Icon />
            </span>
            <strong>{value}</strong>
            <small>{label}</small>
          </li>
        ))}
      </ul>
      <h2 id="lv2-my-journeys">{t("My journeys", "Mening yo‘llarim")}</h2>
      <ul className="lv2-my-list">
        {rows.map(({ pathId, kicker, title, done, total, unit }) => {
          const share = total ? Math.round((done / total) * 100) : 0;
          return (
            <li key={pathId}>
              <p className="lv2-meta">{kicker}</p>
              <h3>{title}</h3>
              <div className="lv2-my-progress">
                <span
                  className="lv2-my-bar"
                  role="progressbar"
                  aria-valuenow={share}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={title}
                >
                  <span style={{ inlineSize: share + "%" }} />
                </span>
                <small>
                  {done}/{total} {t("lessons", "dars")} {unit} · {share}%
                </small>
              </div>
              <Link className="lv2-button" to="/learn/paths/$pathId" params={{ pathId }}>
                {t("Continue", "Davom etish")} <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
