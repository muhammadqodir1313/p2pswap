# Universal Journey: SQL pilot — final report

Task: `universal-journey-sql-pilot` (6 December 2026). Local emulator pilot only. Nothing was committed, pushed or deployed. No Rules, Auth, backend, finance or dependency changes.

## 1. Python practice memory

**Cause.** In `PythonWorkspace`, the Learn, Practice and Code panes are rendered conditionally, and the desktop split and mobile stack are separate trees. Switching tabs or crossing the 1024px breakpoint unmounted `OrderingActivity` and `RunnableSnippet`, which held their state locally.

**Fix.**
- `course-ui/activity-store.ts` + `ActivityMemory.tsx` + `use-activity-state.ts`: an in-memory store that lives as long as one lesson workspace is mounted. Keys are `learner : course : lesson : activity`. Nothing is written to the device.
  - The workspace is already keyed by lesson, and the page by learner scope. Opening another lesson or switching accounts therefore starts clean.
- Ordering keeps its line order together with the verdict for that order.
  - Moving a line clears the verdict.
  - A previously correct order can be edited and checked again.
  - Reset restores the seeded scramble.
- Debugging keeps the edited text, the hint and the last verdict for that exact source.
  - Editing hides stale output, and Run is no longer locked after a fix.
  - Restore puts back the broken program.
- The challenge draft (`openDraft`, localStorage) is unchanged and separate.

## 2. SQL pilot

**Path traced before editing.**
- Catalog (`/learn/catalog`, V2) listed SQL as "planned". The published course was reachable only through the V1 catalog.
- `/learn/paths/sql-foundations` → `LearningPath` → `LearningJourney` (older path Journey).
- `/learn/courses/sql-fundamentals/lessons/<id>` → `LearningLesson` → `ImmersiveLesson`, behind `VITE_LEARNING_WORKSPACE` → `ProgrammingLab` → `SqlPractice` (sql.js worker).
- Progress: `useCourseEnrollment("sql-fundamentals-v1")`. Each of the 15 lessons has a required, server-verified check, `<lesson>-check`.
- Resume: `nextRequired`, used through `deriveJourney`.
- No prerequisites: course `prerequisites: []`, and lessons have none.

**Selected module: `relational-data`** (first pilot). **Extended on 6 December 2026** at the founder's request with `reading-data` (`sql-select`, `sql-where`, `sql-order-limit`) and then `aggregation` (`sql-conditions`, `sql-aggregate`, `sql-group-having`).
- Its lessons are `sql-databases`, `sql-rows-columns` and `sql-keys` (9 + 9 + 10 min).
- It is the first beginner module, so a fresh learner's Resume lands inside the pilot.
- The remaining two modules (`relationships`, `query-project`) render as plain links to their existing lesson routes. Each extension was a one-line change to `mapModules`; no content, route or progress code changed.

**Learner click path (verified):**
1. Catalog → "SQL asoslari" card → "O‘quv yo‘lini ochish".
2. `/learn/paths/sql-foundations` → Crafted Journey. The current lesson is marked "Boshlash" / `aria-current="step"`.
3. Tap or Enter on a node opens a compact preview: kind, authored duration, title, one-sentence objective, status and "Darsni boshlash".
4. → `/learn/courses/sql-fundamentals/lessons/sql-rows-columns`, the existing lesson and workspace.
5. "Kod muharriri" → "So‘rovni bajarish" runs `SELECT title, shelf FROM books;` and shows 4 rows: Clay/crafts, Beam/crafts, Atlas/maps, Fern/plants.
6. "O‘quv yo‘liga qaytish" (existing link, `?current=sql-fundamentals-v1:sql-rows-columns`) → the Journey with that node focused.

The SQL course page also links to the same Journey ("O‘quv yo‘li").

**Unchanged:** lesson ids, release `sql-fundamentals-v1`, revision ids, routes, deep links and enrollment/verification semantics.

## 3. SQL execution and progress

