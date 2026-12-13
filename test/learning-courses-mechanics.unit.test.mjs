import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  checkSample,
  courseMinutes,
  lessonCount,
  upcomingCourses,
} from "../src/features/learning/content/upcoming/index.ts";
import { activityHelp } from "../src/features/learning/v2/lesson-help.ts";
import { catalog } from "../src/features/learning/content/catalog.ts";

const pilot = JSON.parse(
  readFileSync(new URL("../src/features/learning/v2/pilot.json", import.meta.url), "utf8"),
);

test("course skeletons are ordered, complete outlines with one sample each", () => {
  assert.deepEqual(
    upcomingCourses.map((course) => course.id),
    ["javascript-fundamentals", "git-terminal-fundamentals"],
  );
  const ids = new Set();
  for (const course of upcomingCourses) {
    assert.equal(course.status, "skeleton");
    assert.equal(lessonCount(course), 16);
    assert.ok(courseMinutes(course) > 100);
    for (const lesson of course.modules.flatMap((module) => module.lessons)) {
      assert.ok(!ids.has(lesson.id), "duplicate lesson id " + lesson.id);
      ids.add(lesson.id);
      assert.ok(lesson.minutes >= 8 && lesson.minutes <= 12);
      assert.ok(lesson.title[0] && lesson.title[1]);
    }
    const sample = course.sample;
    assert.ok(ids.has(sample.id), "sample belongs to the outline");
    assert.ok(sample.steps.length >= 3 && sample.steps.every(([uz, en]) => uz && en));
    assert.equal(sample.question.options.length, 3);
    assert.equal(checkSample(sample, sample.question.answer), true);
    assert.equal(checkSample(sample, (sample.question.answer + 1) % 3), false);
  }
});

test("skeletons stay out of the published, server-verified catalog", () => {
  assert.ok(catalog.success);
  const published = new Set(catalog.data.courses.map((course) => course.courseId));
  for (const course of upcomingCourses) assert.ok(!published.has(course.id));
});

test("every pilot activity has a hint ladder that never quotes an option", () => {
  for (const activity of pilot.activities) {
    const help = activityHelp[activity.id];
    assert.ok(help, "missing help for " + activity.id);
    const labels = [
      ...(activity.options ?? []),
      ...(activity.fields ?? []).flatMap((field) => field.options),
    ].flatMap((option) => [option.label.uz, option.label.en]);
    const texts = [help.hint, ...help.method].flatMap((copy) => [copy.uz, copy.en]);
    for (const label of labels.filter((value) => value.length > 6))
      assert.ok(!texts.some((text) => text.includes(label)), activity.id + " quotes " + label);
    // Mastery evidence stays independent: no walkthrough tier outside knowledge checks.
    if (activity.purpose !== "knowledge") assert.equal(help.method.length, 0);
  }
});

test("bite-sized theory splits into short paired parts", async () => {
  const { biteParts } = await import("../src/features/learning/v2/bite-parts.ts");
  const parts = biteParts({ uz: "Bir. Ikki. Uch.", en: "One. Two. Three." });
  assert.deepEqual(parts, [
    { uz: "Bir. Ikki.", en: "One. Two." },
    { uz: "Uch.", en: "Three." },
  ]);
  const uneven = { uz: "Bir. Ikki. Uch.", en: "One sentence." };
  assert.deepEqual(biteParts(uneven), [uneven]);
  for (const lesson of pilot.lessons) assert.ok(biteParts(lesson.theory).length >= 1);
});
