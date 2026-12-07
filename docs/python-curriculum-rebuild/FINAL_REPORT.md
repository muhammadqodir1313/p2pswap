# python-curriculum-rebuild — final report

Date: 6 December 2026. Nothing was committed, pushed or deployed. Only the local emulators,
synthetic fixtures and installed Chrome were used. Production Firebase, Firestore Rules,
authentication, financial logic and the Demo Day data were not touched. No external execution
provider, paid service or Figma work was used.

## Result

The Python Beginner study course (`python-beginner-study`) is rebuilt as a practice-first course:
every lesson now has Learn content, a common-mistake note, a knowledge check and an independent
coding challenge with formative public tests run by the existing sandboxed browser runner.

| | Before | After |
|---|---|---|
| Modules | 5 | **12** |
| Lessons | 20 | **65** (20 V1 kept + 45 new) |
| Coding challenges with public tests | 3 lessons (`py-variables`, `py-convert`, `py-arithmetic`) | **65 lessons** |
| Public test cases | 7 | **174** (30 function checks) |
| Knowledge-check items (practice + transfer) | 24 | **104** (predict 52, choose 32, complete 11, repair 9) |
| Mini-projects | 1 (`py-project`) | **11** (`py-project`, `py-guess` + 9 `proj-*`) |
| Worked examples with verified output | 4 | **65** |
| Estimated study time | ≈ 4 h | ≈ 11.6 h (698 min) |

The indicative 122 lessons were treated as a quality target, not a quota (see KNOWN_LIMITATIONS for
uncovered topics). The full module and lesson list is in [CURRICULUM_MAP.md](CURRICULUM_MAP.md).

### Modules

1. Python fundamentals · 2. Variables and data types · 3. Operators and expressions · 4. Conditions ·
5. Loops (with the guessing-game project) · 6. Strings · 7. Lists and tuples (+ quiz app) ·
8. Dictionaries and sets (+ expense tracker, word frequency) · 9. Functions (+ temperature
converter, grade analyzer) · 10. Error handling (+ shopping basket) · 11. OOP (+ contact manager,
inventory simulation) · 12. Capstone projects (book-loan report, hotel booking).

### Lesson anatomy (as shipped)

- **Learn:** objective, explanation, worked example with its verified output, common mistake, summary.
- **Try it (knowledge check):** guided practice item plus a transfer item where available
  (predict / complete / repair / choose), two-step hint ladder, formative recovery of missed items.
- **Code:** challenge brief, acceptance criteria, starter code, progressive free code hints, the
  reference solution after the last hint, Run / Stop / Reset, public tests (typical, boundary,
  empty and error cases; function checks where safe). Projects add goal, milestones and
  improvement ideas.
- **Completion:** existing "Practice complete · 0 XP" and next-lesson flow; formative vs verified
  wording unchanged.

## Progress and release compatibility

- All 20 V1 lesson ids and their relative order are unchanged (unit-tested). Local progress (a list
  of practised ids in `python-beginner-study-r1`) stays valid; nothing is reset or migrated.
- The published V1 release `python-fundamentals-v1`, server answer keys and the XP curriculum are
  untouched: `pythonModules` is reused read-only, new content lives in
  `src/features/learning/content/python-course/`.
- Resume points to the first unpractised lesson, which may now be a new lesson (documented).

## Runner fixes

- **Per-run isolation:** after boot the worker snapshots `sys.modules`, module attributes,
  `sys.path` and the recursion limit; every run (Run and each test) restores them first. A failed
  restore marks the sandbox fatal (fresh sandbox next run). Verified in the browser: changed
  `builtins.len`, `json.dumps`, `sys` attributes, imported modules and `sys.path` do not leak.
- **Function checks:** a test may carry `after` code, run after the program in the same namespace;
  only output after an in-band marker is compared. Bounded to `maxPublicTests = 8` per batch.
- **Stale console:** running tests clears previous output and result; status reads "Testlar
  tugadi…".
- **Accessibility:** the console is now `role="log"` (`aria-live="off"`), fixing an Axe
  `aria-prohibited-attr` failure when the console is empty.
- Unchanged: lazy loading, SHA-256 integrity check (fails closed), sandboxed opaque-origin iframe
  with `connect-src 'none'`, CSP, deadlines, cancellation, memory and output limits.

