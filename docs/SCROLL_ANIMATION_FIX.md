# Bidirectional landing reveals — 2026-11-06

## Confirmed cause

The previous `useLandingMotion` observer stored sections in a permanent WeakSet,
called `unobserve()` after their first intersection and always used a positive
18px entrance offset. Reproduction on port 3000 recorded 11 group entrances on
the downward pass and still only 11 after the upward pass: no re-entry animation.

## Implementation

- Reused native Web Animations; no GSAP dependency exists and none was added.
- Added scoped, reusable `setupScrollReveals`: direct content groups inside
  `.peer-section`, 24px signed translation, **1400ms** ease-out, **90ms** group staggering
  capped at **270ms**, no staggering below 760px. Duration/easing live in
  `src/components/landing/motionSettings.ts` (see the dated refinements below).
- One passive scroll listener coalesced through requestAnimationFrame. Actual
  accumulated scroll movement has a 6px direction threshold. No React scroll state.
- Re-arm only after a group fully exits by 32px. Settled/partially visible groups
  do not restart when direction changes. Geometry compensates for the transient
  translate so animations cannot move their own activation boundary.
- Default DOM remains visible: no persistent opacity/transform styles. Reduced
  motion, focus, viewport/content resizing and unmount cancel transient effects.
  Mutation/ResizeObservers handle content changes; all observers/listeners/frames
  clean up. Section/layout ancestors, inputs and the fixed stream are not animated.
- Existing hero entrance and continuous stream remain separate and unchanged.

## Original 550ms verification

`playwright-cli` inspected the running port-3000 application. The repeatable
`e2e/scroll-reveals.browser.cjs` verification passed **47 assertions**:

- Three full downward/upward wheel cycles; first content group entered three times
  from +24px and three times from -24px. Live computed opacity/translate samples
  were between endpoints in both directions, not merely scheduled keyframes.
- Boundary reversals, subthreshold movement, reversal during entrance, rapid jumps,
  and no stuck invisible/transformed groups after settling.
- One unchanged, pointer-transparent stream renderer; moving playhead, pause across
  scrolling and resume, independent of section effects.
- Direct `#faq` load; three login/back/forward cycles with restored scroll position,
  landing listener removal and no accumulation. Login text survived background controls.
- FAQ keyboard interaction; live viewport resizing and bidirectional entrances at
  360, 390, 768 and 1440px; zero mobile stagger and no horizontal overflow.
- Runtime reduced-motion changes: no directional entrances/stagger, immediately
  readable content, successful return to motion. Text mutation/resize recovery and
  deliberately throwing animation initialization remained readable.
- Zero captured console errors or uncaught exceptions in this verification.

Other checks:

| Check | Result |
|---|---|
| Frontend and E2E TypeScript checks | Passed |
| ESLint on changed TypeScript files | Passed, no warnings/errors |
| Frontend unit tests | 28/28 passed |
| Production environment guard, Vite production build and dist preparation | Passed; existing bundle/compiler warnings |
| Actual local production Workers/public browser suite | 14/14 passed, including a new three-cycle direction/boundary/reduced-motion regression |
| `git diff --check` | Passed (existing CRLF conversion notices) |

Evidence: `e2e/artifacts/scroll/browser.log`, `workers.log`, `unit.log`, `build.log`;
`bidirectional-short.webm` is a 13.3-second recording of real wheel scrolling down
to the footer and back up. It was decoded in the browser and frames from both
directions visually inspected. The longer `bidirectional.webm` captures all three cycles. `desktop.png` and
`mobile-reduced.png` are supplementary layout evidence, not proof of movement.

The first automation attempts exposed test synchronization problems: a fixed 85ms
sample sometimes ran before the browser painted its first animation frame, and a
50ms boundary assertion sometimes ran before its queued scroll frame. Verification
now samples actual painted animation frames and waits for two requestAnimationFrames
after direct scroll jumps. The final full script passed; product behavior was not
weakened to satisfy these checks.

## Files changed for this task

- `src/components/landing/scrollReveals.ts` (new primitive)
- `src/components/landing/useLandingMotion.ts` (replaced one-time section observer;
  added per-node effect cancellation)
