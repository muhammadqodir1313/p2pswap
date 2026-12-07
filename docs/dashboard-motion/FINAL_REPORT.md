# Dashboard motion — final report

Date: 6 December 2026 · Task: `dashboard-motion` · Status: implemented, not committed.

## Request

The founder shared a reference video (`SaveVid_Net_…mp4`, 5.8 s, 720×1280 screen recording of a
third-party dashboard concept) and asked: "dashboard animatsiyasi shunaqa bolsin". This counts as
explicit approval for this dashboard motion change. The shipped palette (`DESIGN.md`,
`app-theme.css`) is unchanged.

## What the reference does (studied from frames every 0.2 s)

ffmpeg is not installed, and Playwright's bundled ffmpeg has no MP4 demuxer, so the frames were
captured by playing the video in headless Edge and seeking every 0.2 s.

| Time | Motion |
| --- | --- |
| 0.0–0.6 s | A large circle sweeps out from the top-left corner and reveals the page (dark to light). |
| 0.4–0.8 s | The heading enters letter by letter, rising with a slight tilt and blur. Cards fade and scale in as blurred placeholders. |
| 0.6–1.6 s | KPI numbers roll into place like an odometer (`0,000` → final value), digit columns settling at different times. Sparklines and bars grow after the numbers. |
| 2.0–2.8 s, 4.0–4.4 s | Page change: content fades to an empty gradient, then the next page's heading and cards enter with the same stagger. |

The overall feel is about 1.2–1.6 s of choreography, with ease-out curves, 60–90 ms staggers, and
no bounce.

## What PeerSwap now does (original motion, no reference assets, branding or content)

The order is: wash, then headline words, then copy and CTA, then the stat cards, then the rolling
figures, then the people cards.

1. **Circular wash.** `.exchange-hero-wash` is a soft lime ring centred on the welcome card's
   top-left corner. It scales from 0.04 to 1 and fades out over 1100 ms. It nods to the reference's
   circular reveal without clipping content.
2. **Headline word rise.** `WordRise` splits the Uzbek headline into words. Each word rises 0.6 em
   with a 4° tilt, takes 640 ms and starts 65 ms after the previous word. Words are used instead of
   letters so that long Uzbek words keep their kerning and wrap correctly. Screen readers still read
   one plain `h1`.
3. **Copy and CTA.** The greeting, intro, CTA (pop) and quick links follow, from 90 to 640 ms.
   The exchange mark turns in from -24° and scale 0.82.
4. **Stat cards pop.** Each card moves 18 px up, scales from 0.94 and fades in, starting at 300 ms
   with an 80 ms stagger. The strip container itself no longer animates, so displacement is not
   multiplied.
5. **Odometer figures.** `RollingNumber` gives each digit a two-loop strip (0–9, 0–9) that rolls a
   full turn onto the real digit. It runs 1150 ms with `cubic-bezier(0.16, 1, 0.3, 1)`, and each
   column starts 90 ms after the one to its right. The real value stays in an `sr-only` span, and
   the columns are `aria-hidden`. A static CSS mask softens digits at the window edge.
6. **People cards pop** at 140, 220 and 300 ms.

The existing section rise, orbit loop, readiness ring and hover feedback from the earlier dashboard
refresh are kept.

### Constraints met

- **Transform and opacity only.** Every new keyframe uses `translate`, `scale`, `rotate` or
  `opacity`. The measured set of properties animating on load is `opacity, rotate, scale,
  translate, strokeDasharray`. `strokeDasharray` is the pre-existing readiness ring and is not part
  of this task.
- **Reduced motion.** The existing `prefers-reduced-motion: reduce` rule in
  `exchange-dashboard.css` removes every dashboard animation. All new resting states are final
  values: the wash has opacity 0, words sit in place, and the odometer strips rest on the final
  digit through a static `translate`. With reduced motion the measured result was zero dashboard
  animations and correct figures (`1`, `2`, `100%`).
- **No invented data.** The figures are real profile fields. A missing figure, such as PeerPoints
  absent from a profile, renders blank exactly as before; there is no `0` and no `undefined`.
- **Palette.** Only the existing lime (`198 244 50`) and the inherited text colours are used.