## Security and reward boundaries

Browser execution and test results are formative and client-reported: **0 XP, 0 gems, no
mastery, no receipts**, nothing stored or sent (asserted in the browser: no write or reward
Function call, no request leaves the machine). Trusted grading not activated; runner gates
unchanged; Session/PeerPoints settlement/Premium/Pro untouched.

## Verification

| Check | Result |
|---|---|
| `npm run typecheck` | pass |
| `npm run lint` (repo) | 0 errors (13 pre-existing warnings in unrelated files) |
| `npm run test:unit` | **357/357** |
| `test/python-curriculum.unit.test.mjs` | ids, order, prerequisites, bilingual completeness, ≤ 8 cases; **all 65 reference solutions pass in Pyodide, every starter fails, all 65 example outputs match** |
| `npm run build` | pass |
| Profile `runner`: `learning-runner.browser.mjs` | pass, 24 checks (final run: cold 2.4 s, warm 56–67 ms, timeout 5.45 s, cancel 36 ms) |
| Profile `runner`: `python-curriculum.browser.mjs` | pass, 16 checks: outline 12/65 in order, Learn, knowledge check, 8 sampled challenges (starter fails, reference passes through the real runner, hint ladder, solution reveal), Axe 0, no rewards/remote requests, Journey 1440/768/390 |
| Profile `crafted` (5 suites: learning-v2, journey-polish, learning-interactive, learning-v2-3d, refinement-performance) | pass |
| Profile `rebuild` | pass (overflow 320–1920, dark mobile, draft isolation) |
| Profile `legacy-python` | pass |

Updated suites (counts 5→12 modules, 20→65 lessons, `py-project` moved to the capstone module,
editor now opens with starter code): `learning-rebuild`, `learning-interactive`, `journey-polish`,
`learning-python-study`, `learning-runner`.

All profiles were re-run after the last code change (rebuild, then runner, crafted and legacy-python): all pass.

Evidence: `evidence/runner-profile/` (screenshots, logs, summaries), `evidence/rebuild-profile/`.
No physical Android device was used; 390 px is viewport emulation.

## Changed files

New:
- `src/features/learning/content/course/types.ts` — language-independent course types.
- `src/features/learning/content/python-course/{course,legacy,lessons-a,lessons-b,lessons-c,projects}.ts`.
- `test/python-curriculum.unit.test.mjs`, `e2e/python-curriculum.browser.mjs`.

Modified:
- `src/features/learning/v2/PythonStudy.tsx` (course lessons, mistake, example output, questions,
  project milestones/improvements), `PythonEditor.tsx` (challenge, criteria, starter, hints,
  solution), `PythonJourney.tsx` (12 modules, chapter art), `python-recovery.ts` (exports
  `pythonTransfer`), `learning-rebuild.css` (challenge styles, editor grid column).
- Runner: `sandbox/python.worker.js`, `session.ts`, `public-tests.ts`, `useCodeRunner.ts`,
  `CodeRunner.tsx`, `copy.ts`.
- `scripts/learning-demo/profiles.mjs` (curriculum suite in the runner profile).
- Tests: `test/learning-runner-tests.unit.test.mjs`, the e2e suites listed above.

Removed: `src/features/learning/v2/python-public-tests.ts` (superseded by course challenges;
created in the previous task, never committed).

## Local demo

PowerShell, from the checkout (synthetic emulator data only):

```powershell
$env:VITE_LEARNING_V2="true"; $env:VITE_LEARNING_XP="true"; $env:VITE_LEARNING_JOURNEY="true"; $env:VITE_LEARNING_INTERACTIVE="true"; $env:VITE_LEARNING_RUNNER="true"; npm.cmd run demo:learning
```

Then open Learn → Python → a lesson → **Kod yozish**. Re-run the verification with
`node scripts/learning-demo/verify-profiles.mjs runner crafted rebuild legacy-python` (runtime
variables as in `docs/LEARNING_DEMO_RUNBOOK.md`).

## Recommendations

See [UNIVERSAL_JOURNEY.md](UNIVERSAL_JOURNEY.md) for how C++, HTML/CSS, SQL, Design and other
courses can adopt the course model, and for the Trusted Grading path (server-side isolated
execution, hidden tests, server-issued receipts) — none of which was activated.
