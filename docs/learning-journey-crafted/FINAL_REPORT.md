# Learning journey — Crafted Learning in code

**Date:** 4 December 2026
**Authorization:** the founder asked, in chat, to build the Python Learning journey in a Coddy-like (or close) design. This is the explicit implementation approval for the Journey screen only. Other Crafted Learning screens still need their own approval.

## What changed

The Python Journey (`/learn/paths/python-beginner-study`) now renders the Crafted Learning direction. Coddy is the benchmark for craft only: no Coddy assets, characters, rewards or copy.

| Before | After |
| --- | --- |
| Small square buttons in a dotted box per chapter; lesson names hidden until a node is clicked | One winding path of round, sculpted nodes. Each has a lit face, an extruded lower edge, a contact shadow and a press-down state. |
| Chapter = heading + boxed grid | Unit banner ("Bo‘lim N"): title, real practiced count and total minutes, in the unit's existing motif colour |
| Module `<select>` + tool buttons above the map | Course card. It is sticky beside the path from 1100 px, and shown above the path on smaller screens. It holds real progress, a lime **Darsni boshlash / davom ettirish** button, a unit list (desktop) and the outline toggle. |
| Current lesson marked only by an outline | Lime node with a halo and a bobbing **Boshlash** bubble. Both are static under reduced motion. |
| Lesson popover: kind + title + action | The same popover, plus duration. On desktop it opens to the right of the node. |

States: **practiced** is green with a check, **current** is lime, **available** is tinted in its unit's motif with a star, and **locked** is grey with a lock (the mini-project).

The colour palette is unchanged. Everything uses the existing Learning tokens (`--lr-accent`, `--lr-edge`, `--lv2-*`, chapter motifs).

## Honesty

There is no XP, streak or mastery in the Journey. Progress shown is the real per-device practice count. The card states that Python code is not run or graded yet and earns no XP.

## Files

- `src/features/learning/v2/PythonJourney.tsx`: crafted rendering (unit banner, course card, labels, cue). The previous rendering is unchanged when the flag is off.
- `src/features/learning/v2/python-journey-crafted.css` (new)
- `src/features/learning/preview.ts`: `learningJourneyCraftedEnabled`
- `scripts/learning-demo/launch.mjs`: passes `VITE_LEARNING_JOURNEY_CRAFTED`

## Rollback

Set `VITE_LEARNING_JOURNEY_CRAFTED=false` before `npm.cmd run demo:learning` to restore the previous Journey. The design is on by default wherever the Journey polish layer is (`VITE_LEARNING_V2=true` and `VITE_LEARNING_INTERACTIVE=true`).

## Verification

- Node 24.22.2: `typecheck` passes, `lint` shows 0 errors (the 13 warnings are pre-existing), `test:unit` passes 329/329, and `build` passes.
- Learning demo stack with a synthetic fixture learner: desktop 1440 and mobile 390 screenshots, popover open. No page errors. Evidence is in `evidence/` (gitignored).

See KNOWN_LIMITATIONS.md.
