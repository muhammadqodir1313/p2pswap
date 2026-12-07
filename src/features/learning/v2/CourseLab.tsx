import { useState } from "react";
import { Check, CircleAlert, Clock3, FlaskConical } from "lucide-react";
import {
  checkSample,
  courseMinutes,
  lessonCount,
  upcomingCourses,
  type UpcomingCourse,
} from "../content/upcoming";
import type { Words } from "../content/expanded/types";
import { local, type Bilingual, type Locale } from "./client";
import { BiteSizedTheory } from "./LessonMechanics";
import "./lesson-mechanics.css";

const pair = ([uz, en]: Words): Bilingual => ({ uz, en });

/**
 * Course skeletons from docs/learning-courses-and-mechanics/COURSE_PLAN.md
 * (VITE_LEARNING_COURSE_LAB). Everything here is DEMO and device-only: no server call,
 * no XP, no gems and no mastery.
 */
export function CourseLab({ locale }: { locale: Locale }) {
  const t = local(locale);
  return (
    <section className="lm-course-lab" aria-labelledby="lm-course-lab-title">
      <h2 id="lm-course-lab-title">
        <FlaskConical size={20} aria-hidden="true" />{" "}
        {t("Courses in preparation", "Tayyorlanayotgan kurslar")}{" "}
        <span className="lm-demo">DEMO</span>
      </h2>
      <p className="lm-note">
        {t(
          "Outlines and one sample lesson each. Self-checks stay on this device and earn 0 XP · 0 gems.",
          "Har biri uchun reja va bitta namuna dars. O‘z-o‘zini tekshirish faqat shu qurilmada ishlaydi: 0 XP · 0 gem.",
        )}
      </p>
      {upcomingCourses.map((course) => (
        <CourseCard key={course.id} course={course} locale={locale} />
      ))}
    </section>
  );
}

function CourseCard({ course, locale }: { course: UpcomingCourse; locale: Locale }) {
  const t = local(locale);
  const i = locale === "en" ? 1 : 0;
  const sample = course.sample;
  return (
    <article aria-labelledby={course.id + "-title"}>
      <div className="lv2-meta">
        <span className="lm-demo">DEMO</span> · {lessonCount(course)} {t("lessons", "dars")} ·{" "}
        <Clock3 size={14} aria-hidden="true" /> {courseMinutes(course)} {t("min", "daq")}
      </div>
      <h3 id={course.id + "-title"}>{course.title[i]}</h3>
      <p>{course.summary[i]}</p>
      <p className="lm-note">{course.audience[i]}</p>
      <details>
        <summary>{t("Course outline", "Kurs rejasi")}</summary>
        <ol>
          {course.modules.map((module) => (
            <li key={module.id}>
              <strong>{module.title[i]}</strong>
              <ul>
                {module.lessons.map((lesson) => (
                  <li key={lesson.id}>
                    {lesson.title[i]} · {lesson.minutes} {t("min", "daq")}
                    {lesson.id === sample.id && (
                      <>
                        {" "}
                        · <em>{t("sample below", "namuna quyida")}</em>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </details>
      <details>
        <summary>
          {t("Sample lesson", "Namuna dars")}: {sample.title[i]}
        </summary>
        <p className="lv2-objective">{sample.objective[i]}</p>
        <BiteSizedTheory parts={sample.steps.map(pair)} locale={locale}>
          <figure>
            <figcaption>{sample.example.caption[i]}</figcaption>
            <pre>
              <code>{sample.example.source}</code>
            </pre>
          </figure>
          <p>
            <strong>{t("Try it", "Amaliy mashq")}:</strong> {sample.activity[i]}
          </p>
          <SelfCheck course={course} locale={locale} />
          <p>
            <strong>{t("Takeaway", "Xulosa")}:</strong> {sample.summary[i]}
          </p>
        </BiteSizedTheory>
      </details>
    </article>
  );
}

function SelfCheck({ course, locale }: { course: UpcomingCourse; locale: Locale }) {
  const t = local(locale);
  const i = locale === "en" ? 1 : 0;
  const question = course.sample.question;
  const [choice, setChoice] = useState<number>();
  const [result, setResult] = useState<boolean>();
  const [tries, setTries] = useState(0);
  return (
    <form
      className="lv2-assessment"
      onSubmit={(event) => {
        event.preventDefault();
        if (choice === undefined) return;
        setResult(checkSample(course.sample, choice));
        setTries(tries + 1);
      }}
    >
      <div className="lv2-assessment-main">
        <span className="lv2-qualifier">
          {t(
            "Device-only self-check · 0 XP · 0 gems",
            "Qurilmadagi o‘z-o‘zini tekshirish · 0 XP · 0 gem",
          )}
        </span>
        <p>{question.prompt[i]}</p>
        <fieldset disabled={result === true}>
          <legend className="sr-only">{question.prompt[i]}</legend>
          {question.options.map((option, index) => (
            <label className="lv2-answer" key={option[1]}>
              <input
                type="radio"
                name={course.id + "-check"}
                checked={choice === index}
                onChange={() => {
                  setChoice(index);
                  if (result === false) setResult(undefined);
                }}
              />{" "}
              {option[i]}
            </label>
          ))}
        </fieldset>
        {result === true && (
          <p className="lv2-feedback" data-kind="success" role="status">
            <Check size={18} aria-hidden="true" /> {question.explanation[i]}
          </p>
        )}
        {result === false && (
          <div className="lv2-feedback" data-kind="error" role="status">
            <p>
              <CircleAlert size={18} aria-hidden="true" />{" "}
              {t("Not yet. Retrying is free.", "Hali emas. Qayta urinish bepul.")}
            </p>
            <p>
              <strong>{t("Hint", "Ko‘rsatma")}:</strong> {question.hint[i]}
            </p>
          </div>
        )}
        {result !== true && (
          <button type="submit" className="lv2-button" disabled={choice === undefined}>
            {tries ? t("Check again", "Qayta tekshirish") : t("Check", "Tekshirish")}
          </button>
        )}
      </div>
    </form>
  );
}
