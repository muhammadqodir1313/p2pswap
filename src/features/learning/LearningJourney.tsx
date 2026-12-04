import { useQueries } from "@tanstack/react-query";
import { BookOpen, Clock3, LocateFixed, Route } from "lucide-react";
import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import { useWorkspaceTheme } from "@/components/workspace/useWorkspaceTheme";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import { useTranslation } from "@/lib/i18n";
import { contentCopy } from "./content/catalog";
import type { CourseRelease, LearningManifest, PathRelease } from "./content/schema";
import { JourneyAction, JourneyLesson, JourneyMedallion, JourneyStamp } from "./JourneyLesson";
import { LearningHeading, PeerAssistance } from "./LearningPrimitives";
import { deriveJourney, journeyLane, journeyNodeKey } from "./journey-model";
import { journeySymbol } from "./journey-symbols";
import { learningJourney3D } from "./preview";
import { verifiedRelease } from "./persistence/publication";
import { courseEnrollmentQuery, useLearningScope } from "./persistence/scope";
import "./journey.css";

const lessonX = (index: number) => 50 + 25 * journeyLane(index);
type SceneProps = { map: RefObject<HTMLElement | null> };

function JourneyImportFallback({ map }: SceneProps) {
  useEffect(() => {
    if (map.current) map.current.dataset["rendererReason"] = "asset-load-error";
  }, [map]);
  return null;
}

const JourneyScene =
  import.meta.env.DEV && learningJourney3D
    ? lazy<ComponentType<SceneProps>>(() =>
        import("./JourneyScene").catch(() => ({ default: JourneyImportFallback })),
      )
    : null;

