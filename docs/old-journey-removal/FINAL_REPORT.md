# Old Journey designs removed

Date: 8 December 2026 · Task: `old-journey-removal`

## Request

The Learning tests kept showing old Journey screens. The founder asked why. Most test profiles
were rollback paths that built the app with part of the Crafted Journey switched off. The founder
chose to delete the old designs ("2-variant … keraksiz hamma kodlarni olib tashla"), because the
project does not use them.

## Change

With `VITE_LEARNING_V2` on, the Crafted Journey is now the only Journey, and no flag rolls it back.

- **Flags removed.**
  - Client (`preview.ts`): `learningJourneyEnabled`, `learningJourney3D`,
    `learningV2RefinementEnabled`, `learningRebuildEnabled`, `learningInteractiveEnabled`,
    `learningJourneyPolishEnabled`, `learningJourneyCraftedEnabled`,
    `learningHtmlCssJourneyEnabled` and `learningSqlJourneyEnabled`.
  - Environment variables: `VITE_LEARNING_JOURNEY`, `_JOURNEY_3D`, `_V2_REFINEMENT`, `_REBUILD`,
    `_INTERACTIVE`, `_JOURNEY_POLISH`, `_JOURNEY_CRAFTED`, `_SQL_JOURNEY` and `_HTML_CSS_JOURNEY`.
    They are gone from the client, the launcher, the demo runner and the Vite template.
- **Screens deleted.**
  - The V1 3D Journey: `LearningJourney`, `JourneyLesson`, `JourneyScene`, `journey-assets`,
    `journey-symbols` and `journey.css`.
  - The earlier HTML va CSS map (`JourneyMapV2`, `journey-v2.css`) and `JourneyV2` in
    `LearningV2.tsx`. `studyEdition` moved to `v2/client.ts`.
  - The pre-rebuild Python study screen (`Practice` in `PythonStudy.tsx`).
  - The module-select Python Journey (`PythonJourney.tsx` now renders only the Crafted Journey).
- **Behaviour now always on.** Changes that used to need a flag now always apply with V2:
  - the interactive Python lesson (quiz with review, drafts);
  - the rebuilt catalog and course styling;
  - the HTML va CSS study edition;
  - the SQL path in the Crafted Journey.
- **Shared node.** `JourneyNode` in `CraftedJourney.tsx` lost its `crafted` and `polish` modes and
  is now internal.
- **Kept.** These are not Journey designs, so they stay:
  - the V1 catalogue, course and lesson pages, which serve the expanded courses (JavaScript,
    networks and others);
  - the V1 workspace and XP;
  - `journey-model.ts`, which the SQL adapter still uses for progress.

  A V1 path page now shows its heading and curriculum list instead of the old 3D map.
- **Dependencies.** `three`, `@react-three/fiber` and `@types/three` are removed. Nothing imports
  them any more. `package-lock.json` only drops packages.
- **Tests.**
  - Deleted suites for removed screens: `learning-journey`, `learning-journey-3d`,
    `learning-v2-3d`, `learning-rebuild`, `learning-python-study` and the 3D unit test.
  - Deleted profiles: `rebuild`, `legacy-python`, `html-css-map` and `journey`.
  - `learning-v2`, `journey-polish`, `learning-interactive` and
    `learning-v2-refinement-performance` now assert only the crafted behaviour.
- **CLAUDE.md.** It records the founder decision and no longer names the removed flag.

## Verification

- `typecheck` passes.
- `lint` reports 0 errors. Its 13 warnings existed before this change.
- `test:unit`: 361 / 361 pass.
- `build` passes.
- Learning browser profiles (`verify-profiles.mjs`) on the isolated emulators all pass: `crafted`,
  `polish`, `sql-pilot`, `runner`, `mechanics`, `classroom`, `workspace` and `expansion`.
  - The first run of `crafted` failed on a leftover `polish` variable in
    `learning-interactive.browser.mjs`.
  - The first run of `workspace` failed because `learning-immersive`, `learning-workspace-feedback`
    and `learning-xp` still looked for the removed V1 Journey map. They now check the V1 path
    page ("1 / 20 dars yakunlandi" and the lesson link).
  - Both profiles pass after these fixes.

## Known limitations

- Expanded courses (JavaScript, networks and others) still open on the plain V1 path page. Moving
  them into the Crafted Journey (the `CourseJourney` adapter) is a separate change.
- i18n keys used only by the old V1 Journey (`learning.journey.*`) were left in place.
- No deploy. Production Firebase was not touched.
