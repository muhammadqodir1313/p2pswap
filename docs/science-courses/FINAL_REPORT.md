# Physics and Chemistry Fundamentals courses (23 December 2026)

## Why
On 23 December 2026 the founder asked for physics and chemistry lessons, built locally. AI Studio deployment is stopped, and changes still go to GitHub (`dev`). The scope below was shown to them first. They corrected only the GitHub part of it.

## What was added
Two courses, each with 15 bilingual (uz/en) lessons in five modules. They start from zero, at about grade 7–8 level, and are built the same way as the cybersecurity course.

- **Physics** `physics-fundamentals` (path `physics-foundations`, skill `physics`):
  1. Measurement and motion: `phys-units`, `phys-speed`, `phys-acceleration`.
  2. Forces: `phys-mass-weight`, `phys-newton`, `phys-pressure`.
  3. Energy: `phys-work-power`, `phys-conservation`, `phys-heat`.
  4. Electricity: `phys-current`, `phys-ohm`, `phys-electric-safety`.
  5. Waves: `phys-sound`, `phys-light`, and the project `phys-project` (one's own measurement).
- **Chemistry** `chemistry-fundamentals` (path `chemistry-foundations`, skill `chemistry`):
  1. Matter: `chem-states`, `chem-mixtures`, `chem-changes`.
  2. The atom: `chem-atoms`, `chem-elements`, `chem-periodic`.
  3. Bonding: `chem-molecules`, `chem-ions`, `chem-formulas`.
  4. Reactions: `chem-equations`, `chem-mass`, `chem-rate`.
  5. Solutions: `chem-concentration`, `chem-acids`, and the project `chem-project` (a map of substances at home).
- **Category** "Tabiiy fanlar" / "Natural Sciences" (`natural-sciences`).
- **Content** `physics.ts` and `chemistry.ts` in `src/features/learning/content/expanded/`. Formulas are plain text (`v = s / t`, `H₂O`), so no math library was added. `g` is rounded to 10 N/kg and the text says so.
- **Steps** `physics-steps.ts` and `chemistry-steps.ts`: 4–5 short steps per lesson with practice questions. They write no grade, XP or progress.
- **Verified check** One server-checked question per lesson, in releases `physics-fundamentals-v1` and `chemistry-fundamentals-v1`. The answer keys are only in `functions/src/learning/expanded/`. A passed check counts toward progress and awards 0 XP.
- **Wiring** Releases, loader, inventory, manifest, peer-skill map ("Physics", "Chemistry"), learning origins and Journey kickers ("Fizika", "Kimyo"). `LearningLesson.tsx` now picks the steps from one table by course instead of a nested condition.

## Safety of the content
- Chemistry activities use ordinary household things: water, salt, sugar, food, fizzy vitamin tablets, paper and modelling clay. No lesson describes a hazardous experiment or a synthesis. The lessons tell the learner not to mix cleaning products and not to open or smell an unlabelled container.
- The electricity lesson only asks the learner to look at cables, and tells them to switch the power off before helping someone who is getting a shock.
- The light lesson warns against looking at the Sun or a laser.
- No real person's results or statistics are used. The names in the text are historical (Newton, Ohm, Mendeleev, Lomonosov, Lavoisier).

## Tests
- Unit tests: a new test checks the steps of every physics and chemistry lesson. The expansion test lists both releases, and the lesson and course counts went up by 30 lessons and 2 courses.
- Functions: the release test now counts thirteen expanded releases.
- Browser (`expansion` profile): the test opens both courses, walks the steps of `phys-ohm` and `chem-equations` at 390 px with a wrong and a right answer, runs Axe, and submits the server check once wrong and once right.

## Verification
| Check | Result |
| --- | --- |
| `npm run typecheck` | no errors |
| ESLint on the changed files | 0 errors, 1 earlier warning (`v2/MyJourneys.tsx`) |
| `node scripts/generate-learning-inventory.mjs --check` | up to date |
| `npm run test:unit` | 394 of 395 pass. The one failure, "D43D candidate machine patch…", was there before this work |
| `npm --prefix functions test` | 153 of 153 pass |
| `npm run build` | passes |
| Browser suite, `expansion` profile (emulators) | passes |
| Every new lesson opened with Learning V2 on, at 390 px and 1440 px (one-off check, not in the repo) | 30 lessons, no page errors, no sideways scroll |
| Axe, dark theme at 390 px, on `phys-speed` and `chem-formulas` | no violations |

The browser checks ran with the Functions emulator on Node 24.22.1, because the pinned Node 22 is not installed on this machine. The repo's launcher and version pins were not changed.

### Older problems found in the browser suite
The suite did not pass at first, for reasons outside the two courses. These were fixed in `e2e/learning-expansion.browser.mjs` only:
- It expected the certificate title from before the certificate redesign.
- It did not open the collapsed parts of the redesigned resume form.
- It hit the server's limits of 12 attempts a minute and 20 a day. It now clears those emulator counters between courses. The limits themselves are unchanged.

In one of the runs the OSPF lesson page stayed blank for 5 seconds and the test failed there. It did not happen again, and the cause is not known.

## Known limitations
- No physics or chemistry teacher, and not the founder either, has reviewed the lesson text.
- The live site does not show these courses, because AI Studio deployment is stopped.
- There is no interactive lab, drawing or animation, and a verified check awards 0 XP.
- The formula box shows the same "Kodni nusxalash" (copy code) button as the programming courses.