- `e2e/landing.visual.ts` (production browser regression)
- `e2e/scroll-reveals.browser.cjs` (repeatable CLI verification)
- `e2e/scroll-recording.cjs` (short recording workflow)
- `docs/SCROLL_ANIMATION_FIX.md` (this report)

## Limits

Browser coverage is Chromium with synthesized wheel scrolling and resized mobile
viewports. Physical touch/trackpad hardware and Safari/Firefox were not tested.
This task did not rerun authenticated backend flows because no authentication or
business logic changed. No deployment, scroll hijacking, forced smooth scrolling,
new animation library or user-facing language changes.

## 950ms refinement — 2026-11-06

Only shared section duration/stagger settings changed; hero, button/input/menu feedback,
stream speed/pause and renderer lifecycle did not change. Existing focus cancellation
immediately settles a group containing the newly focused control.

The updated `playwright-cli` verification passed **50 assertions** at port 3000.
It measured actual 950ms animation options and 70ms/capped-210ms delays, observed live
intermediate opacity and signed translation in both directions over three cycles,
and retested boundary reversals, fast scrolling, 360/390/768/1440 layouts, reduced
motion, missing AND throwing APIs, direct FAQ fragments, scroll restoration, listener
cleanup, focused-control visibility and independent stream pause/resume. No console
errors were captured. Evidence: `e2e/artifacts/scroll/slower-browser.log`.

`e2e/landing.visual.ts` asserts six 950ms entrances (three each direction), exact
signed offsets and no extra boundary restarts. Its timeout budget is now 60 seconds
for three real cycles under recording/SSR load; no endpoint/duration assertion was
weakened and no animation was sought/accelerated. One initial concurrent run exhausted
the old 30-second budget near its final assertions. Direct-link verification also
waits for hydration and actual settled styles instead of assuming a fixed hydration time.

The updated recording workflow saves `e2e/artifacts/scroll/slower-bidirectional.webm`
(20.966 seconds, decoded and representative down/up frames inspected).
The previous 13.3-second short recording documents the older timing and is not used
as evidence for the slower version. Frontend/E2E TypeScript, focused lint, 28 frontend
unit tests and production build passed. The final local production browser suite
passed **15/15**, including the updated reveal and recovery regressions.

Additional changed files for this refinement: `motionSettings.ts`, the existing
`scrollReveals.ts`, `useLandingMotion.ts`, `e2e/landing.visual.ts`,
`e2e/scroll-reveals.browser.cjs`, `e2e/scroll-recording.cjs` and these reports.

## Visual richness and pacing refinement — 2026-11-06

Software / Persuade on landing; Operate in the app. Rendered review found the hero
already had a focal image while lower sections needed local structure. Added paired
teaching/learning paths, nodes/plus intersections, a PeerPoint orbit and a FAQ message
motif, plus one quiet closing ellipse. Geometry uses consistent 1px strokes and
low-opacity palette colors. Mobile omits the bridge and reduces orbit density.
All decorations are assistive-hidden and pointer-transparent. No activity is invented.

Bright working surfaces retain their hierarchy: static header arcs, teach/learn chip
icons, paired endpoints for empty skills and a reusable original SVG composition for
empty exchange tabs. Working areas have no new ambient loop. Existing fast tabs,
cards, buttons and forms remain. Impeccable refinement/Operate guidance informed the
rendered review; no new independent detector score or palette/layout deal is claimed.
The user's requested reveals override design-taste's general scroll-reveal prohibition.

Final mobile screenshot review also caught the profile edit action squeezing the
name/bio into an unreadably narrow flex column despite no document overflow. The
mobile header now uses avatar/text columns with the edit action below the text.
The targeted regression requires at least 180px text width at 390px and reruns all
six routes/12 accessibility scans after the fix; content and edit behavior are unchanged.

### Final settings

