import { Link } from "@tanstack/react-router";
import { ArrowRight, Map } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n";
import { catalog, contentCopy, publishedCourse } from "./content/catalog";
import { courseLessons, type CourseRelease, type OutlineNode } from "./content/schema";
import { VerifiedCoursePanel } from "./persistence/ProgressPanels";
import { journeyPilots } from "./journey-pilot/pilots";
import { learningSqlJourneyEnabled } from "./preview";
import { useCourseEnrollment } from "./persistence/scope";
import { lessonProgress, nextRequired } from "./persistence/publication";
import {
  CourseMetadata,
  LearningHeading,
  LearningResourceError,
  LearningState,
  PeerAssistance,
} from "./LearningPrimitives";

export function LearningCourse({
  courseId,
  releaseId,
}: {
  courseId: string;
  releaseId?: string | undefined;
}) {
  const { t, interfaceLanguage } = useTranslation();
  if (!catalog.success) return <LearningResourceError />;

  const manifest = catalog.data;
  const course = releaseId
    ? manifest.courses.find(
        (item) =>
          item.courseId === courseId &&
          item.releaseId === releaseId &&
          (item.status === "published" || item.status === "archived"),
      )
    : publishedCourse(manifest, courseId);
  if (!course) return <LearningState title={t("learning.courseUnavailable")} />;

  const first = courseLessons(course)[0];
  // Universal Journey pilot: a published course whose path opens in the Crafted Journey.
  const journeyPath = learningSqlJourneyEnabled
    ? manifest.paths.find(
        (path) =>
          path.status === "published" &&
          journeyPilots[path.pathId] &&
          path.courseReleaseIds.includes(course.releaseId),
      )
    : undefined;
  return (
    <>
      <Link className="learning-back" to="/learn/catalog" search={{}}>
        {t("learning.backCatalog")}
      </Link>
      <div className="learning-course-intro">
        <LearningHeading
          title={contentCopy(course.title, interfaceLanguage)}
          description={contentCopy(course.summary, interfaceLanguage)}
        />
        <CourseMetadata course={course} manifest={manifest} />
        {first && (
          <Button asChild>
            <Link
              to="/learn/courses/$courseId/lessons/$lessonId"
              params={{ courseId, lessonId: first.id }}
              search={{ release: course.releaseId }}
            >
              {t("learning.openLesson")}
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        )}
        {journeyPath && (
          <Button asChild variant="outline">
            <Link to="/learn/paths/$pathId" params={{ pathId: journeyPath.pathId }}>
              <Map aria-hidden="true" />
              {t("learning.journey.title")}
            </Link>
          </Button>
        )}
      </div>
      <PeerAssistance skillIds={course.skillIds} />
      <VerifiedCoursePanel course={course} />
      <div className="learning-course-layout">
        <section className="learning-panel" aria-labelledby="learning-outline">
          <h2 id="learning-outline">{t("learning.outline")}</h2>
          <Outline course={course} />
        </section>
        <section className="learning-panel" aria-labelledby="learning-outcome">
          <h2 id="learning-outcome">{t("learning.outcome")}</h2>
          <p>{contentCopy(course.outcome, interfaceLanguage)}</p>
          {course.prerequisites.length > 0 && (
            <>
              <h3>{t("learning.prerequisites")}</h3>
              <ul>
                {course.prerequisites.map((id) => {
                  const required = publishedCourse(manifest, id);
                  const known = manifest.courses.find((candidate) => candidate.courseId === id);
                  const title = known ? contentCopy(known.title, interfaceLanguage) : id;
                  return (
                    <li key={id}>
                      {required ? (
                        <Link
                          className="learning-back"
                          to="/learn/courses/$courseId"
                          params={{ courseId: id }}
                        >
                          {contentCopy(required.title, interfaceLanguage)}
                        </Link>
                      ) : (
                        <span>
                          {title} · {t("learning.courseUnavailable")}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </section>
      </div>
    </>
  );
}

export function Outline({
  course,
  currentLessonId,
}: {
  course: CourseRelease;
  currentLessonId?: string | undefined;
}) {
  const current = useCourseEnrollment(course.releaseId);
  const passed = current.data?.verifiedActivityIds ?? [];
  const { completed } = lessonProgress(course.releaseId, passed);
  const next = current.data ? nextRequired(course.releaseId, passed)?.lessonId : undefined;
  return (
    <OutlineNodes
      courseId={course.courseId}
      nodes={course.outline}
      releaseId={course.releaseId}
      currentLessonId={currentLessonId}
      completed={completed}
      next={next}
    />
  );
}

function containsLesson(node: OutlineNode, lessonId: string): boolean {
  return node.type === "lesson"
    ? node.id === lessonId
    : node.children.some((child) => containsLesson(child, lessonId));
}

function OutlineNodes({
  courseId,
  nodes,
  completed,
  next,
  releaseId,
  currentLessonId,
}: {
  courseId: string;
  nodes: OutlineNode[];
  completed: ReadonlySet<string>;
  next: string | undefined;
  releaseId: string;
  currentLessonId: string | undefined;
}) {
  const { t, interfaceLanguage } = useTranslation();
  return (
    <Accordion
      type="multiple"
      defaultValue={nodes
        .filter((node) => !currentLessonId || containsLesson(node, currentLessonId))
        .map((node) => node.id)}
      asChild
    >
      <ul className="learning-outline" role="list">
        {nodes.map((node) =>
          node.type === "lesson" ? (
            <li key={node.id}>
              <Link
                to="/learn/courses/$courseId/lessons/$lessonId"
                params={{ courseId, lessonId: node.id }}
                search={{ release: releaseId }}
                aria-current={node.id === currentLessonId ? "page" : undefined}
              >
                <span>
                  <span className="learning-outline-label">
                    {contentCopy(node.title, interfaceLanguage)}
                  </span>
                  {completed.has(node.id) && <small>{t("learning.progress.completed")}</small>}
                  {currentLessonId === node.id ? (
                    <small>{t("learning.expansion.current")}</small>
                  ) : next === node.id ? (
                    <small>{t("learning.next")}</small>
                  ) : null}
                </span>
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </li>
          ) : (
            <AccordionItem value={node.id} key={node.id} asChild>
              <li>
                <AccordionTrigger>
                  <span>
                    <small>{t(`learning.${node.type}`)}</small>
                    {contentCopy(node.title, interfaceLanguage)}
                    {node.children.every((child) =>
                      child.type === "lesson"
                        ? completed.has(child.id)
                        : child.children.every((lesson) => completed.has(lesson.id)),
                    ) && <small>{t("learning.progress.completed")}</small>}
                  </span>
                </AccordionTrigger>
                <AccordionContent>
                  <OutlineNodes
                    courseId={courseId}
                    nodes={node.children}
                    completed={completed}
                    releaseId={releaseId}
                    currentLessonId={currentLessonId}
                    next={next}
                  />
                </AccordionContent>
              </li>
            </AccordionItem>
          ),
        )}
      </ul>
    </Accordion>
  );
}
