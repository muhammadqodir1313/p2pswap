# Final report: learning-courses-and-mechanics

Date: 4 December 2026. Nothing was committed, pushed or deployed. There are no backend, Rules or Auth changes.

## 1. Research

`docs/learning-platform-research/RESEARCH.md` covers:

- **Coddy:** its catalog (about 42 journeys, about 140 courses, topic courses, career paths) and its lesson loop (theory → quiz → test-checked challenge → free hints → solution → free retry → first-try bonus and streaks).
- **Six other platforms:** Codecademy, Exercism, Mimo, SoloLearn, Brilliant and DataCamp (freeCodeCamp only partially).
- **A comparison table** and **11 "rules we adopt"**, each with its rationale.

All sources are public; the doc lists their URLs. The work is clean-room: no logins, no scraping, nothing copied.

## 2. Course plan

`COURSE_PLAN.md` compares Coddy's catalog with ours and ranks seven new courses:

1. JavaScript
2. Git and terminal
3. Algorithms
4. Java
5. Data analysis
6. TypeScript
7. C#

Courses 3–7 have original module and lesson outlines with Uzbek titles.

**Implemented skeletons** (`src/features/learning/content/upcoming/`, flag `VITE_LEARNING_COURSE_LAB`):

- `javascript.ts`: JavaScript asoslari, 4 modules, 16 lessons, with the sample lesson "let va const".
- `git.ts`: Git va terminal, 4 modules, 16 lessons, with the sample lesson "git status ni o‘qish".
- `types.ts` reuses `Words`, `ModuleInventory` and `ExpansionLesson` from `content/expanded/types.ts`.
- `v2/CourseLab.tsx` adds a "Tayyorlanayotgan kurslar · DEMO" section to the V2 catalog. It shows the outline and the sample lesson in bite-sized steps, with a device-only self-check (free hint after a wrong answer, free retry, 0 XP · 0 gems).

## 3. Lesson mechanics (`VITE_LEARNING_LESSON_MECHANICS`, V2 workspace)

| Mechanic | Where | Behaviour |
| --- | --- | --- |
| Bite-sized steps | `BiteSizedTheory`, `bite-parts.ts` | Theory is revealed in parts of up to two sentences (or one section at a time in the refined edition), with progress dots and moving focus |
| Instant per-field feedback | `Assessment` in `WorkspaceV2.tsx` | After a verified check, each field shows "Bajarildi" or "Tuzatish kerak", taken from the server's per-criterion result |
| Retry that keeps correct work | `Assessment` | "Qayta urinish" clears only the fields that need work and focuses the first empty one. Always free |
| Hint ladder after a failed attempt | `HintLadder`, `lesson-help.ts` | Tier 1: common mistakes, free. Tier 2: targeted hint. Tier 3: solving method (knowledge checks only, after 2 failures). No tier states an answer, and a unit test enforces this |
| Gem wiring | `HintLadder` | With `VITE_LEARNING_GEMS`, tier 2 calls `spendLearningGems` with `kind: "hint"` (5 gems) and tier 3 with `kind: "retry"` (10 gems), using an idempotent request id. The help is then delivered and the wallet refreshed. Without the flag both tiers are free |
| End-of-lesson recap | `LessonRecap` in the Review step | Verified checks x/y (server), attempts and hints this visit, key takeaway |
| "Next lesson" handoff | `NextLesson` in the recap and mastery card | Opens the next pilot lesson when it is unlocked, or names the lesson to master first |

**Rules kept:**

- XP, mastery and gem earning are unchanged.
- Python files and runner files were not touched.
- The palette is unchanged: the new CSS uses only the `--lv2-*` tokens.
- All interface copy is Uzbek, inside the existing `t(en, uz)` pattern.

## 4. Flags and rollback

- `VITE_LEARNING_COURSE_LAB=true` and `VITE_LEARNING_LESSON_MECHANICS=true` both require `learningV2Enabled`, and both are off by default.
- With either flag off, the original UI renders unchanged: the old theory block, plain retry and "Keyingi darsni ko‘rish".
- `scripts/learning-demo/launch.mjs` forwards both flags; this was an additive two-line change.

## 5. Verification (Node 24.22.2, portable runtime)

| Command | Result |
| --- | --- |
| `npm run typecheck` | pass |
| `npm run lint` | pass: 0 errors, 13 warnings, all pre-existing (`react-refresh`) |
| `npm run test:unit` | pass: 344 tests, including 4 new ones in `test/learning-courses-mechanics.unit.test.mjs` |
| `npm run build` | pass |

**Browser check was not done.** `node scripts/learning-demo/launch.mjs Demo` stopped at its memory preflight ("3210 MiB available and 94.7% committed"), so no screenshots exist. The UI should be checked in the demo once memory allows:

```
VITE_LEARNING_V2=true VITE_LEARNING_INTERACTIVE=true VITE_LEARNING_GEMS=true VITE_LEARNING_COURSE_LAB=true VITE_LEARNING_LESSON_MECHANICS=true node scripts/learning-demo/launch.mjs Demo
```

## 6. Files

- **New:** `docs/learning-platform-research/RESEARCH.md`, `docs/learning-courses-and-mechanics/{COURSE_PLAN,FINAL_REPORT,KNOWN_LIMITATIONS}.md`, `src/features/learning/content/upcoming/{types,javascript,git,index}.ts`, `src/features/learning/v2/{LessonMechanics.tsx,CourseLab.tsx,lesson-help.ts,bite-parts.ts,lesson-mechanics.css}`, `test/learning-courses-mechanics.unit.test.mjs`.
- **Changed:** `src/features/learning/preview.ts` (two flags), `src/features/learning/v2/WorkspaceV2.tsx`, `src/features/learning/v2/LearningV2.tsx`, `scripts/learning-demo/launch.mjs` (flag forwarding).

## 7. Open decisions for the founder

1. ~~Confirm how the gem kinds are used.~~ **Confirmed 4 December 2026:** hint (5) is the targeted hint, retry (10) is the solving-method walkthrough, and plain retries stay free.
2. Approve writing the remaining 15 lessons of each skeleton, and adding server answer keys so they can be published.