| Effect | Current setting |
|---|---|
| Section groups | 1400ms, signed 24px, 90ms stagger capped at 270ms |
| Hero heading / main visual | 1600ms |
| Supporting copy / CTA | 1200ms / 1100ms, short 0–180ms offsets |
| Entrance easing | cubic-bezier(0.22, 1, 0.36, 1) |
| Reveal frames | opacity 0.18 → 0.7 at offset 0.65 → 1, with a gentle final 8px settle |
| Connector trace | bounded 1800ms stroke-dashoffset entrance |
| Stream | dedicated 0.7 speed; 8–12s bases become approximately 11.43–17.14s |
| Feedback / buffer / noise threshold | existing ~150–220ms / 32px / 6px |

Still native WAAPI/CSS, without GSAP or another dependency. Traces share the existing
reveal lifecycle; per-group cancellation also clears descendant traces. No additional
scroll observer or per-frame React state. Complete SVG paths are the initialization
fallback. Focus immediately settles content. All new decoration animation is bounded,
so existing pause/resume controls still cover all continuous stream/workflow motion.
Stream duration and phase scale together; scroll direction never resets the playhead.

### Newly executed checks (separate from historical results above)

- Live `playwright-cli`, port 3000: **51 assertions passed**, with actual intermediate
  opacity/translate samples beyond the new 0.18 starting value, three down/up cycles,
  1400ms/90ms/270ms timing, 70% stream duration, boundary reversals, fast jumps, focus,
  direct fragments/history/listener cleanup, 360/390/768/1440 widths, reduced motion
  and missing/throwing APIs. No captured console errors.
- Local production Workers/public suite: **16/16 passed**, including 1600ms hero,
  1800ms trace and slower-stream options, decorative SVG semantics, pause/reduced
  motion, and login/signup/recovery hydration and keyboard validation.
- Existing emulator auth/onboarding/profile subset: **7/7 passed**.
- Recovery emulator suite: **2/2 passed** (genuine reset/invalid/reused/weak-password
  cases, old/new login, offline/deadline retry and duplicate guard). An initial test
  typed into the departing recovery form before login mounted; waiting for its
  password field removed this navigation race. Authentication code did not change.
- Targeted application visuals: **1/1 passed**, **12 AXE A/AA scans with zero
  violations** on dashboard/profile/discovery/sessions/calendar/subscription at
  1440/390px; no overflow, app stream renderer or page exceptions.
- Frontend/E2E TypeScript, focused ESLint, production guard/build/dist preparation,
  whitespace check and **28/28 frontend unit tests passed**. Existing build warnings
  remain. No full backend/platform audit was repeated.

Evidence: `e2e/artifacts/scroll/rich-{browser,layouts,workers,auth,recovery,app,typecheck,lint,build,unit}.log`.
`refined-motion.webm` is 29.566 seconds of fresh hero entry and real wheel scrolling
in both directions; it was decoded and representative frames inspected. Public shots:
`rich-hero-{desktop,mobile}.png`, `rich-how-desktop.png`, `rich-points-desktop.png`.
Fresh app shots: `refined-<route>-{1440,390}.png`. Profiles are controlled emulator data.

### Files changed in this refinement

- Landing: `motionSettings.ts`, `useLandingMotion.ts`, `PeerLightStream.tsx`,
  `EditorialLanding.tsx`, `landing.css`; new `ExchangeLines.tsx`, all under
  `src/components/landing/`.
- Shared app: `src/components/SkillTags.tsx`, `UserDashboardSwapsAndSkills.tsx`,
  `app-theme.css`; new `ExchangeEmptyMark.tsx`.
- Header classes only: `src/routes/matches.tsx`, `sessions.tsx`, `calendar.tsx`,
  `subscription.tsx`.
- Tests: `e2e/landing.visual.ts`, `scroll-reveals.browser.cjs`, `scroll-recording.cjs`,
  `recovery.regression.ts`, `recovery.browser.cjs`; new `richness.regression.ts`
  and `richness.playwright.config.ts`.
- This motion report and DESIGN.md's requested motion description.

Limits: Chromium synthetic scrolling/mobile viewports; not physical hardware or
Safari/Firefox. Real hidden-tab lifecycle remains unverified; existing handlers are
preserved. Production email/OAuth/hosted completion/expiry remain outside emulator
evidence (PASSWORD_RECOVERY.md). Earlier undeployed security fixes/release gates
are unchanged. No deployment or production mutation.