export function LearningJourney({
  path,
  courses,
  manifest,
  current,
  curriculum,
}: {
  path: PathRelease;
  courses: CourseRelease[];
  manifest: LearningManifest;
  current: string | undefined;
  curriculum: ReactNode;
}) {
  const { t, i18n, interfaceLanguage } = useTranslation();
  const [view, setView] = useState<"journey" | "curriculum">("journey");
  const mapElement = useRef<HTMLElement>(null);
  const mobile = useIsMobile();
  const { dark } = useWorkspaceTheme();
  const scope = useLearningScope();
  const active = scope?.session?.state === "active" && !scope.closing;
  const statuses = scope?.session?.state === "active" ? scope.session.releases : {};
  const enrollments = useQueries({
    queries: courses.map((course) => courseEnrollmentQuery(scope, course.releaseId)),
  });
  const map = deriveJourney(
    courses,
    courses.map((course, index) => {
      const row = enrollments[index];
      return {
        publication: statuses[course.releaseId],
        state: !verifiedRelease(course.releaseId)
          ? "known"
          : !scope ||
              scope.error ||
              scope?.closing ||
              scope?.session?.state === "erasing" ||
              row?.isError ||
              row?.isPaused
            ? "unavailable"
            : active && row?.isSuccess
              ? "known"
              : "loading",
        enrollment: active && row?.isSuccess ? row.data : undefined,
      };
    }),
  );
  const skills = [...new Set(courses.flatMap((course) => course.skillIds))];
  const modules = map.courseRows.flatMap((row) => row.modules);
  const requiredModules = modules.filter((module) => module.required);
  const percent =
    map.required && map.verified !== null
      ? Math.round((map.verified / map.required) * 100)
      : undefined;
  const archived = path.status === "archived";
  const state = archived
    ? t("learning.expansion.historical")
    : map.state === "loading"
      ? t("learning.progress.loadingCourse")
      : map.state === "unavailable"
        ? t("learning.progress.unavailable")
        : t(`learning.progress.${map.state}`);
  const target = map.primary;
  const recommendation = map.recommended;
  function jumpToLesson() {
    if (!recommendation) return;
    const element = document.getElementById(
      "journey-" + journeyNodeKey(recommendation.course, recommendation.lesson),
    );
    element?.focus({ preventScroll: true });
    element?.scrollIntoView({
      block: "center",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  return (
    <div className="journey">
      <div className="journey-header">
        <LearningHeading
          title={contentCopy(path.title, interfaceLanguage)}
          description={contentCopy(path.summary, interfaceLanguage)}
        />
        <p role="status" className="journey-header-state">
          {state}
          {percent !== undefined && (
            <>
              {" "}
              <span aria-hidden="true">/</span>{" "}
              {i18n.t("learning.journey.verifiedCount", {
                passed: map.verified,
                total: map.required,
              })}
            </>
          )}
        </p>
        <div className="journey-actions">
          {target && <JourneyAction target={target} />}
          {recommendation && view === "journey" && (
            <Button type="button" variant="ghost" onClick={jumpToLesson}>
              <LocateFixed size={17} aria-hidden="true" /> {t("learning.journey.jump")}
            </Button>
          )}
          {map.state === "unavailable" && scope && (
            <Button
              type="button"
              variant="outline"
              onClick={() => void scope.refresh().catch(() => undefined)}
            >
              {t("learning.retry")}
            </Button>
          )}
        </div>
      </div>
      <div className="journey-switch" role="group" aria-label={t("learning.journey.view")}>
        <button type="button" aria-pressed={view === "journey"} onClick={() => setView("journey")}>
          <Route size={18} aria-hidden="true" /> {t("learning.journey.title")}
        </button>
        <button
          type="button"
          aria-pressed={view === "curriculum"}
          onClick={() => setView("curriculum")}
        >
          <BookOpen size={18} aria-hidden="true" /> {t("learning.pathCourses")}
        </button>
      </div>
      {view === "curriculum" ? (
        curriculum
      ) : (
        <div className="journey-layout">
          <section
            ref={mapElement}
            className="journey-map"
            aria-label={t("learning.journey.title")}
            data-journey-theme={dark ? "dark" : "light"}
            data-renderer="css"
            data-renderer-reason={JourneyScene ? "initializing" : "preference"}
          >
            {JourneyScene && (
              <Suspense fallback={null}>
                <JourneyScene map={mapElement} />
              </Suspense>
            )}
            {map.courseRows.length === 0 && <p>{t("learning.courseUnavailable")}</p>}
            {map.courseRows.map(({ course, modules, source }) => (
              <div key={course.releaseId}>
                {courses.length > 1 && (
                  <h2 className="journey-course">{contentCopy(course.title, interfaceLanguage)}</h2>
                )}
                {modules.map((module, index) => (
                  <section
                    className="journey-module"
                    key={module.key}
                    data-has-next={index + 1 < modules.length || undefined}
                  >
                    <header className="journey-module-header">
                      <span className="journey-module-number" aria-hidden="true">
                        {index + 1}
                      </span>
                      <div>
                        <h2>
                          <span className="sr-only">
                            {t("learning.section")} {index + 1}.{" "}
                          </span>
                          {contentCopy(module.title, interfaceLanguage)}
                        </h2>
                        <p>
                          {module.required && module.verified !== null
                            ? i18n.t("learning.journey.verifiedCount", {
                                passed: module.verified,
                                total: module.required,
                              })
                            : i18n.t("learning.expansion.lessonCount", {
                                count: module.lessons.length,
                              })}
                        </p>
                      </div>
                    </header>
                    <ol className="journey-steps" role="list">
                      {module.nodes.map((node, position) => {
                        const key = journeyNodeKey(course, node.lesson);
                        const recommended =
                          recommendation &&
                          journeyNodeKey(recommendation.course, recommendation.lesson) === key;
                        const nextNode = module.nodes[position + 1];
                        const step = {
                          course,
                          lesson: node.lesson,
                          ...(node.state === "verified" && node.activityId
                            ? { activityId: node.activityId }
                            : {}),
                          action:
                            node.state === "verified" || source?.publication === "archived"
                              ? "review"
                              : "open",
                        } as const;
                        return (
                          <li
                            key={key}
                            className="journey-step"
                            style={{ "--journey-x": lessonX(position) + "%" } as CSSProperties}
                          >
                            <Connector
                              start={lessonX(position)}
                              end={nextNode ? lessonX(position + 1) : 50}
                              verified={
                                node.state === "verified" &&
                                (nextNode ? nextNode.state === "verified" : module.complete)
                              }
                            />
                            <JourneyLesson
                              target={recommended ? recommendation : step}
                              position={position + 1}
                              moduleTitle={contentCopy(module.title, interfaceLanguage)}
                              state={node.state}
                              current={current === key}
                              recommended={Boolean(recommended)}
                              mobile={mobile}
                              dark={dark}
                              symbol={journeySymbol(course, node.lesson.id)}
                            />
                            {recommended && (
                              <span className="journey-next-label" aria-hidden="true">
                                {t(
                                  recommendation.action === "start"
                                    ? "learning.journey.startHint"
                                    : "learning.journey.resumeHint",
                                )}
                              </span>
                            )}
                          </li>
                        );
                      })}
                      <li
                        className="journey-milestone"
                        data-complete={module.complete || undefined}
                      >
                        <span
                          className="journey-crest-visual"
                          aria-hidden="true"
                          data-journey-visual={`${course.releaseId}:${module.key}:milestone`}
                          data-surface={module.complete ? "complete" : "milestone"}
                          data-symbol={module.complete ? "check" : "crest"}
                          data-pending={module.verified === null || undefined}
                        >
                          <JourneyMedallion>
                            <JourneyStamp symbol={module.complete ? "check" : "crest"} />
                          </JourneyMedallion>
                        </span>
                        <span>
                          {t(
                            module.complete
                              ? "learning.journey.moduleComplete"
                              : "learning.journey.moduleEnd",
                          )}
                        </span>
                      </li>
                    </ol>
                  </section>
                ))}
              </div>
            ))}
          </section>
          <aside className="journey-context" aria-label={t("learning.journey.context")}>
            <section>
              <h2>{t("learning.journey.yourProgress")}</h2>
              <p>
                {percent !== undefined
                  ? i18n.t("learning.journey.verifiedCount", {
                      passed: map.verified,
                      total: map.required,
                    })
                  : state}
              </p>
              {percent !== undefined && (
                <>
                  <progress
                    max={100}
                    value={percent}
                    aria-label={t("learning.progress.progressLabel")}
                  />
                  <p>
                    {i18n.t("learning.journey.moduleCount", {
                      passed: requiredModules.filter((module) => module.complete).length,
                      total: requiredModules.length,
                    })}
                  </p>
                </>
              )}
              {recommendation && (
                <div className="journey-context-next">
                  <h3>{t("learning.journey.recommended")}</h3>
                  <p className="journey-context-title">
                    {contentCopy(recommendation.lesson.title, interfaceLanguage)}
                  </p>
                </div>
              )}
            </section>
            <section>
              <h2>{t("learning.journey.about")}</h2>
              {courses.map((course) => (
                <p key={course.releaseId}>{contentCopy(course.outcome, interfaceLanguage)}</p>
              ))}
              {skills.length > 0 && (
                <p>
                  {skills
                    .map((id) => {
                      const skill = manifest.skills.find((entry) => entry.id === id);
                      return skill ? contentCopy(skill.label, interfaceLanguage) : id;
                    })
                    .join(", ")}
                </p>
              )}
              {courses.length > 0 && (
                <p className="journey-context-time">
                  <Clock3 size={15} aria-label={t("learning.estimatedEffort")} />{" "}
                  {courses.reduce((sum, course) => sum + course.estimatedMinutes, 0)}{" "}
                  {t("learning.minutes")}
                </p>
              )}
              <PeerAssistance skillIds={skills} origin={path.pathId} />
            </section>
          </aside>
        </div>
      )}
    </div>
  );
}

function Connector({ start, end, verified }: { start: number; end: number; verified: boolean }) {
  return (
    <svg
      className="journey-connector"
      data-verified={verified || undefined}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d={`M ${start} 0 C ${start} 62 ${end} 39 ${end} 100`}
        vectorEffect="non-scaling-stroke"
        className="journey-trail-bed"
      />
      <path
        d={`M ${start} 0 C ${start} 62 ${end} 39 ${end} 100`}
        vectorEffect="non-scaling-stroke"
        className="journey-trail-core"
      />
    </svg>
  );
}
