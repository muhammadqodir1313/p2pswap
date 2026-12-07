import assert from "node:assert/strict";
import { test } from "node:test";
import { createRequire } from "node:module";
import path from "node:path";
import { pythonModules } from "../src/features/learning/content/expanded/python.ts";
import {
  courseLessonIds,
  courseLessons,
  courseQuestions,
  pythonCourse,
} from "../src/features/learning/content/python-course/course.ts";
import {
  checkMarker,
  judgeTest,
  maxPublicTests,
  normalizeOutput,
} from "../src/features/learning/runner/public-tests.ts";

const legacyIds = pythonModules.flatMap(({ lessons }) => lessons).map(({ id }) => id);
const filled = (pair) =>
  Array.isArray(pair) && pair.length === 2 && pair.every((text) => text.trim().length > 0);

test("course keeps every V1 lesson id, in the original relative order", () => {
  assert.equal(pythonCourse.id, "python-beginner-study");
  assert.equal(pythonCourse.modules.length, 12);
  assert.deepEqual(
    courseLessonIds.filter((id) => legacyIds.includes(id)),
    legacyIds,
  );
  assert.equal(new Set(courseLessonIds).size, courseLessonIds.length, "ids are unique");
  assert.equal(new Set(pythonCourse.modules.map(({ id }) => id)).size, 12);
});

test("prerequisites exist and come earlier in the course", () => {
  courseLessons.forEach((lesson, index) => {
    for (const id of lesson.requires ?? []) {
      const at = courseLessonIds.indexOf(id);
      assert.ok(at >= 0, `${lesson.id} requires unknown ${id}`);
      assert.ok(at < index, `${lesson.id} requires ${id}, which comes later`);
    }
  });
});

test("every lesson is complete in Uzbek and English", () => {
  for (const module of pythonCourse.modules) {
    assert.ok(filled(module.title) && filled(module.goal), module.id);
    assert.ok(module.lessons.length > 0, module.id);
  }
  for (const lesson of courseLessons) {
    for (const key of ["title", "objective", "explanation", "summary", "mistake"])
      assert.ok(filled(lesson[key]), `${lesson.id}.${key}`);
    assert.ok(filled(lesson.example.caption), `${lesson.id}.example`);
    assert.ok(lesson.minutes > 0 && lesson.minutes <= 30, `${lesson.id}.minutes`);
    const questions = courseQuestions(lesson.id);
    assert.ok(questions.length >= 1, `${lesson.id} has a knowledge check`);
    for (const { question } of questions) {
      assert.ok(filled(question.prompt) && filled(question.feedback), lesson.id);
      assert.ok(question.answers.length > 0 && question.hints.length === 2, lesson.id);
      question.hints.forEach((hint) => assert.ok(filled(hint), lesson.id));
      if (question.choices)
        for (const answer of question.answers)
          assert.ok(question.choices.includes(answer), `${lesson.id}: ${answer} is a choice`);
    }
    if (lesson.project) {
      assert.ok(filled(lesson.project.goal), lesson.id);
      assert.ok(lesson.project.milestones.length >= 3, lesson.id);
      lesson.project.milestones.forEach((step) => assert.ok(filled(step), lesson.id));
      lesson.project.improvements.forEach((step) => assert.ok(filled(step), lesson.id));
    }
  }
});

test("every lesson has a bounded, bilingual coding challenge", () => {
  for (const lesson of courseLessons) {
    const challenge = lesson.challenge;
    assert.ok(challenge, `${lesson.id} has a challenge`);
    assert.ok(filled(challenge.brief), lesson.id);
    assert.ok(challenge.criteria.length > 0 && challenge.criteria.every(filled), lesson.id);
    assert.ok(challenge.hints.length >= 2 && challenge.hints.every(filled), lesson.id);
    assert.ok(challenge.cases.length >= 1, lesson.id);
    assert.ok(challenge.cases.length <= maxPublicTests, `${lesson.id}: at most ${maxPublicTests}`);
    for (const item of challenge.cases)
      assert.equal(item.expected, normalizeOutput(item.expected), `${lesson.id}: normalised`);
  }
  const ids = new Set(courseLessonIds.filter((id) => id.startsWith("proj-")));
  assert.equal(ids.size, 9);
});

test("judgeTest compares only the function-check output after the marker", () => {
  const result = (text) => ({
    status: "ok",
    chunks: [{ stream: "stdout", text }],
    truncated: false,
    durationMs: 1,
  });
  const check = { stdin: "", expected: "5", after: "print(f())" };
  assert.equal(judgeTest(check, result("noise\n" + checkMarker + "5\n")).passed, true);
  assert.equal(judgeTest(check, result("5\n")).passed, false, "missing marker never passes");
  const plain = { stdin: "", expected: "hi" };
  assert.equal(judgeTest(plain, result("hi\n" + checkMarker + "extra")).passed, true);
});

