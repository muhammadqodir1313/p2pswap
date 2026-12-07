# python-learning-polish — final report

Date: 6 December 2026. Nothing was committed, pushed or deployed. Only the local emulators, synthetic fixtures and installed Chrome were used, with Chrome's sandbox on and video recording off. Production Firebase, Firestore Rules, authentication, financial logic, Session, PeerPoints and Premium/Pro were not touched. No external execution provider, paid service, Figma work or new research was used.

## Result

The existing Python course (`python-beginner-study`: 12 modules, 65 lessons, 174 public test cases) has a more finished learner experience. All 65 lesson ids, the test cases, practice progress (`localStorage`) and editor drafts are compatible with the previous version. No lessons were added; the course was not expanded to 122 lessons.

| Confirmed defect | Cause | Fix |
|---|---|---|
| Connectors run into the right sidebar | The runner profile has no `VITE_LEARNING_INTERACTIVE`, so the rebuild (non-crafted) Journey rendered. Its connectors were rotated `li::after` lines that overflow at row ends. The crafted Journey had no connectors at all. | New `JourneyConnectors` draws SVG curves measured from the node centres. They are clamped to their own canvas and re-measured on resize. Both Journey variants use it. |
| Plain-looking nodes | Flat number cards | 3D node face, activity icon (theory, practice, code, ordering, debugging, project), state badge (practised ✓, recommended ✦), lock icon, module accent colour |
| Too much vertical space | Every section was stacked | Compact header (module · lesson N/65), desktop split view, sticky tabs |
| Editor far below the challenge | The brief appeared twice and the example and output sat above the editor | Split pane: lesson and challenge on the left, editor and Run/Test on the right. The editor starts 300px from the top or less (asserted). |
| Mobile navigation too large | Text labels | Icon-only bar under 760px with accessible names; a second row below 400px instead of overflow |
| Long page of test results | Each case opened in full | Compact results: summary, progress segments, passed cases collapsed, first failure open, plain-language reason |

The screenshots in the reported defects came from the **runner** profile, which has no INTERACTIVE flag. They showed the rebuild Journey, not the crafted one. The cause was the implementation, not a flag misconfiguration; both renderers are fixed.

## Product changes

**Journey** (`PythonJourney.tsx`, `course-ui/JourneyConnectors.tsx`, `lesson-kind.ts`)
- Five node states: current, available, recommended (all prerequisites practised; not mastery), practised, locked. Five activity icons; 12 modules with accents and progress bars.
- Compact preview: activity type · duration, title, one-sentence goal, status, and a Start/Continue/Review link. At most 280×260 (asserted).
- "Continue learning" link, course card with module navigation, smooth module scroll (instant under reduced motion), list view kept.
- Keyboard access is unchanged (`popovertarget`, Escape returns focus).

**Lesson workspace** (`PythonWorkspace.tsx`, `SplitPane.tsx`, `PythonStudy.tsx`)
- Desktop (1024px and wider): resizable split pane. Separator role with values 30–70; arrow keys, Shift+arrow, Home/End, double-click reset. Size persists in `localStorage`. Each pane scrolls independently and the page itself does not scroll (asserted).
- Mobile: Learn / Practice / Code / Results tabs. The editor stays mounted, so the draft survives tab switches and rotation (asserted). Tests open the Results view automatically. Controls clear the emulator notice.
- Previous and next lesson buttons in the top bar.

**Activities**
- **Explore** (`RunnableSnippet mode="example"`): edit the worked example and run real Python. The result is compared with the original output; Restore brings the original code back. The challenge draft is never changed (asserted).
- **Code ordering** (`OrderingActivity`): 12 tasks, one per module. Pointer and touch drag on the grip, up/down buttons, live announcements, Check/Reset, feedback showing how many lines are already placed. A unit test confirms exactly one order is correct for each task.
- **Debugging** (`RunnableSnippet mode="debug"`): 7 tasks covering syntax, indentation, variable, off-by-one, condition, loop and return bugs. The broken program really runs, and the fix is confirmed by its output. Without the runner, `DebugPreview` is used and nothing executes.
- Sections are separated as Learn, Explore, Guided practice (quiz → ordering → debugging), Challenge and Review (the review queue of missed questions).