## Files

- `src/components/PersonalDashboard.tsx`: `WordRise` and `RollingNumber`, the wash element, and
  the new CSS import. This file also holds earlier uncommitted dashboard-refresh work, which is
  preserved.
- `src/components/workspace/dashboard-motion.css`: new. Holds the choreography, the odometer
  layout and the keyframes.
- `e2e/phase2-motion.browser.mjs`: stale dashboard CTA selector and language steps (see
  Verification).
- `src/components/workspace/exchange-dashboard.css`: removed the old stat and people card
  delays, which would otherwise override the new stagger through their higher specificity.

## Verification

All checks ran on the pinned Node 24.22.2 runtime.

| Check | Result |
| --- | --- |
| `npm run typecheck` | pass |
| `npm run lint` | 0 errors; 13 warnings, none in the changed files |
| Prettier on the changed files | clean |
| `npm run test:unit` | 363 / 363 pass |
| `node e2e/dynamic-motion.browser.mjs` (covers `/dashboard`) | 42 checks, 0 page errors, 0 external requests, 0 axe violations |
| `node e2e/phase2-motion.browser.mjs` | pass after the stale steps were fixed: 41 screenshots, 0 errors, 0 external requests |
| Entrance filmed at 1440×1000 and 390×844, motion and reduced | 0 page errors; final figures correct |

**phase2-motion (follow-up fix, same day).** The suite had two stale steps. Neither was caused
by the motion change, since the old markup is already absent at `HEAD`:

1. It hovered `.workspace-welcome [data-ui="button"]`, but the welcome is now the exchange hero.
   The selector is now `.exchange-hero .exchange-cta`. The assertion is unchanged: the CTA arrow
   moves `2px -2px` on hover. The new CTA had lost that feedback, so `dashboard-motion.css`
   restores it (translate only, 180 ms, also on `:focus-visible`).
2. It switched languages through `.workspace-language select` and the calendar's first toolbar
   select. The interface is Uzbek only (founder decision), so the header switcher is gone, and the
   first calendar select is now the demo/real mode. The loop now runs for `uz` only. The theme,
   persistence, colour-scheme, axe and dialog assertions are unchanged.

Evidence is in `docs/dashboard-motion/evidence/` (gitignored PNGs):

- `desktop-0000…2400.png` and `mobile-0000…2400.png`: frames from 0 to 2.4 s.
- `*-final.png`: full-page captures, including `reduced-desktop-final.png` and
  `reduced-mobile-final.png`.

The test runs also regenerated the tracked JSON under `docs/evidence/dynamic-motion/after/` and
`docs/evidence/phase2-motion/after/`, as those suites always do.

## Known limitations

- The reference's blur-in is not reproduced, because animating `filter` would break the
  transform-and-opacity rule.
- The reference's page-to-page transition is already covered by the existing View Transitions
  (`route-transitions.css`) and was not changed.
- The dashboard has no charts, so there is no sparkline or bar growth. The odometer and the
  readiness ring carry the "data arrives" moment.
- Nothing is committed, pushed or deployed.

## Smoothness pass (founder feedback "animatsiyalarda smoothlik yo'q", same day)

**Cause, measured** on the synthetic build in Chrome, by rAF frame gaps and long tasks:

- The entrance started at page load, while React's first render and data commits held the main
  thread. Long tasks were 75–125 ms on a normal CPU and 500–700 ms at 4× throttle.
- The first frames of the wash and headline were dropped, with two gaps of 66 ms each, so the
  motion appeared to jump.
- Section-level rises also compounded with the cards' own motion.
- The `(0.22, 1, 0.36, 1)` and `(0.16, 1, 0.3, 1)` curves spend most of their travel in the
  first 100 ms.

**Fixes:**

- `useEntranceReady` in `PersonalDashboard.tsx` sets `data-dashboard-ready` once the profile has
  rendered and two frames have painted. A 1.2 s fallback releases it regardless.
- Until it is set, every dashboard animation is paused at its first keyframe
  (`animation-play-state: paused`). The entrance then plays from frame one.