// Runs every reference solution, starter and worked example in Pyodide under Node. Each case runs
// in a fresh namespace, mirroring the browser runner (which also resets module state per run).
const require = createRequire(import.meta.url);
const pyodideDir = path.dirname(require.resolve("pyodide/package.json"));

test("reference solutions pass, starters fail, examples print their documented output", async () => {
  const { loadPyodide } = await import("pyodide");
  const pyodide = await loadPyodide({ indexURL: pyodideDir + path.sep });
  const harness = pyodide.runPython(`
import builtins, io, sys
def run(code, stdin, after):
    out = io.StringIO()
    old_out, old_in = sys.stdout, sys.stdin
    sys.stdout, sys.stdin = out, io.StringIO(stdin)
    ns = {"__name__": "__main__", "input": lambda prompt="": builtins.input()}
    error = ""
    try:
        exec(compile(code, "main.py", "exec"), ns)
        if after:
            out.write("\\x1ePS-CHECK\\x1e\\n")
            exec(compile(after, "<check>", "exec"), ns)
    except BaseException as e:
        error = type(e).__name__ + ": " + str(e)
    finally:
        sys.stdout, sys.stdin = old_out, old_in
    return [out.getvalue(), error]
run
`);
  const run = (code, stdin = "", after = "") => {
    const proxy = harness(code, stdin, after);
    const [stdout, error] = proxy.toJs();
    proxy.destroy();
    const chunks = [{ stream: "stdout", text: stdout }];
    return {
      status: error ? "error" : "ok",
      chunks,
      truncated: false,
      error,
      durationMs: 0,
      stdout,
    };
  };
  const failures = [];
  for (const lesson of courseLessons) {
    const { challenge } = lesson;
    if (lesson.exampleOutput !== undefined && "source" in lesson.example) {
      const result = run(lesson.example.source);
      const actual = normalizeOutput(result.stdout);
      if (result.status !== "ok" || actual !== normalizeOutput(lesson.exampleOutput))
        failures.push(`${lesson.id} example: ${JSON.stringify(actual)} ${result.error}`);
    }
    if (!challenge) continue;
    let starterFailed = false;
    for (const [index, item] of challenge.cases.entries()) {
      const outcome = judgeTest(item, run(challenge.solution, item.stdin, item.after));
      if (!outcome.passed)
        failures.push(`${lesson.id} case ${index + 1}: ${JSON.stringify(outcome.actual)}`);
      if (!judgeTest(item, run(challenge.starter, item.stdin, item.after)).passed)
        starterFailed = true;
    }
    if (!starterFailed) failures.push(`${lesson.id}: starter already passes every test`);
  }
  // Ordering: exactly one arrangement of the lines prints the documented output.
  const permutations = (items) =>
    items.length <= 1
      ? [items]
      : items.flatMap((item, index) =>
          permutations([...items.slice(0, index), ...items.slice(index + 1)]).map((rest) => [
            item,
            ...rest,
          ]),
        );
  let orderingCount = 0;
  let debugCount = 0;
  for (const lesson of courseLessons) {
    if (lesson.ordering) {
      orderingCount += 1;
      const { lines, output } = lesson.ordering;
      const working = permutations(lines.map((_, index) => index)).filter((order) => {
        const result = run(order.map((index) => lines[index]).join("\n") + "\n");
        return result.status === "ok" && normalizeOutput(result.stdout) === output;
      });
      // Identical lines are interchangeable: compare arrangements by their text.
      const programs = new Set(
        working.map((order) => order.map((index) => lines[index]).join("\n")),
      );
      if (programs.size !== 1 || !programs.has(lines.join("\n")))
        failures.push(`${lesson.id} ordering: ${JSON.stringify([...programs])}`);
    }
    if (lesson.debug) {
      debugCount += 1;
      const { source, fixed, output } = lesson.debug;
      const broken = run(source);
      if (broken.status === "ok" && normalizeOutput(broken.stdout) === output)
        failures.push(`${lesson.id} debug: the bug does not change the output`);
      const repaired = run(fixed);
      if (repaired.status !== "ok" || normalizeOutput(repaired.stdout) !== output)
        failures.push(
          `${lesson.id} debug fix: ${JSON.stringify(repaired.stdout)} ${repaired.error}`,
        );
    }
  }
  assert.equal(orderingCount, 12, "one ordering task per module");
  assert.deepEqual(
    [...new Set(courseLessons.flatMap(({ debug }) => (debug ? [debug.bug] : [])))].sort(),
    ["condition", "indentation", "loop", "off-by-one", "return", "syntax", "variable"],
  );
  assert.ok(debugCount >= 7);
  assert.deepEqual(failures, []);
});
