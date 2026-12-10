# Data Structures and Algorithms course — final report

Task: `dsa-course` (8 December 2026). The founder asked to add a Data Structures and Algorithms course. Local emulator only. Nothing was deployed.

## What was added

"Ma’lumotlar tuzilmalari va algoritmlar" / Data Structures and Algorithms.

| Field | Value |
|---|---|
| Course | `dsa-fundamentals`, release `dsa-fundamentals-v1` |
| Path | `dsa-foundations` |
| Discipline key | `dsa` |
| Category | `programming` |
| Skill | `data-structures-algorithms` |
| Track language | `python` |
| Size | 15 lessons, 161 minutes |
| Languages | Uzbek and English |
| Difficulty | beginner |
| Journey kicker | "Algoritmlar" |

All examples use a fictional library ("Bog‘ kutubxonasi").

| Module | Lessons |
|---|---|
| `dsa-basics` | `dsa-what-is`, `dsa-big-o`, `dsa-arrays` |
| `dsa-linear` | `dsa-stack`, `dsa-queue`, `dsa-linked-list` |
| `dsa-search-sort` | `dsa-linear-search`, `dsa-binary-search`, `dsa-sorting` |
| `dsa-hash-trees` | `dsa-hash-table`, `dsa-trees`, `dsa-recursion` |
| `dsa-graphs-project` | `dsa-graphs`, `dsa-bfs`, `dsa-project` |

Each lesson contains:
- an objective;
- an explanation;
- a worked example:
  - a short Python snippet in 11 lessons, with the expected output in a comment;
  - a table in 4 lessons: `dsa-big-o`, `dsa-sorting`, `dsa-trees`, `dsa-project`;
- a task;
- one server-verified multiple-choice check;
- a summary.

Correct answers are spread evenly across a, b and c.

## Files

- Content: `src/features/learning/content/expanded/dsa.ts`.
- Wiring:
  - `releases.ts` (track definition) and `load.ts` (lazy loader).
  - `inventory.ts`, regenerated with `node scripts/generate-learning-inventory.mjs` after adding `dsaModules` to that script.
  - `manifest.ts` (skill).
  - `src/lib/learning-peer-skill.ts` (peer skill, aliases and origin, so the "find a partner" link works).
  - `journey-pilot/pilots.ts` (the kicker).
- Server:
  - `functions/src/learning/expanded/dsa.ts` holds the answers.
  - `expanded/index.ts` holds the release, with a new salt.
  - `functions/lib` was rebuilt: `dsa.js` is new and `index.js` changed.
- Tests:
  - New coverage:
    - `test/learning-expansion.unit.test.mjs` now includes the DSA row.
    - The `e2e/learning-expansion.browser.mjs` catalog list includes DSA.
    - A new `e2e/learning-expansion.browser.mjs` step opens `dsa-binary-search`, answers wrong, answers right and sees "Dars yakunlandi."
    - The `e2e/universal-journey-sql-pilot.browser.mjs` journey list includes `dsa-foundations`.
  - Counts updated for the new course:
    - `test/learning-expansion.unit.test.mjs`: 120 → 135 lessons.
    - `test/learning-immersive.unit.test.mjs`: 7 → 8 paths, 135 lessons.
    - `test/learning-content.unit.test.mjs`: 122 → 137 references.
    - `functions/test/learning-expansion.test.mjs`: seven → eight expanded releases.
    - `e2e/universal-journey-sql-pilot.browser.mjs`: 5 → 6 journey cards.

## Not changed (decisions left open)

- **XP:** `functions/src/learning/xp-curriculum.ts` has no DSA entry. A verified check therefore awards 0 XP. Passing a check still counts toward progress. Enabling XP is a founder decision.
- **Python execution:** the snippets are reading examples. They become runnable only through the existing Python lab behind `learningRunnerEnabled`. No Python is run or graded, and no Python XP or mastery is awarded. I worked out the expected outputs by hand and did not execute them.
- **Gems:** none for this course.
- **Rules:** no Firestore Rules or Auth change.

## Verification

| Check | Result |
|---|---|
| `node scripts/generate-learning-inventory.mjs --check` | 0 |
| `npm run typecheck` | 0 |
| `npm run lint` | 0 errors (13 pre-existing warnings) |
| `npm run test:unit` | 361/361 |
| `npm --prefix functions test` | 131/131; historical release digests unchanged |
| `npm run build` | 0 |
| Profile `expansion` | pass (DSA card, 15 lessons, verified check on `dsa-binary-search`) |
| Profile `sql-pilot` | pass (DSA opens in the Crafted Journey) |

The first profile runs aborted with "Reserved ports occupied". Another local project's emulators held ports 4400, 4500 and 9150. Nothing was stopped. Both profiles passed once the ports were free.

Evidence:
- `evidence/02-expanded-catalog.png`: the catalog with the DSA card.
- `evidence/dsa-foundations-journey.png`: the DSA Crafted Journey.
- The two suite logs.

## Limitations

- The content was written in one pass and checked for technical accuracy, but no domain expert has reviewed it.
- The course has no interactive practice (`practice.ts`) activities. Every lesson ends with only its verified check.
- Not run: `learning-journey-3d` and `scripts/learning-demo/session.mjs` keep fixed path lists, so they do not exercise DSA.
- Not checked: no real phone or screen-reader test.