**Challenge and test results** (`CodeRunner.tsx`, `TestResults.tsx`)
- Run (program output) and Test (public cases) are separate; there is no Submit button. Results show a summary, progress segments, running/pending/skipped states, input / function check / expected / actual, and a "Funksiya tekshiruvi" tag. The first failure opens automatically with a reason such as "Line N differs", "N lines instead of M", "No output" or "Syntax error".
- On desktop, starting tests scrolls only the editor pane to the results.

**Feedback**: right is green, wrong is red. Each has its own sound, and the sound respects the mute switch. Every result also has an icon and text, so neither colour nor sound is needed. Animations are off under reduced motion (asserted). Reward counters are not animated.

**Completion** (`LessonComplete.tsx`): activities done, public tests passed, mistakes reviewed, concepts, recommended next lesson. Actions: Continue, Review mistakes, Return to Journey. Three sources are shown separately: practice stored on this device, public tests run in the browser, and server-verified progress ("hozircha yo‘q" for Python), with 0 XP.

## Runner

- The integrity checks, sandbox, CSP, limits, deadlines, cancellation, memory limits, lazy loading and reset are kept.
- **Residual state review.** Between runs the sandbox already restored `sys.modules`, module attributes, `sys.path` and the recursion limit. It now also restores the working directory and removes files, folders and links created under the working directory, `HOME` and `/tmp`. A new runner-suite assertion checks this. Native-extension and C-level state are not claimed to be isolated (see KNOWN_LIMITATIONS).
- **Fresh sandbox for tests.** Once learner code has run, a test batch starts in a new sandbox.
- **Shared sandbox per page** (`runner-scope.ts`). The example, debugging and challenge runners share one interpreter, so a lesson never starts two.
- **Lazy loading.** `RunnerScope` lives in a module without the runtime, and `RunnableSnippet` is lazy. The runner suite asserts that the Journey requests no runtime modules, and no `iframe[data-learning-runner]` exists on Journey or on first lesson load. The production build has no runner chunk while the flag is off.

## Verification

| Check | Result |
|---|---|
| `npm run typecheck` | 0 |
| `npm run lint` | 0 errors. 13 warnings, all pre-existing in untouched files. |
| `npm run test:unit` | **360/360** (3 new course-ui tests; the curriculum test now covers ordering uniqueness and the 7 bug kinds) |
| `npm run build` | 0 |
| Browser profiles (`verify-profiles.mjs polish runner crafted rebuild legacy-python`) | **5/5 profiles, 11/11 suites passed** |
| — polish | `python-learning-polish` (18 checks) + `python-curriculum` |
| — runner | `learning-runner` (with the new file-system check) + `python-curriculum` |
| — crafted | `journey-polish`, `learning-interactive`, `learning-v2`, `learning-v2-3d`, `learning-v2-refinement-performance` |
| — rebuild / legacy-python | `learning-rebuild` / `learning-python-study` |
| `npm --prefix functions test` | Not run. Functions were not changed in this task. |

The new suite (`e2e/python-learning-polish.browser.mjs`, profile `polish`) checks:
- connector geometry for all 12 modules at 1920, 1440, 1024, 768, 390 and 320px, and in the dark theme;
- the preview, module navigation, Resume target and list view;
- the split pane: keyboard, persistence and independent scrolling;
- Explore, the quiz (wrong → review → right), ordering (wrong → right), debugging (bug → fix);
- tests (fail with the first failure open → pass);
- Stop and timeout recovery, completion, draft persistence;
- mobile at 390, 320 and 768: tabs, no overflow, rotation, emulator notice;
- reduced motion; Axe on Journey and on the workspace;
- 0 reward or write Function calls, no remote requests, no page errors.

**Changed assertions (with reasons).** `journey-polish`: the preview now contains two `<p>` elements (goal and status) instead of none, and its size limit is 280×260 instead of 225×175. The spec requires the preview to show the objective and the status. No assertion was removed to make a test pass. Two temporary diagnostics were added to the interactive and rebuild suites while debugging and then removed.

Screenshots were reviewed by eye. Problems found that way and fixed:
- the split used only 52rem of the width;
- the split ran under the emulator notice;
- the course card showed two numbers per module;
- test results sat below the fold;
- "Natijalar" broke mid-word on mobile;
- 320px overflow from the nav, the tabs and wide `pre` grid items;
- the dark-theme chip had too little contrast.

