import { Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { ArrowRight, BookOpen, Waypoints } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/lib/i18n";
import {
  catalog,
  contentCopy,
  findCourses,
  findPaths,
  pathCourses,
  readCatalogFilters,
  searchLimit,
  type CatalogFilters,
} from "./content/catalog";
import { difficulties, type LearningManifest, type PathRelease } from "./content/schema";
import {
  LearningProgressHome,
  VerifiedCoursePanel,
  VerifiedPathProgress,
} from "./persistence/ProgressPanels";
import { Outline } from "./LearningCourse";
import { LearningJourney } from "./LearningJourney";
import { useLearningJourneyAccess } from "./persistence/scope";
import {
  CourseList,
  CourseMetadata,
  PeerAssistance,
  LearningHeading,
  LearningResourceError,
  LearningState,
} from "./LearningPrimitives";

const sampleCourseIds = new Set(["cpp-expenses", "calculator-design"]);

export function LearningHome() {
  const { t } = useTranslation();
  if (!catalog.success) return <LearningResourceError />;

  const courses = findCourses(catalog.data, {}).filter((course) =>
    sampleCourseIds.has(course.courseId),
  );
  const paths = findPaths(catalog.data, {});
  return (
    <>
      <div className="learning-hero">
        <div>
          <LearningHeading
            title={t("learning.expansion.myLearning")}
            description={t("learning.expansion.hero")}
          />
          <Button asChild>
            <Link to="/learn/catalog" search={{}}>
              {t("learning.browse")}
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
      <LearningProgressHome />
      <PathList paths={paths} manifest={catalog.data} />
      <section aria-labelledby="learning-courses">
        <h2 id="learning-courses" className="learning-section-title">
          <BookOpen size={21} aria-hidden="true" />
          {t("learning.courses")}
        </h2>
        {courses.length ? (
          <CourseList courses={courses} manifest={catalog.data} />
        ) : (
          <p>{t("learning.emptyCatalog")}</p>
        )}
      </section>
    </>
  );
}

export function LearningCatalog({
  filters,
  update,
}: {
  filters: CatalogFilters;
  update: (filters: CatalogFilters) => void;
}) {
  const { t } = useTranslation();
  if (!catalog.success) return <LearningResourceError />;

  const manifest = catalog.data;
  const courses = findCourses(manifest, filters).filter((course) =>
    sampleCourseIds.has(course.courseId),
  );
  const paths = findPaths(manifest, filters);
  const emptyCategory =
    Boolean(filters.category) &&
    findCourses(manifest, filters.category ? { category: filters.category } : {}).length === 0;
  const hasFilters = Object.keys(filters).length > 0;
  return (
    <>
      <LearningHeading title={t("learning.catalog")} description={t("learning.catalogIntro")} />
      <CatalogForm manifest={manifest} filters={filters} update={update} />
      <LearningProgressHome compact />
      <PathList paths={paths} manifest={manifest} />
      {(courses.length > 0 || paths.length === 0) && (
        <section className="learning-results" aria-labelledby="learning-results">
          <h2 id="learning-results">{t("learning.courses")}</h2>
          <p className="learning-muted" role="status" aria-atomic="true">
            {courses.length
              ? `${courses.length} ${t("learning.coursesFound")}`
              : t(
                  emptyCategory
                    ? "learning.emptyCategory"
                    : hasFilters
                      ? "learning.noMatches"
                      : "learning.emptyCatalog",
                )}
          </p>
          {courses.length > 0 && <CourseList courses={courses} manifest={manifest} />}
        </section>
      )}
    </>
  );
}

function CatalogForm({
  manifest,
  filters,
  update,
}: {
  manifest: LearningManifest;
  filters: CatalogFilters;
  update: (filters: CatalogFilters) => void;
}) {
  const { t, interfaceLanguage } = useTranslation();
  const form = useRef<HTMLFormElement>(null);
  const { q = "", category = "", skill = "", difficulty = "" } = filters;
  useEffect(() => {
    for (const [name, value] of Object.entries({ q, category, skill, difficulty })) {
      const field = form.current?.elements.namedItem(name);
      if (field instanceof HTMLInputElement || field instanceof HTMLSelectElement)
        field.value = value;
    }
  }, [q, category, skill, difficulty]);
  return (
    <form
      ref={form}
      className="learning-filter"
      aria-label={t("learning.filters")}
      onSubmit={(event) => {
        event.preventDefault();
        update(readCatalogFilters(Object.fromEntries(new FormData(event.currentTarget))));
      }}
    >
      <div className="learning-search">
        <label htmlFor="learning-q">{t("learning.search")}</label>
        <Input
          type="search"
          id="learning-q"
          name="q"
          maxLength={searchLimit}
          defaultValue={q}
          placeholder={t("learning.searchHint")}
        />
      </div>
      <div className="learning-filter-field">
        <label htmlFor="learning-category">{t("learning.category")}</label>
        <select id="learning-category" name="category" defaultValue={category}>
          <option value="">{t("learning.allCategories")}</option>
          {manifest.categories.map((category) => (
            <option value={category.id} key={category.id}>
              {contentCopy(category.label, interfaceLanguage)}
            </option>
          ))}
        </select>
      </div>
      <div className="learning-filter-field">
        <label htmlFor="learning-skill">{t("learning.skill")}</label>
        <select id="learning-skill" name="skill" defaultValue={skill}>
          <option value="">{t("learning.allSkills")}</option>
          {manifest.skills.map((skill) => (
            <option value={skill.id} key={skill.id}>
              {contentCopy(skill.label, interfaceLanguage)}
            </option>
          ))}
        </select>
      </div>
      <div className="learning-filter-field">
        <label htmlFor="learning-difficulty">{t("learning.difficulty")}</label>
        <select id="learning-difficulty" name="difficulty" defaultValue={difficulty}>
          <option value="">{t("learning.allLevels")}</option>
          {difficulties.map((level) => (
            <option value={level} key={level}>
              {t(`learning.levels.${level}`)}
            </option>
          ))}
        </select>
      </div>
      <div className="learning-filter-actions">
        <Button type="submit">{t("learning.apply")}</Button>
        <Button
          type="button"
          variant="outline"
          onClick={(event) => {
            event.currentTarget.form?.reset();
            update({});
          }}
        >
          {t("learning.reset")}
        </Button>
      </div>
    </form>
  );
}

function PathList({ paths, manifest }: { paths: PathRelease[]; manifest: LearningManifest }) {
  const { t, interfaceLanguage } = useTranslation();
  return (
    <section className="learning-results" aria-labelledby="learning-paths">
      <h2 className="learning-section-title" id="learning-paths">
        <Waypoints size={20} aria-hidden="true" />
        {t("learning.paths")}
      </h2>
      {paths.length === 0 && <p>{t("learning.noPaths")}</p>}
      <ul className="learning-course-list" role="list">
        {paths.map((path) => (
          <li className="learning-course" key={path.releaseId}>
            <h3>
              <Link to="/learn/paths/$pathId" params={{ pathId: path.pathId }}>
                {contentCopy(path.title, interfaceLanguage)}{" "}
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </h3>
            <p>{contentCopy(path.summary, interfaceLanguage)}</p>
            {pathCourses(manifest, path).map((course) => (
              <CourseMetadata key={course.releaseId} course={course} manifest={manifest} />
            ))}
            <VerifiedPathProgress releases={path.courseReleaseIds} path={path} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function LearningPath({
  pathId,
  releaseId,
  current,
}: {
  pathId: string;
  releaseId?: string | undefined;
  current?: string | undefined;
}) {
  const { t, interfaceLanguage } = useTranslation();
  const journeyAccess = useLearningJourneyAccess();
  if (!catalog.success) return <LearningResourceError />;
  const manifest = catalog.data;
  const path = manifest.paths.find(
    (item) =>
      item.pathId === pathId &&
      (releaseId
        ? item.releaseId === releaseId &&
          (item.status === "published" || item.status === "archived")
        : item.status === "published"),
  );
  if (!path) return <LearningState title={t("learning.pathUnavailable")} />;
  const courses = pathCourses(manifest, path);
  const skills = [...new Set(courses.flatMap((course) => course.skillIds))];
  const curriculum = <PathCurriculum courses={courses} path={path} manifest={manifest} />;
  return (
    <>
      <Link className="learning-back" to="/learn">
        {t("learning.backLearning")}
      </Link>
      {journeyAccess ? (
        <LearningJourney
          key={path.releaseId}
          path={path}
          courses={courses}
          manifest={manifest}
          current={current}
          curriculum={curriculum}
        />
      ) : (
        <>
          <LearningHeading
            title={contentCopy(path.title, interfaceLanguage)}
            description={contentCopy(path.summary, interfaceLanguage)}
          />
          <PeerAssistance skillIds={skills} origin={path.pathId} />
          <p className="learning-muted">
            {t("learning.estimatedEffort")}{" "}
            {courses.reduce((total, course) => total + course.estimatedMinutes, 0)}{" "}
            {t("learning.minutes")}
          </p>
          {curriculum}
        </>
      )}
    </>
  );
}

function PathCurriculum({
  courses,
  path,
  manifest,
}: {
  courses: ReturnType<typeof pathCourses>;
  path: PathRelease;
  manifest: LearningManifest;
}) {
  const { t, interfaceLanguage } = useTranslation();
  return (
    <section className="learning-results" aria-labelledby="path-courses">
      <h2 id="path-courses">{t("learning.pathCourses")}</h2>
      <VerifiedPathProgress releases={path.courseReleaseIds} />
      {courses.map((course) => (
        <section className="learning-panel" key={course.releaseId}>
          <h3>
            <Link
              className="learning-back"
              to="/learn/courses/$courseId"
              params={{ courseId: course.courseId }}
              search={course.status === "archived" ? { release: course.releaseId } : {}}
            >
              {contentCopy(course.title, interfaceLanguage)}
            </Link>
          </h3>
          <CourseMetadata course={course} manifest={manifest} />
          <p>
            <strong>{t("learning.outcome")}</strong>{" "}
            {contentCopy(course.outcome, interfaceLanguage)}
          </p>
          {course.prerequisites.length > 0 && (
            <p>
              {t("learning.prerequisites")}{" "}
              {course.prerequisites
                .map((id) => {
                  const entry = manifest.courses.find((candidate) => candidate.courseId === id);
                  return entry ? contentCopy(entry.title, interfaceLanguage) : id;
                })
                .join(" · ")}
            </p>
          )}
          <VerifiedCoursePanel course={course} />
          <Outline course={course} />
        </section>
      ))}
    </section>
  );
}
