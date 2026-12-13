# C.2 implementation report

Python is an available course in the local Learning V2 refined catalog. The route `/learn/courses/python-beginner-study` is a formative study edition and reuses the original published Python source. Original Python routes and signed scoring remain available under their existing gates and release identifiers. The pilot’s V2 course, Journey, Workspace, and Policy 2 paths keep their existing contracts.

## Curriculum

| Module | Existing lessons reused with new original formative checks |
| --- | --- |
| Getting started | What Python does, Print and basic syntax, Variables and reassignment, Data types |
| Input and data | `py-input`, `py-convert`, `py-arithmetic`, `py-format` |
| Decisions | `py-compare`, `py-boolean`, `py-branch`, `py-decisions` |
| Loops and collections | `py-for`, `py-while`, `py-lists`, `py-dictionaries` |
| Building programs | `py-functions`, `py-returns`, `py-combine`, `py-project` |

All 20 checks have original examples, two ordered bilingual hints and feedback. Exercises vary between predicting output, filling code, repairing syntax or logic, and choosing an interpretation. Every lesson adds an editable scratch area with an explicit unavailable-run state. The book-loan report extends an existing original project with ordered construction steps and a manual boundary checklist. The scratch area is page-local. Only a compact set of practiced lesson IDs is persisted via the existing owner/generation-scoped draft store. Opening or reviewing a lesson cannot create a signed attempt or XP event.

## Changed surfaces

- `src/features/learning/v2/LearningV2.tsx` adds the searchable Python entry.
- `src/features/learning/v2/PythonStudy.tsx`, `python-study.css`, `python-study-id.ts` and `python-practice.ts` implement the presentation and exercises.
- `src/routes/learn.courses.$courseId.index.tsx` and `src/routes/learn.courses.$courseId.lessons.$lessonId.tsx` connect the existing route entry points and preserve original release URLs.
- `scripts/learning-demo/runner.cjs` and `docs/LEARNING_DEMO_RUNBOOK.md` register and describe the selected browser check.
- `test/learning-python-study.unit.test.mjs` and `e2e/learning-python-study.browser.mjs` cover content integrity and the authenticated formative workflow.
- Reports and local review evidence are under `docs/learning-v2/`.

The study edition renders under the established DEV-only emulator and refinement flags. No new dependency, backend schema, Firebase configuration, award policy, or execution service was introduced.

[Offline reviewer gallery](C2_REVIEWER.html) uses synthetic screenshots and local assets. It has no script, form submission, service connection or progress store.

## Evidence index

[Baseline](C2_BASELINE_AUDIT.md) · [Skill audit](C2_SKILL_AUDIT.md) · [Coddy audit](C2_CODDY_UX_AUDIT.md) · [Tests](C2_TEST_REPORT.md) · [Performance](C2_PERFORMANCE_REPORT.md) · [Limits](C2_KNOWN_LIMITATIONS.md)

Changes also include `e2e/learning-v2-3d.browser.mjs` for repeated WebGL sampling and viewport stabilization. Evidence files are `browser-results.json`, `chrome-containment.json`, `loopback-ownership.json`, `timings.json`, `journey-v2-webgl.json`, `catalog.png`, `challenge.png`, `course.png`, `feedback.png`, `hints.png`, `journey-v2-3d.png`, `journey-v2-outline.png`, `mobile-uz.png`, `project.png` and `theory.png`.

**Status: PARTIAL.** The local formative course is ready to review. Secure runner and authoritative scoring remain blocked, and new Python routes lack a matched historical performance baseline. Production remains outside this phase.
