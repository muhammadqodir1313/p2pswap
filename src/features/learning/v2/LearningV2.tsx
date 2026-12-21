import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import {
  ArrowRight,
  BookOpen,
  Clock3,
  Code2,
  Layers,
  LockKeyhole,
  Play,
  Search,
} from "lucide-react";
import {
  canStart,
  pilot,
  pilotApi,
  requiredLessons,
  usePilot,
  type Bilingual,
  type Progress,
  local,
  studyEdition,
  useLanguage,
} from "./client";
import { Balance } from "./Balance";
import { learningCourseLabEnabled, learningCtfEnabled } from "../preview";
import { catalog, pathCourses } from "../content/catalog";
import { courseLessons } from "../content/schema";
import { catalogHidden, journeyPilots } from "../journey-pilot/pilots";
import { CourseLab } from "./CourseLab";
import { MyJourneys, useMyJourneyRows } from "./MyJourneys";
import { HubArt } from "./HubArt";
import { useAuth } from "@/lib/auth";
import { pythonStudyCourse } from "./python-study-id";
import "./v2.css";
import "./learning-rebuild.css";

const planned: { id: string; title: Bilingual }[] = [
  { id: "cpp", title: { en: "C++", uz: "C++" } },
  { id: "python", title: { en: "Python", uz: "Python" } },
  { id: "design", title: { en: "Interface design", uz: "Interfeys dizayni" } },
  { id: "sql", title: { en: "SQL", uz: "SQL" } },
  { id: "marketing", title: { en: "Digital marketing", uz: "Raqamli marketing" } },
];
// Published courses shown through the shared Crafted Journey pilot (SQL). Their catalog entry
// replaces the "planned" placeholder and opens the existing path route.
const journeyTracks = Object.entries(journeyPilots).flatMap(([pathId, config]) => {
  if (catalogHidden.has(config.discipline)) return [];
  const path = catalog.success
    ? catalog.data.paths.find((item) => item.pathId === pathId && item.status === "published")
    : undefined;
  const course = path && catalog.success ? pathCourses(catalog.data, path)[0] : undefined;
  return path && course
    ? [{ pathId, discipline: config.discipline, kicker: config.kicker, path, course }]
    : [];
});
const duration = pilot.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0);
const courseLink = {
  to: "/learn/courses/$courseId",
  params: { courseId: pilot.course.id },
} as const;
const journeyLink = { to: "/learn/paths/$pathId", params: { pathId: pilot.track.id } } as const;
const studySearch = { release: pilot.id, edition: studyEdition } as const;

function masteryReadout(progress: Progress | undefined, pending: boolean | undefined) {
  const count = pilot.lessons.filter(({ id }) => progress?.lessonStates[id]?.mastered).length;
  return {
    count,
    status: progress ? "confirmed" : pending ? "pending" : "unavailable",
  } as const;
}

function Header() {
  const t = local(useLanguage());
  const { progress, pending } = usePilot();
  return (
    <div className="lv2-topline">
      <nav aria-label={t("Learning navigation", "O‘rganish menyusi")}>
        <Link to="/learn/catalog">
          <BookOpen size={17} aria-hidden="true" /> {t("Learning", "O‘rganish")}
        </Link>
        <Link {...courseLink}>{t("Course", "Kurs")}</Link>
        <Link {...journeyLink}>{t("Journey", "O‘quv yo‘li")}</Link>
      </nav>
      <Balance xp={progress?.xp} pending={pending} compact />
    </div>
  );
}