| Capability | Today |
|---|---|
| Run a query | Yes. `SqlPractice` runs a whitelisted read-only SELECT grammar (`sql-query.ts`) in a sql.js worker against the synthetic `books`/`loans` tables, with a heap limit and timeouts. Requires `VITE_LEARNING_WORKSPACE`. |
| Evaluate a query result | **No.** Rows are displayed only. No SQL grader exists, and none was added. |
| Lesson progress | The server-verified multiple-choice check per lesson ("Tasdiqlash testi"), unchanged. |
| Examples in the pilot module | `sql-databases` and `sql-rows-columns` author tables, and `sql-keys` authors DDL. The workspace therefore starts every pilot lesson with its existing `SELECT title, shelf FROM books;` starter. |

Running a query or a practice activity awards 0 XP and 0 gems and changes no progress. The suite asserts that no `submit|begin|enroll|mark|cancel|award|reconcile|repair` Function is called. The Journey loads neither Pyodide nor the SQL worker, which is asserted against network requests.

## 4. What Python and SQL share

| Shared (`src/features/learning/course-ui/`) | Course-specific |
|---|---|
| `CraftedJourney`: course card, progress bar, Resume, module navigation, outline toggle, per-module sections | Python: `PythonJourney` builds entries from device-local practice (`practiced` → `practiced` state) |
| `JourneyNode`: node face, badges, number, cue, label, preview popover (Escape, light dismiss) | SQL: `journey-pilot/CourseJourney` builds entries from catalog release + authored `sql.ts` + `useJourneyProgress` (`verified` state) |
| `JourneyLessonPath` + `JourneyConnectors`: measured SVG connectors | Python module art (`chapterArt`), kind labels, lock rule for `py-project` |
| `journey-entry.ts`: entry type, kind icons, path shift, `firstSentence` | SQL kind labels (concept / SQL code), i18n keys from the existing path Journey |
| `lesson-kind.ts`: states, with `verified` added | Lesson workspaces (`PythonWorkspace` vs `ImmersiveLesson`) |
| `ActivityMemory`: unfinished activity state | |

`persistence/journey-progress.ts` (`useJourneyProgress`) was extracted from `LearningJourney` and is now used by both the older path Journey and the pilot. There is no second curriculum registry: `journey-pilot/pilots.ts` only lists which path opens in the Crafted Journey and which modules are drawn.

**Flag:** `VITE_LEARNING_SQL_JOURNEY` defaults to on when the Crafted Journey is on; set it to `"false"` to roll back to the existing path page. It is DEV-only, and the production build contains no pilot code (checked in the build output).

## 5. Verification

| Check | Result |
|---|---|
| `npm run typecheck` | exit 0 |
| `npm run lint` | 0 errors. 13 warnings, all pre-existing in untouched files. |
| `npm run test:unit` | 363/363 (360 baseline + 3 new in `test/activity-memory.unit.test.mjs`) |
| `npm run build` | exit 0 |
| Profile `sql-pilot` (new: `e2e/universal-journey-sql-pilot.browser.mjs`) | pass, 17 checks (see below) |
| Regression profiles: polish, crafted, rebuild, runner, legacy-python, journey, expansion | all pass (section 5a) |

Checks in the new suite, all against the real app with emulators and synthetic accounts, Chrome sandbox on and no video:
- Ordering: the partial order and its verdict survive Learn/Code/Practice switches; a correct order can be edited and checked again; Reset restores the scramble.
- Debugging: edited text, hint and verdict survive switches; editing hides stale output; re-run; restore.
- Lesson switch (Next → Previous lesson) starts clean. Account switch in the same tab: the second learner sees the starting state, and no practice keys are found in localStorage.
- Mobile: 390 portrait → 844×390 landscape → 1024 split → portrait keeps both activities.
- Catalog → SQL Journey: 9 map nodes in three modules and 6 list links. A `reading-data` node opens `sql-select` from its preview; a list link opens `sql-relationships`. Preview content and size (≤ 280×260). Enter opens, Escape closes, focus stays on the node.
- Connectors (3 nodes per module, all three modules) join node centres and stay inside the map at 1920, 1440, 1024, 768, 390 and 320 px, with no horizontal overflow. Also checked in dark theme.
- Axe (WCAG 2.2 AA tags) is clean in light and dark. The outline view works. Reduced motion stops the cue animation.
- The SELECT returns the 4 synthetic rows; no write Function is called; no Pyodide.
- Back to the Journey with the lesson focused. A link and a direct URL to lessons outside the pilot both open. A deep link focuses a node.
- Returning learner (2 lessons verified through the existing callables): verified nodes, Resume → `sql-keys`, "15 ta darsdan 2 tasi tasdiqlangan". The course page reaches the Journey.
- Mobile: tapping a node opens the preview, then the lesson. The bottom navigation is visible.
- Zero remote requests and no page errors.

