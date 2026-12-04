# Verification and changed files

## Test results

| Check | Result |
| --- | --- |
| `npm.cmd run typecheck` and scoped ESLint | Passed for the application, E2E project and changed code. An intermediate typecheck caught an explicit-undefined prop mismatch, corrected before the final run. |
| `test/learning-python-study.unit.test.mjs` | Three passing tests for original coverage, question ordering, review rotation, completion and invalid draft records. |
| `e2e/learning-interactive.browser.mjs` | Authenticated, contained Chrome. Five chapters, 20 nodes, eight widths, keyboard module jump, local review resumption, disabled Run, Uzbek dark workspace, scoped axe, account switch and zero reward calls. |
| `e2e/learning-rebuild.browser.mjs` with Interactive disabled | One passing end-to-end test of the prior presentation, saved drafts, existing accessibility and responsive checks, and account switch. |
| `test/learning-xp-v2.http.mjs` | Three passing emulator tests, including retry safety and erasure. |
| `test/learning-v2.http.mjs` | Three passing emulator tests for the existing trusted flow. |
| `test/learning-rules.test.mjs` | Two passing Learning rules tests. |
| `npm.cmd run build` | Production build passed. Interactive code markers were absent from the client assets. |

The first browser attempt reached the workspace and then failed because axe required explicitly creating a Playwright browser context. The suite passed after using `browser.newContext()`. See [evidence](evidence/) for the packaged, synthetic runs.

## Changed files

- `src/features/learning/v2/PythonJourney.tsx` and `learning-rebuild.css` add the continuous path and chapter controls.
- `src/features/learning/v2/PythonStudy.tsx` and `python-recovery.ts` add the formative sequence, review queue, finish and new practice items.
- `src/features/learning/v2/PythonEditor.tsx` adds the empty output state, expected examples and manual project cases.
- `src/features/learning/preview.ts`, `scripts/learning-demo/launch.mjs` and `scripts/learning-demo/runner.cjs` wire the local opt-in and the test.
- `test/learning-python-study.unit.test.mjs` and `e2e/learning-interactive.browser.mjs` exercise the new flow.
- This folder, the Learning roadmap and the general demo runbook record the preview and qualification limits.