- The hero and people sections now only fade, so motion no longer compounds.
- The curves are now the shipped `DESIGN.md` curve `cubic-bezier(0.2, 0.75, 0.2, 1)`. The
  odometer uses ease-out cubic over 1400 ms. Durations are 60–120 ms longer, and offsets are
  smaller (0.45 em, 3°).
- The wash element is smaller (200 %).

**Result:** on a normal CPU, zero frames over 20 ms after the release (before: two gaps of
66 ms). At 4× throttle, the remaining gaps after the release come from later data renders.

**Re-checked after the pass:**

| Check | Result |
| --- | --- |
| typecheck | pass |
| lint | 0 errors |
| unit tests | 363 pass |
| dynamic-motion | 42 checks, 0 axe violations |
| phase2-motion | pass |
| Frames | correct at desktop, mobile and reduced motion |

**Demo:** the Learning demo forces `reducedMotion: "reduce"` in its Chrome context, so no
dashboard motion was visible there. `LEARNING_DEMO_MOTION=true` (in `launch.mjs` and
`session.mjs`) now shows real motion in the visible Demo window only. Smoke and Verify keep
reduced motion.

## Smoothness pass 2 (founder feedback "hali ham notekis", 7 December 2026)

**Measured on the live Learning demo stack:** Vite dev mode, React development build, local
emulators, and a synthetic learner created through `test/learning-emulator-fixture.mjs`. No
credentials were printed.

**Findings:**

- A Chrome trace showed that every entrance animation runs on the compositor. Only the
  pre-existing readiness ring (`stroke-dasharray`) and one unrelated SVG do not.
- In the emulator, the people, block and activity lists settle after the profile, so sections
  could change height while others were already moving.
- At 4× CPU throttle, releasing through React state re-rendered the whole development-mode
  dashboard on the first motion frame, a 133 ms gap.

**Fixes:**

- The entrance now waits for all first dashboard data: profile, directory, blocks and the
  activity lists (`previewState !== "loading"`). The 1.5 s fallback is measured from mount.
- The release is written straight to the DOM (`useEntranceRelease`), not through React state.

**Result on the live demo:**

| CPU | Gaps over 20 ms after the release | Layout shifts during the entrance |
| --- | --- | --- |
| 1× | none | 0 |
| 4× | one 33 ms gap at the start (was 133 ms) | 0 |

**Re-checked after the pass:**

| Check | Result |
| --- | --- |
| typecheck | pass |
| lint | 0 errors |
| unit tests | 363 pass |
| phase2-motion | pass |
| dynamic-motion | 42 checks, 0 axe violations |
| Frames | correct at desktop, mobile and reduced motion |

## Evidence timing (7 December 2026)

The two suites took screenshots about 0.8 s after load. On the dashboard, that captured the rolling
figures mid-roll, so the evidence showed values such as `000%`.

- Both suites now call `settleMotion(page)` before the dashboard and full-page captures. It waits
  for finite animations to finish, capped at 4 s; infinite loops are ignored. No assertion
  changed.
- After the change, `dynamic-motion` passes its 42 checks with 0 axe violations, and
  `phase2-motion` passes with 41 screenshots.

**Tooling limitation.** In `dynamic-motion`'s full-page captures, the hero's orbit mark does not
appear. In the live page the mark renders correctly: in the DOM it is 200×200 with opacity 1 and
a finished `dm-mark` animation. It also appears in `phase2-motion`'s viewport captures. This is a
Playwright full-page capture artifact with an infinitely animating layer, not a UI defect.

## Readiness ring on the compositor (7 December 2026)

The ring's `stroke-dasharray` entrance was the only dashboard animation that ran off the
compositor.

- **Change.** The SVG now sits in an HTML wrapper, `<span class="exchange-readiness-dial">`. The
  wrapper enters with `dm-dial` (rotate −150° → 0, scale 0.82 → 1, opacity 0 → 1, 1000 ms). The
  arc is static and shows its final length.
- **Trace.** A Chrome trace now reports only one non-composited animation on the route: the
  pre-existing theme toggle icon (`workspace-control-settle`).
- **Checks.** `phase2-motion` passes, `dynamic-motion` passes its 42 checks with 0 axe
  violations, and unit tests pass 363 / 363. Lint has 0 errors.
