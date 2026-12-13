# Catalog cards: one style

Date: 7 December 2026 · Task: `catalog-cards`

## Request

The founder asked why the cards on `/learn/catalog` had two different colours ("ranglar nega 2
xil"), then chose "Ha, hammasi bir xil" (yes, all the same).

## Cause

The catalog mixed two card styles. Nothing in the design asked for this:

- **Python and the journey cards (for example SQL asoslari):** with `VITE_LEARNING_REBUILD`, they
  rendered as `lv2-feature lr-hero lr-catalog-feature`. `lr-hero` is the dark hero surface from
  `learning-rebuild.css`.
- **The HTML va CSS pilot card:** it rendered only as `lv2-feature`, the light card. It was missed
  when the rebuild styles were added.

## Change

In `src/features/learning/v2/LearningV2.tsx`:

- **Python and journey cards:** dropped `lr-hero`, so they use the light `lv2-feature` card.
- **Pilot card:** now also gets `lr-catalog-feature` when the rebuild is on, so its spacing matches
  the other cards.

The page heading area is unchanged, the lime buttons are unchanged, and no CSS was edited.

## Verification

Checked on the live Learning demo stack with a synthetic learner, at 1440 px:

- All three cards compute `rgb(255, 255, 255)` with the same classes.
- Evidence (gitignored): `evidence/catalog-1440.png` (after the colour fix) and
  `evidence/catalog-1440-spacing.png` (after the spacing fix).
- `typecheck`, `lint` and `Prettier` are clean, and the unit tests pass (363 / 363).
- Demo Verify (`VITE_LEARNING_V2`, Journey and interactive flags on):
  - `learning-v2.browser.mjs` passes.
  - `learning-rebuild.browser.mjs` passes its catalog capture, then fails later on a Journey
    node's `aria-expanded`. That node comes from the uncommitted crafted Journey
    (`CraftedJourney.tsx`, another session's work) and is unrelated to the catalog cards.

## Known limitations

- The journey-card hunk sits inside another session's uncommitted journey list. That hunk stays in
  the working tree and lands with that work. The committed change covers the Python card and the
  pilot card.

- Dark mode was not captured for this change. The cards use the same `lv2-feature` theme
  variables as the pilot card already did.