## Performance (dev server, headless Chrome, one Windows machine)

| Metric | Before | After |
|---|---|---|
| Journey visible (rebuild suite, median of 10) | 905 ms | **422 ms** |
| Open the code view / Monaco ready (rebuild suite, median) | 915 ms | **50 ms** (editor already in the split on desktop) |
| First lesson theory visible (median) | 918 ms | 922 ms |
| Formative quiz feedback (median) | 40 ms | 113 ms ⚠ |
| Python cold first run (runner suite) | 2415 ms | 1902 ms |
| Warm run | 56–67 ms | 64–80 ms |
| Timeout recovery | 5450 / 2432 ms | 5423 / 1899 ms |
| Stop | 36 ms | 43 ms |
| Test batch, 3 cases (polish suite) | — (not measured before) | 1951 ms, including a fresh sandbox |
| Journey render on the polish route / editor ready on a direct lesson load | — | 2558 ms / 4881 ms (cold, including login state) |

⚠ Formative feedback is about 70 ms slower. After an answer the practice view now also renders ordering, debugging and completion parts. The delay is below what a learner would notice, but it is not an improvement. The fresh sandbox per test batch adds about 2 s to the first batch after a run; that is the cost of a reliable reset.

## Changed files

New:
- `src/features/learning/course-ui/`: `JourneyConnectors.tsx`, `SplitPane.tsx`, `OrderingActivity.tsx`, `ordering.ts`, `RunnableSnippet.tsx`, `DebugPreview.tsx`, `debug-names.ts`, `TestResults.tsx`, `LessonComplete.tsx`, `lesson-kind.ts`, `useDesktop.ts`, `course-ui.css`
- `src/features/learning/v2/PythonWorkspace.tsx`, `src/features/learning/runner/runner-scope.ts`
- `src/features/learning/content/python-course/activities.ts` (12 ordering and 7 debugging tasks)
- `e2e/python-learning-polish.browser.mjs`, `test/course-ui.unit.test.mjs`

Changed:
- `PythonJourney.tsx`, `PythonStudy.tsx`, `PythonEditor.tsx`
- `runner/CodeRunner.tsx`, `runner/useCodeRunner.ts`, `runner/copy.ts`, `runner/sandbox/python.worker.js`
- `content/course/types.ts`, `content/python-course/course.ts`
- `scripts/learning-demo/profiles.mjs` (`polish` profile)
- `e2e/journey-polish.browser.mjs` (preview assertions), `e2e/learning-runner.browser.mjs` (file-system reset assertion)
- `test/python-curriculum.unit.test.mjs`

## Evidence

All under `evidence/`:
- `before/`: runner-profile screenshots showing the defects (from `python-curriculum-rebuild`).
- `after/`: 27 screenshots at 320–1920px in both themes, plus `metrics.json` and `summary.json`.
- `profiles/<profile>/`: logs, exit codes and timing JSON/CSV for each suite.
- `unit-tests.log`, `lint.log`, `build.log`.

The review archive is `python-learning-polish.zip`, which is gitignored.

## Local demo

PowerShell, in the repository, with the Node 24.22.2 and Java prerequisites from `docs/LEARNING_DEMO_RUNBOOK.md`:

```powershell
$env:VITE_LEARNING_V2="true"; $env:VITE_LEARNING_XP="true"; $env:VITE_LEARNING_JOURNEY="true"; $env:VITE_LEARNING_INTERACTIVE="true"; $env:VITE_LEARNING_RUNNER="true"; npm.cmd run demo:learning
```

Open **O‘rganish → Python → O‘quv yo‘li**. Lesson `py-accumulate` (Sikllar) has every activity type: Explore, quiz, ordering, debugging, challenge and tests. Remove `VITE_LEARNING_RUNNER` to see the version without execution. The rollback is `VITE_LEARNING_REBUILD=false`, which restores the older study screen.

## Not done / follow-ups

See [KNOWN_LIMITATIONS.md](KNOWN_LIMITATIONS.md). Reusable parts for other courses are listed in [UNIVERSAL_JOURNEY_HANDOFF.md](UNIVERSAL_JOURNEY_HANDOFF.md).