### 5a. Regression profiles

One `verify-profiles` run covered `sql-pilot polish crafted rebuild runner legacy-python journey expansion`:

| Profile | Suites | Result |
|---|---|---|
| sql-pilot | universal-journey-sql-pilot | 0 |
| polish | python-learning-polish, python-curriculum | 0 |
| crafted | learning-v2, journey-polish, learning-interactive, learning-v2-3d, learning-v2-refinement-performance | 0 |
| rebuild | learning-rebuild | 1, then 0 on rerun |
| runner | learning-runner, python-curriculum | 0 |
| legacy-python | learning-python-study | 0 |
| journey | learning-journey, learning-journey-3d (older path Journey, now on `useJourneyProgress`) | 0 |
| expansion | learning-expansion (SQL path page with the pilot off) | 0 |

The first `rebuild` attempt never reached its suite. The runner stopped with "Learning loopback stack unavailable" (dev server start timeout, host at 79.6% committed memory). A separate rerun of `rebuild` passed. No existing assertion was changed or removed; the one new suite is additive. `npm --prefix functions test` was not run, because Functions were not changed.

## 6. Screenshots (`evidence/`, gitignored PNGs)

- `sql-catalog.png`: catalog entry
- `sql-journey-1440.png`, `sql-journey-1440-preview.png`, `sql-journey-1440-dark.png`, `sql-journey-outline.png`
- `sql-journey-1920.png`, `-1024`, `-768`, `-390`, `-320`, `sql-journey-390-preview.png`
- `sql-journey-returning.png`: verified nodes and Resume
- `sql-lesson-workspace-select.png`: the SELECT and its rows; `sql-lesson-390.png`
- `python-ordering-recheck.png`, `python-debug-recheck.png`, `python-mobile-after-rotation.png`

## 7. Demo (Windows PowerShell)

```powershell
$env:VITE_LEARNING_V2="true"; $env:VITE_LEARNING_XP="true"; $env:VITE_LEARNING_JOURNEY="true"; $env:VITE_LEARNING_INTERACTIVE="true"; $env:VITE_LEARNING_RUNNER="true"; $env:VITE_LEARNING_WORKSPACE="true"; npm.cmd run demo:learning
```

These are the flags of the verified `sql-pilot` profile, passed to the same launcher (`launch.mjs`). The profile ran it in `Verify` mode.

**Checked on 6 December 2026:** the same flags with `node scripts/learning-demo/launch.mjs Smoke` exited 0. Smoke runs the Demo session headless, without a Chrome window. It verified sign-in, the Learning catalog and progress, the immersive lesson and the V2 pilot catalog, then closed the emulators. The Vite log shows `Error: aborted` lines from browser disconnects; earlier runs show the same count. The interactive `Demo` window itself was not opened. Open "O‘rganish" → the SQL card.

## 8. Smallest next step

`reading-data` and `aggregation` were added this way on 6 December 2026. After each change the `sql-pilot` and `expansion` profiles exited 0; typecheck and lint passed and unit tests were 363/363. The next module (`relationships`) needs the same: add its id to `journeyPilots["sql-foundations"].mapModules` in `src/features/learning/journey-pilot/pilots.ts`, then extend the expected node, connector and list counts in the browser suite.

## 9. Limitations

- Desktop Chrome with mobile emulation only. No physical device and no manual screen-reader pass.
- Practice memory lasts one workspace visit by design. A reload or another lesson starts clean. The challenge draft remains the only persisted text.
- The account-switch check signs out and signs in, which reloads the app. It proves no cross-learner leak through storage or React state, not a same-render account swap.
- SQL query results are not evaluated. Lesson progress still comes only from the server-verified check.
- Pilot lessons author tables or DDL rather than a SELECT, so the workspace opens with the generic SELECT starter.
- After arriving from the catalog, the page heading receives programmatic focus and shows its focus ring. This is the same pattern as the existing Learning pages.
- The V2 catalog shows the SQL card only while the pilot flag is on; otherwise SQL stays "planned" as before.
