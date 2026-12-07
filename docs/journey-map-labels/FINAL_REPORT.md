# Journey map: one label before enrollment

Date: 7 December 2026 · Task: `journey-map-labels`

## Problem

The founder sent a screenshot of `/learn/paths/html-css` before enrolling. Nodes in the same
state showed two different labels:

- Lesson, knowledge-check and challenge nodes said "Kursga yozilish kerak" (enrollment required).
- "Yo‘naltirilgan mashq" (guided practice) and "Darsni takrorlash" (review) said "Yopiq"
  (locked).

## Cause

In `src/features/learning/v2/JourneyMapV2.tsx`, the guided and review steps fell back to "Yopiq"
whenever the lesson was not ready. They did not check whether the learner had enrolled, while the
other steps did.

## Change

The guided and review steps now follow the same rule as the activity steps:

| Learner state | Label |
| --- | --- |
| Enrolled, prerequisite missing | "Yopiq" |
| Progress still loading | "Natija yuklanmoqda" |
| Not enrolled | "Kursga yozilish kerak" |

Ready, completed and verified labels are unchanged.

## Verification

- `typecheck`, `lint` and `Prettier` are clean.
- Demo Verify with `VITE_LEARNING_V2`, Journey and interactive flags: `e2e/learning-v2.browser.mjs`
  passes. It asserts the enrolled locked label "Yopiq · Talab".
- `e2e/learning-v2-3d.browser.mjs` was started but hit the 10-minute command limit before it
  reported a result, so it is unverified for this change.