export function CatalogV2() {
  const locale = useLanguage();
  const t = local(locale);
  const { progress, pending } = usePilot();
  const mastery = masteryReadout(progress, pending);
  const [filter, setFilter] = useState("all");
  const [term, setTerm] = useState("");
  const query = term.trim().toLocaleLowerCase(locale);
  const matches = (title: Bilingual | Record<string, string>) =>
    Object.values(title).some((value) => value.toLocaleLowerCase(locale).includes(query));
  const showCourse =
    filter !== "planned" && (matches(pilot.track.title) || matches(pilot.course.title));
  const showPython =
    filter !== "planned" &&
    matches({ en: "Python for beginners", uz: "Boshlovchilar uchun Python" });
  const shownJourneys =
    filter !== "planned"
      ? journeyTracks.filter(({ path, course }) => matches(path.title) || matches(course.title))
      : [];
  const plannedTracks =
    filter !== "available"
      ? planned.filter(
          ({ id, title }) =>
            id !== "python" &&
            !journeyTracks.some(({ discipline }) => discipline === id) &&
            matches(title),
        )
      : [];
  const myRows = useMyJourneyRows(journeyTracks);
  const learner = useAuth().user?.displayName?.trim();
  const remaining = pilot.lessons.find(
    (lesson) => canStart(lesson, progress) && !progress?.lessonStates[lesson.id]?.mastered,
  );
  return (
    <div className="lv2 lv2-page" data-rebuild="catalog" data-learning-page="catalog">
      <Header />
      <section className="lv2-catalog-hero" aria-labelledby="lv2-catalog-title">
        <HubArt />
        <div>
          {learner && <p className="lv2-catalog-name">{learner}</p>}
          <h1 id="lv2-catalog-title">{t("Learning hub", "O‘rganish markazi")}</h1>
          <p>
            {t(
              "Follow a course from worked examples to independent projects.",
              "Yechilgan namunalardan mustaqil loyihalargacha bosqichma-bosqich o‘rganing.",
            )}
          </p>
        </div>
        {myRows[0] && (
          <Link
            className="lv2-button"
            to="/learn/paths/$pathId"
            params={{ pathId: myRows[0].pathId }}
          >
            <Play size={17} aria-hidden="true" />
            {t("Continue learning", "O‘qishni davom ettirish")}
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        )}
        {progress?.enrolled && remaining && (
          <Link
            className="lv2-button"
            to="/learn/courses/$courseId/lessons/$lessonId"
            params={{ courseId: pilot.course.id, lessonId: remaining.id }}
            search={studySearch}
          >
            {t("Resume lesson", "Darsni davom ettirish")}{" "}
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        )}
        <Link className="lv2-button" to="/learn/lab">
          {t("Network lab", "Tarmoq laboratoriyasi")} <ArrowRight size={17} aria-hidden="true" />
        </Link>
        {learningCtfEnabled && (
          <Link className="lv2-button" to="/learn/ctf">
            {t("Cybersecurity CTF", "Kiberxavfsizlik CTF")}{" "}
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        )}
      </section>
      <MyJourneys rows={myRows} />
      <div className="lv2-filters">
        <label>
          <Search size={18} aria-hidden="true" />
          <span className="sr-only">{t("Search learning", "O‘quv kurslarini izlash")}</span>
          <input
            type="search"
            placeholder={t("Search tracks or courses", "Yo‘nalish yoki kursni izlash")}
            value={term}
            onChange={({ target }) => setTerm(target.value)}
            maxLength={80}
          />
        </label>
        <label>
          <span className="sr-only">{t("Availability", "Mavjudligi")}</span>
          <select value={filter} onChange={({ target }) => setFilter(target.value)}>
            <option value="all">{t("All tracks", "Barcha yo‘nalishlar")}</option>
            <option value="available">{t("Available", "Mavjud")}</option>
            <option value="planned">{t("Planned", "Rejada")}</option>
          </select>
        </label>
      </div>
      <div className="lv2-catalog-grid">
        {showPython && (
          <article className="lv2-feature lr-catalog-feature">
            <div>
              <div className="lv2-meta">
                <Code2 size={18} aria-hidden="true" />{" "}
                {t("Python · Beginner", "Python · Boshlang‘ich")}
              </div>
              <h2>{t("Python for beginners", "Boshlovchilar uchun Python")}</h2>
              <p>
                {t(
                  "20 formative lessons with short programs, guided hints, and a book loan project.",
                  "Qisqa dasturlar, bosqichli ko‘rsatmalar va kitob qarzlari loyihasidan iborat 20 dars.",
                )}
              </p>
              <Link
                className="lv2-button"
                to="/learn/paths/$pathId"
                params={{ pathId: pythonStudyCourse }}
              >
                {t("Open learning journey", "O‘quv yo‘lini ochish")}{" "}
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </article>
        )}
        {shownJourneys.map(({ pathId, kicker, course }) => (
          <article
            key={pathId}
            className="lv2-feature lr-catalog-feature"
            data-journey-pilot={pathId}
          >
            <div>
              <div className="lv2-meta">
                <Code2 size={18} aria-hidden="true" /> {kicker} · {t("Beginner", "Boshlang‘ich")}
              </div>
              <h2>{course.title[locale] ?? course.title["uz"]}</h2>
              <p>{course.summary[locale] ?? course.summary["uz"]}</p>
              <p className="lv2-meta">
                {courseLessons(course).length} {t("lessons", "dars")} · {course.estimatedMinutes}{" "}
                {t("min", "daqiqa")}
              </p>
              <Link className="lv2-button" to="/learn/paths/$pathId" params={{ pathId }}>
                {t("Open learning journey", "O‘quv yo‘lini ochish")}{" "}
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </article>
        ))}
        {showCourse && (
          <article className="lv2-feature lr-catalog-feature">
            <div>
              <div className="lv2-meta">
                <Code2 size={18} aria-hidden="true" /> {pilot.track.title[locale]} <span>·</span>{" "}
                {t("Studio · Pilot", "Amaliyot · Sinov")}
              </div>
              <h2>{pilot.course.title[locale]}</h2>
              <p>{pilot.course.summary[locale]}</p>
              <dl className="lv2-facts">
                <div>
                  <dt>{t("Level", "Daraja")}</dt>
                  <dd>{t("Intermediate", "O‘rta")}</dd>
                </div>
                <div>
                  <dt>{t("Effort", "Davomiyligi")}</dt>
                  <dd>
                    {duration} {t("min", "daq")}
                  </dd>
                </div>
                <div>
                  <dt>{t("Verified mastery", "Tasdiqlangan o‘zlashtirish")}</dt>
                  <dd>
                    <span role="status">
                      {mastery.status === "confirmed"
                        ? `${mastery.count}/${pilot.lessons.length}`
                        : mastery.status === "pending"
                          ? t("Loading progress…", "Natijalar yuklanmoqda…")
                          : t("Progress unavailable", "Natijalar mavjud emas")}
                    </span>
                  </dd>
                </div>
              </dl>
              <div className="lv2-course-readout">
                <strong>{pilot.lessons[0]?.objective[locale]}</strong>
                <small>
                  {t(
                    "Entry knowledge: basic selectors, box widths and source order.",
                    "Kirish bilimi: asosiy selektorlar, element kengligi va kod tartibi.",
                  )}
                </small>
              </div>
              <Link className="lv2-button" {...courseLink}>
                {t("Explore course", "Kursni ko‘rish")} <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </article>
        )}
      </div>
      {plannedTracks.length > 0 && (
        <section className="lv2-track-index" aria-labelledby="lv2-planned">
          <h2 id="lv2-planned">{t("Planned tracks", "Rejadagi yo‘nalishlar")}</h2>
          <ul>
            {plannedTracks.map(({ id, title }) => (
              <li key={id}>
                <strong>{title[locale]}</strong>
                <span>
                  <LockKeyhole size={15} aria-hidden="true" /> {t("Planned", "Rejada")}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {learningCourseLabEnabled && filter !== "available" && <CourseLab locale={locale} />}
      {!showCourse && !showPython && !shownJourneys.length && !plannedTracks.length && (
        <p role="status">{t("No tracks match your search.", "Izlovga mos yo‘nalish topilmadi.")}</p>
      )}
      <p className="lv2-legacy">
        <Link to="/learn/catalog" search={{ legacy: true }}>
          {t("Browse foundation courses (V1)", "Asosiy kurslarni ko‘rish (V1)")}
        </Link>{" "}
        ·{" "}
        <Link to="/learn" search={{ legacy: true }}>
          {t("Previous learning progress", "Avvalgi o‘quv natijalari")}
        </Link>
      </p>
    </div>
  );
}

export function CourseV2() {
  const locale = useLanguage();
  const t = local(locale);
  const { owner, query, progress, pending } = usePilot();
  const enroll = useMutation({
    mutationFn: () => pilotApi(owner!).enroll(),
    onSuccess: () => query.refetch(),
  });
  const mastery = masteryReadout(progress, pending);
  const projectLesson = pilot.lessons.find(({ id }) => id === "flex");
  const projectReady = Boolean(progress?.enrolled && mastery.count === pilot.lessons.length);
  return (
    <div className="lv2 lv2-page" data-learning-page="course">
      <Header />
      <section className="lv2-overview" aria-labelledby="lv2-course-title">
        <div>
          <div className="lv2-meta">
            {pilot.track.title[locale]} · {t("Studio", "Amaliyot")}
          </div>
          <h1 id="lv2-course-title">{pilot.course.title[locale]}</h1>
          <p>{pilot.course.summary[locale]}</p>
          {progress?.enrolled ? (
            <Link className="lv2-button" {...journeyLink}>
              {t("Open journey", "O‘quv yo‘lini ochish")}{" "}
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          ) : (
            <button
              className="lv2-button"
              disabled={!owner || !progress || enroll.isPending}
              onClick={() => enroll.mutate()}
            >
              {enroll.isPending
                ? t("Enrolling…", "Yozilmoqda…")
                : t("Start course", "Kursni boshlash")}{" "}
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          )}
          {query.isError && (
            <button className="lv2-text-button" onClick={() => void query.refetch()}>
              {t("Retry loading progress", "Natijalarni qayta yuklash")}
            </button>
          )}
          {enroll.isError && (
            <p role="alert">
              {t(
                "Enrollment failed. Try again.",
                "Kursga yozilish amalga oshmadi. Qayta urinib ko‘ring.",
              )}
            </p>
          )}
        </div>
        <aside className="lv2-overview-summary">
          <h2>{t("Course details", "Kurs tafsilotlari")}</h2>
          <div>
            <Clock3 size={18} aria-hidden="true" /> {duration} {t("minutes", "daqiqa")}
          </div>
          <div>
            <Layers size={18} aria-hidden="true" /> {pilot.modules.length} {t("module", "modul")}
          </div>
          <p>
            <span role="status">
              {mastery.status === "confirmed"
                ? `${t("Verified mastery", "Tasdiqlangan o‘zlashtirish")}: ${mastery.count}/${pilot.lessons.length}`
                : mastery.status === "pending"
                  ? t("Loading verified mastery…", "Tasdiqlangan natijalar yuklanmoqda…")
                  : t("Verified mastery unavailable", "Tasdiqlangan natijalar mavjud emas")}
            </span>
          </p>
          {mastery.status === "confirmed" && (
            <progress
              max={pilot.lessons.length}
              value={mastery.count}
              aria-label={t("Verified mastery", "Tasdiqlangan o‘zlashtirish")}
            />
          )}
        </aside>
      </section>
      <section className="lv2-outline">
        <h2>{t("What you’ll learn", "Nimalarni o‘rganasiz")}</h2>
        <p>
          {t(
            "Entry knowledge: basic selectors, box widths and source order.",
            "Kirish bilimi: asosiy selektorlar, element kengligi va kod tartibi.",
          )}
        </p>
        {pilot.lessons.map((lesson) => (
          <div className="lv2-outline-row" key={lesson.id}>
            <div>
              <strong>{lesson.title[locale]}</strong>
              <p>{lesson.objective[locale]}</p>
              {requiredLessons(lesson).length > 0 && (
                <small>
                  {t("Requires mastery of", "Avval o‘zlashtiring")}:{" "}
                  {requiredLessons(lesson)
                    .map(({ title }) => title[locale])
                    .join(", ")}
                </small>
              )}
              {progress && (
                <p className="lv2-course-status">
                  {progress.lessonStates[lesson.id]?.mastered
                    ? t("Competency mastered", "Ko‘nikma o‘zlashtirilgan")
                    : !canStart(lesson, progress)
                      ? t("Prerequisite locked", "Oldingi dars talab qilinadi")
                      : progress.lessonStates[lesson.id]?.passed.length
                        ? t("Verified evidence", "Tasdiqlangan dalil") +
                          " · " +
                          progress.lessonStates[lesson.id]?.passed.length
                        : progress.lessonStates[lesson.id]?.state === "guided"
                          ? t("Practice completed", "Mashq bajarilgan")
                          : progress.lessonStates[lesson.id]?.state === "viewed"
                            ? t("Theory viewed", "Nazariya ko‘rilgan")
                            : t("Not started", "Boshlanmagan")}
                </p>
              )}
            </div>
            <span>
              {lesson.minutes} {t("min", "daq")}
            </span>
          </div>
        ))}
      </section>
      <section className="lv2-outline">
        <h2>{t("How you’ll demonstrate mastery", "O‘zlashtirish qanday tekshiriladi")}</h2>
        <p>
          {t(
            "Practise with the browser preview. The server checks independent and transfer evidence. Meet every critical criterion and at least 80% of the other rubric points.",
            "Brauzer ko‘rinishida mashq qiling. Server mustaqil va yangi vaziyatdagi dalillarni tekshiradi. Barcha muhim mezonlarni va qolgan ballarning kamida 80 foizini bajaring.",
          )}
        </p>
      </section>
      {projectLesson && (
        <section className="lv2-outline">
          <h2>{t("Toolbar mini-project", "Panel mini-loyihasi")}</h2>
          <p>
            {t(
              "Combine cascade, wrapping and logical order in one practice artifact. Module completion and XP are unavailable for the project.",
              "Kaskad, qatorga o‘tish va mantiqiy tartibni bitta mashqda birlashtiring. Loyiha modul yakuni yoki XP bermaydi.",
            )}
          </p>
          {projectReady ? (
            <Link
              to="/learn/courses/$courseId/lessons/$lessonId"
              params={{ courseId: pilot.course.id, lessonId: projectLesson.id }}
              search={{ release: pilot.id, edition: studyEdition, section: "project" }}
            >
              {t("Open project", "Loyihani ochish")}
            </Link>
          ) : (
            <p className="lv2-course-status">
              {t("Master both lessons first", "Avval ikkala darsni o‘zlashtiring")}
            </p>
          )}
        </section>
      )}
    </div>
  );
}
