# Networks course in the step format

Date: 11 December 2026. Branch: `fix/stage-3-2-stabilization`.

## What changed

- The first module of *Kompyuter tarmoqlari asoslari* (`net-what-is`, `net-lan-wan`, `net-devices`)
  now opens with a short step lesson: one idea or one question per screen, a progress bar and one
  main button. It is the same `LessonSteps` player as Python module 1 (`docs/lesson-steps/`).
- Content lives in `src/features/learning/content/expanded/networks-steps.ts`, keyed by lesson id.
  It follows the published lesson text (fictional Bog‘ library) and ends by pointing at the network
  lab device names (PC-A, S1 2960-24TT, R1 1941).
- The steps sit above the published lesson text in the lesson screen
  (`src/features/learning/LearningLesson.tsx`). The published text, its server-checked question and
  the lab card stay as they were. The step questions are browser-only practice: no grade, XP or
  progress is written.

## All modules (11 December 2026, later the same day)

After the founder reviewed module 1, the other 12 lessons (modules 2–5: layers, addressing, transport,
practical network) got step lessons too, so every lesson of the course now opens with 5–6 short
steps and two questions. The steps follow each published lesson's own text and examples. Real
command or protocol output (ping, an HTTP request) is shown in an output box; example addresses
stay in the sentence.

## Not changed

- The published release `networks-fundamentals-v1` (15 lessons, answer keys in
  `functions/src/learning/expanded/networks.ts`). No Functions, Rules or Auth change.
- The immersive workspace view (preview flag
  `VITE_LEARNING_WORKSPACE`) does not show the steps; the default lesson view does.
- VLAN and routing lessons need a new course release (new lessons, answer keys and a version bump);
  that is separate work. Lab tasks 4–6 already teach them on the lab screen.

## Checks

| Check | Result |
|---|---|
| `npm run typecheck` | pass |
| `npm run lint` | 0 errors (13 pre-existing warnings) |
| `npm run test:unit` | 373/373 (`test/learning-lesson-steps.unit.test.mjs` checks all 15 networks lessons) |
| `npm run build` | exit 0 |
| `verify-profiles.mjs netlab` | pass: steps of `net-devices` walked to the end, wrong then right answer, axe clean, 390 px no overflow; `net-ipv4-subnet` (module 3) shows its steps |
| `verify-profiles.mjs expansion` | pass (other courses' lesson screens unchanged) |

Evidence screenshots (not committed): `course-steps-quiz.png`, `course-steps-390.png` in the
`netlab` profile evidence folder.
