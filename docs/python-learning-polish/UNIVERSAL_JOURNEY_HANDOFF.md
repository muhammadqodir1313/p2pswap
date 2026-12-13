# Universal Journey handoff — reusable pieces from `python-learning-polish`

Task: `python-learning-polish` (6 December 2026). Next task: `universal-journey`.

This file lists the components built for the Python lesson flow that can be reused by other courses. For each component it says what is already generic and what a new language or subject still needs. Nothing here has been wired to a non-Python course yet. The claims cover the code as written, not a tested second course.

## 1. Shared data model (`src/features/learning/content/course/types.ts`)

Each course is a list of `CourseModule` items, and each module contains `CourseLesson` items. A lesson may carry:

| Field | Used by | Language-specific? |
|---|---|---|
| `title`, `objective`, `explanation`, `summary`, `mistake` (`Words` = `[uz, en]`) | Journey preview, Learn view | No |
| `example` (`source` or `rows`), `exampleOutput` | Learn view, interactive example | `source` is code in the course language |
| `practice` / knowledge-check questions | Practice view | No |
| `ordering?: OrderingTask` | `OrderingActivity` | Lines are code, but the activity is generic |
| `debug?: DebugTask` with `bug: BugKind` | `RunnableSnippet mode="debug"` / `DebugPreview` | Needs a runner for the language; the preview needs none |
| `challenge` (brief, criteria, hints, starter, solution, `cases`) | `PythonEditor` + `CodeRunner` + `TestResults` | Needs a runner and a judge |
| `project` | Challenge view | No |
| `requires?: string[]` | `nodeState` → "recommended" | No |

`lessonKind()` and `nodeState()` in `course-ui/lesson-kind.ts` use authored fields only. Any course built on this model gets the same node icons and node states without extra metadata.

## 2. Components in `src/features/learning/course-ui/`

| Component | What it does | Generic today | What a new course needs |
|---|---|---|---|
| `JourneyConnectors` | Draws SVG curves between the nodes of one list. Measures its own parent, clamps each curve to that parent and re-measures on resize. | Yes. Takes any node selector and needs a `version` string. | Nothing, as long as the list is `div > ol > li > node`. |
| `lesson-kind.ts` | Node kind (theory / practice / code / order / debug / project) and state (current / available / recommended / practised / locked). | Yes. | Icons for any new kind. |
| `SplitPane` | Resizable two-pane layout. Separator role, arrow keys, Shift+arrow, Home/End, double-click reset, pointer drag. Size kept in `localStorage`. | Yes. | Its own storage key if different courses need separate sizes. |
| `useDesktop` | Media query for widths of 1024px and more. | Yes. | — |
| `OrderingActivity` + `ordering.ts` | Put code lines in order. Works with drag (pointer or touch) and with up/down buttons. Seeded shuffle that is never already solved; lines compared by text. | Yes. Works for any line-based content (SQL clauses, HTML tags, recipe steps, sentence order). | A unit check that exactly one order is correct. See `test/python-curriculum.unit.test.mjs`. |
| `RunnableSnippet` | Editable example with Run, Stop and Restore that compares its output with the expected output. Also a debug mode with a hint and a reveal. | No: it calls `useCodeRunner(language)`, which only Python supports. | A runner for the language. Without one, use `DebugPreview` or a static example. |
| `DebugPreview` | Debugging task with no execution: read the code, get a hint, compare with the fixed version. | Yes. | — |
| `debug-names.ts` | Uzbek labels for the seven bug kinds. | Mostly. The labels are programming terms. | Labels for non-programming error types such as grammar or calculation errors. |
| `TestResults` | Compact public-test results: summary, progress segments, collapsed passed cases, the first failure opened, and a plain-language reason. | Yes, for any judge that returns `TestOutcome`. | — |
| `LessonComplete` | Formative completion panel: activities, tests, reviewed mistakes, concepts and next action. Separates device-local progress from server-verified progress, and shows 0 XP. | Yes. | — |
| `course-ui.css` | Styles for all of the above. Uses `--lv2-*` and `--lr-*` tokens, includes the dark theme, honours reduced motion and has forced-colors rules. | Yes. | Motif colours per module (`data-motif` 1–4 repeat). |

`src/features/learning/runner/runner-scope.ts` provides `RunnerScope`, a lightweight context. It shares one sandbox across all runners on a page and pulls in no runtime code until a runner renders.

## 3. Per-course support

| Course type | Journey + preview | Learn / ordering / quiz | Debug | Code challenge with tests | Notes |
|---|---|---|---|---|---|
| Python | ✅ | ✅ | ✅ runs real Python | ✅ Pyodide in an isolated iframe | Formative only: 0 XP, 0 gems |
| JavaScript | ✅ | ✅ | Preview only | Partial: `javascript.worker.js` exists but has not been qualified for this flow | Do not claim execution until runner gates pass for JS |
| HTML/CSS | ✅ | ✅ (tag/rule ordering) | Preview only | Not applicable. Use a sandboxed live preview plus DOM checks; that judge is not built. | The existing HTML/CSS Journey (`JourneyMapV2`) is a separate renderer |
| SQL | ✅ | ✅ (clause ordering) | Preview only | Needs an in-browser engine (for example sql.js in the same sandbox pattern) and a result-set judge | New runner qualification required |
| C++ | ✅ | ✅ | Preview only | No browser runner. WASM toolchains are large; this would need a separate decision. | Do not claim execution |
| Non-programming (English, maths, business) | ✅ | ✅ (sentence or step ordering, quizzes) | `DebugPreview` as "find the mistake" | Not applicable | Change the `BugKind` labels to fit the subject |

## 4. Rules for whoever takes over

- Keep browser execution formative: no XP, gems, mastery or server-verified progress from client runs.
- Each new runner language needs its own qualification gates, matching `docs/learning-interactive/RUNNER_QUALIFICATION.md`.
- Keep `RunnerScope` and `RunnableSnippet` lazy. The Journey and catalogue pages must not request runtime modules; `e2e/learning-runner.browser.mjs` checks this.
- The interface stays Uzbek. Course content may be in any language.
