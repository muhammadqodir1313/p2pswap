# Motion feedback: drawn check and upload state (12 December 2026)

## Why
The founder asked which animations from the code.xr Instagram videos could fit PeerSwap. Two were recommended: the "Verified" check that draws itself, and the upload ring with a done state. The founder approved both on 12 December 2026 ("qo'shib ber unda"). The code is our own, written in CSS and SVG. No code.xr code, design or branding was copied, and no dependency was added (`DESIGN.md` motion rules).

## What changed
- **Drawn check** (`course-ui/LessonSteps.tsx`, `lesson-steps.css`). `DrawnCheck` is an SVG path that draws in over 360 ms with the house curve `cubic-bezier(0.2, 0.75, 0.2, 1)`. It replaces the static check in two places:
  - on a correct step answer;
  - on the "Dars tugadi!" badge, where it draws in over 480 ms after the card fades in.

  It is used in every step lesson: Python, networks and cybersecurity.
- **PDF upload state** (`resume/Resume.tsx`, `resume.css`):
  - **While the PDF is sent:** a spinning ring and "PDF yuklanmoqda…" appear, and the file input is disabled. The callable gives no byte progress, so no percentage is shown.
  - **On success:** the ring becomes a drawn check with "PDF saqlandi.".
  - **On error:** the state clears.
  - **On "PDF ni o‘chirish":** the done state clears.
- New i18n key `resume.uploading` (uz/en).
- **Accessibility:**
  - The busy text is a `role="status"`.
  - The done row is `aria-hidden`, because the existing notice already announces "PDF saqlandi.".
  - With reduced motion, the check is static and the ring does not spin.

## Verification
| Check | Result |
|---|---|
| `npm run typecheck` | 0 errors |
| `npm run lint` | 0 errors (13 earlier warnings) |
| `npm run test:unit` | 374/374 |
| `npm run build` | pass |
| `verify-profiles crafted` | pass |
| `verify-profiles expansion` | pass. A new check confirms the drawn check is on the correct answer, and the done row shows "PDF saqlandi." after the upload. |

A separate Chromium check found the expected animations: `ls-draw` on the check and `resume-spin` on the ring. With `prefers-reduced-motion: reduce`, it found no animations.

Evidence (local, not committed): `resume-upload-done.png`, `10-cyber-quiz-390.png`.

## Not done
- The other ideas from the review were not built: the switch glow, the processing button, card hover lift and count-up numbers, and the delete animation.
- Not checked: Safari, Firefox, a real phone.
