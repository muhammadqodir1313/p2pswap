# HTML va CSS path in the Crafted Journey

Date: 7 December 2026 · Task: `html-css-journey`

## Request

The founder asked for the HTML va CSS path to look the same as the others ("mana bu pathni ham
qolganlari bilan bir xil qilib ber"). Python and SQL already open in the shared Crafted Journey,
while `/learn/paths/html-css` still showed the earlier V2 journey list.

## Change

- **New adapter: `src/features/learning/v2/PilotJourney.tsx`.**
  - It renders the HTML va CSS V2 pilot in the shared `CraftedJourney`, the same component that
    Python and SQL use.
  - Each pilot lesson is one node. `flex` is marked as the layout project.
  - Lessons, the lesson route, the study edition and server-verified mastery (`usePilot`) are
    unchanged. The adapter adds no content and writes nothing.
- **Node states.**

  | Learner state | Label |
  | --- | --- |
  | Lesson mastered | "O‘zlashtirilgan" |
  | Lesson ready to start next | "Navbatdagi" |
  | Lesson open | "Mavjud" |
  | Not enrolled | "Kursga yozilish kerak" |
  | Prerequisite not mastered | "Yopiq · Talab …" |

  Before enrollment, the page header links to the course overview, where the learner enrolls.
- **Flag and rollback.** `learningHtmlCssJourneyEnabled` in `preview.ts` follows the crafted
  Journey flag. Setting `VITE_LEARNING_HTML_CSS_JOURNEY=false` returns to the earlier V2 journey
  map. `launch.mjs` forwards the flag.
- **Route.** `learn.paths.$pathId.tsx` sends `html-css` to the adapter when the flag is on.
- **Link type.** `LessonLink.search` in `journey-entry.ts` now also accepts the study `edition`.
- **Tests.**
  - `e2e/learning-v2.browser.mjs` asserts the crafted path when the crafted flags are on: one
    "Navbatdagi" node and one "Yopiq · Talab" node. Otherwise it asserts the earlier map.
  - In `profiles.mjs`, the new `html-css-map` rollback profile now runs `learning-v2-3d`, the
    suite for the earlier 3D map. That suite was moved out of `crafted`.

## Verification

- `typecheck`, `lint` and Prettier are clean.
- **Every Learning profile, before this change.** `crafted`, `legacy-python`, `journey`,
  `expansion`, `mechanics`, `runner`, `polish` and `sql-pilot` passed. `rebuild` and `workspace`
  failed on timeouts while the machine was under memory pressure:
  - In `rebuild`, Monaco was not ready within 20 s.
  - In `workspace`, a server check was still "Tekshirilmoqda…" after 5 s.
- **Re-run after this change.** `crafted`, `html-css-map`, `rebuild` and `workspace` all pass.
- **Evidence (gitignored).** `evidence/html-css-journey-1440.png` shows the path in the crafted
  profile after enrollment. The first lesson is "Navbatdagi" and the project is locked.

## Known limitations

- The pilot has only two lessons, so the map is short.
- Per-activity steps (guided practice, checks, review) are no longer nodes on the map. They stay
  inside each lesson, as on the Python and SQL paths.
