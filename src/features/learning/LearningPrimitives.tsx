import { useEffect, useRef, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Clock3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n";
import { productMode } from "@/lib/product-mode";
import {
  isLearningOrigin,
  isLearningPeerSkill,
  learningPeerSkills,
} from "@/lib/learning-peer-skill";
import { contentCopy } from "./content/catalog";
import { courseLessons, type CourseRelease, type LearningManifest } from "./content/schema";

export function LearningHeading({ title, description }: { title: string; description?: string }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [title]);
  return (
    <header className="learning-heading">
      <h1 ref={heading} tabIndex={-1}>
        {title}
      </h1>
      {description && <p>{description}</p>}
    </header>
  );
}

export function LearningState({ title, children }: { title: string; children?: ReactNode }) {
  const { t } = useTranslation();
  return (
    <div className="learning-state">
      <LearningHeading title={title} />
      {children}
      <Button asChild variant="outline">
        <Link to="/learn/catalog">
          <ArrowLeft aria-hidden="true" />
          {t("learning.backCatalog")}
        </Link>
      </Button>
    </div>
  );
}

export function LearningResourceError() {
  const { t } = useTranslation();
  return (
    <LearningState title={t("learning.contentError")}>
      <p role="alert">{t("learning.contentErrorBody")}</p>
    </LearningState>
  );
}

export function CourseMetadata({
  course,
  manifest,
}: {
  course: CourseRelease;
  manifest: LearningManifest;
}) {
  const { t, i18n, interfaceLanguage } = useTranslation();
  const modules = course.outline.filter((node) => node.type !== "lesson").length;
  return (
    <ul className="learning-metadata" role="list">
      {manifest.categories
        .filter((category) => course.categoryIds.includes(category.id))
        .map((category) => (
          <li key={category.id} className="learning-topic">
            {contentCopy(category.label, interfaceLanguage)}
          </li>
        ))}
      <li>{t(`learning.levels.${course.difficulty}`)}</li>
      {manifest.skills
        .filter((skill) => course.skillIds.includes(skill.id))
        .map((skill) => (
          <li key={skill.id}>{contentCopy(skill.label, interfaceLanguage)}</li>
        ))}
      <li>{t(course.title["en"] ? "learning.languagesBoth" : "learning.languageUz")}</li>
      <li>{i18n.t("learning.expansion.lessonCount", { count: courseLessons(course).length })}</li>
      {modules > 0 && <li>{i18n.t("learning.expansion.moduleCount", { count: modules })}</li>}
      <li>
        <Clock3 size={15} aria-hidden="true" />
        {course.estimatedMinutes} {t("learning.minutes")}
      </li>
    </ul>
  );
}

export function PeerAssistance({
  skillIds,
  origin,
}: {
  skillIds: readonly string[];
  origin?: string | undefined;
}) {
  const { t } = useTranslation();
  const skills = skillIds.filter(isLearningPeerSkill);
  if (!productMode.chatFirst || !skills.length) return null;
  return (
    <aside className="learning-panel learning-peer" aria-label={t("learning.peerAssistance")}>
      <p>{t("learning.peerHelp")}</p>
      <div className="learning-lesson-nav">
        {skills.map((skill) => (
          <Button key={skill} asChild variant="outline">
            <Link
              to="/matches"
              search={isLearningOrigin(origin) ? { skill, from: origin } : { skill }}
            >
              {t("learning.findPeer")} · {learningPeerSkills[skill]}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </Button>
        ))}
      </div>
    </aside>
  );
}

export function CourseList({
  courses,
  manifest,
}: {
  courses: CourseRelease[];
  manifest: LearningManifest;
}) {
  const { interfaceLanguage } = useTranslation();
  return (
    <ul className="learning-course-list" role="list">
      {courses.map((course) => (
        <li className="learning-course" key={course.releaseId}>
          <CourseMetadata course={course} manifest={manifest} />
          <h3>
            <Link to="/learn/courses/$courseId" params={{ courseId: course.courseId }}>
              {contentCopy(course.title, interfaceLanguage)}
              <ArrowRight aria-hidden="true" size={20} />
            </Link>
          </h3>
          <p>{contentCopy(course.summary, interfaceLanguage)}</p>
        </li>
      ))}
    </ul>
  );
}
