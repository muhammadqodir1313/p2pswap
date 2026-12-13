# Motion visibility fix — 5 November 2026

## Observed cause

Playwright CLI inspected `http://127.0.0.1:3000/` and confirmed the actual route renders `EditorialLanding`. `landing.css`, the global stylesheet and `components/motion.css` load; selectors match and animation-start events fire. Reduced motion was false in the inspected browser. No missing CSS import, unmounted homepage, missing GSAP registration or disabled animation engine was found.

The implementation was incomplete and too subtle: the heading ran for 320ms with 0/40/80ms delays and started at opacity .55; the description used a 220ms fade, with its first SSR animation starting around 108ms before first contentful paint at 128ms in the recorded diagnostic; the CTA computed `animation-name: none`. Only two heading groups had IntersectionObserver triggers, and they used 360ms transitions from opacity .65. Most below-fold content had no reveal. These observations are saved in `e2e/artifacts/motion/diagnose-current.txt` (browser diagnostic function).

## Implementation

- Replaced the separate homepage CSS/observer entrances with one lifecycle-managed native Web Animations API controller. No dependencies added.
- Heading lines run 600ms, staggered 75ms with a 150ms cap; description follows at 225ms for 550ms; CTA follows at 300ms for 500ms. The complete sequence settles by 800ms after initialization. A hidden document defers the entrance until visible.
- All four below-fold sections reveal their content groups for 550ms, with 70ms stagger capped at 140ms. Each section runs once per mounted page, using IntersectionObserver and native scrolling.
- Content defaults to fully visible. No persistent hidden CSS or inline styles are installed. Unsupported animation/observer APIs leave content available. Preference changes cancel running animations. Keyboard focus immediately reveals the focused action.
- Removed the former hero CSS keyframes and description fade so no property has competing animation engines.
- Landing controls use 180ms hover/press feedback; shared buttons use 180ms feedback and 2px hover lift. Actual interactive match cards retain 2px lift with a smooth reset; static instructional cards remain static.
- Existing shared menu/tab/dialog/accordion transitions and Radix accessibility semantics are retained and browser-tested.

## Exact product source files changed

1. `src/components/landing/useLandingMotion.ts` — new coordinated hero and once-only section lifecycle.
2. `src/components/landing/EditorialLanding.tsx` — connects the controller to the rendered route and removes its previous partial observer.
3. `src/components/landing/landing.css` — removes competing entrances; adjusts landing hover/press feedback.
4. `src/components/motion.css` — changes shared feedback duration to 180ms and button hover lift to 2px.

This report is the additional documentation file: `docs/MOTION_VISIBILITY_FIX.md`. Existing unrelated work in the checkout was preserved. No backend, authentication, package, brand, content, route-history or deployment changes were made.

## Checks completed

- `npm run typecheck`: passed.
- `npm run lint`: passed with the existing warnings, zero errors.
- `npm run test:unit`: 24/24 passed.
- `npm run build`: passed, including production guard, client/server output and SSR dist preparation. Existing chunk-size/plugin warnings remain.
- Impeccable detector on the changed homepage component: `[]`.
- Playwright CLI homepage checks: 27 assertions passed, including fresh-load heading/description/CTA timing, actual computed opacity/position changes, all four section reveals, no replay on re-entry, button hover/press, keyboard FAQ opening/closing, rapid story changes, mobile widths 390/768 across Uzbek/English/Russian, reduced-motion fresh load, and unavailable-animation/observer fallback.
- Temporal samples prove movement rather than merely checking animation names: first heading opacity .27 / offset 17.6px around 60ms, opacity .61 / offset 9.4px around 156ms, and opacity 1 / no offset at completion. CTA was visibly mid-transition around 357ms and settled by completion. All five hero items were sampled.
- Playwright CLI component checks: 26 assertions passed for the actual shared Button, MatchCard, Dialog, DropdownMenu, Tabs and Accordion components mounted in an isolated, local-dev-only browser fixture. Covered card/button hover reset, press, repeated dialog opening, focus containment/restoration, menu keyboard navigation, rapid tabs, accordion transitions, mobile dialog fit and reduced motion.
- Both verification runs reported zero uncaught page errors and zero console errors. The component checks did not sign into production or mutate backend data; authenticated business journeys were not rerun.
- After continuation, restarted the development server as a hidden background process, checked the live homepage again, and confirmed all content settles visible with zero running animations and no console errors. Server remains on port 3000.

## Recording evidence and reproduction

Git-ignored artifacts under `e2e/artifacts/motion/`:

- `homepage-motion-final.webm`: 8.6-second browser recording of fresh navigation, hero sequence, hover/press, story change, native scrolling and FAQ interaction. Playback was checked in Chromium; video metadata reports 800x450 (scaled recording).
- `controls-motion-final.webm`: actual shared components demonstrated in the explicitly labeled test fixture, not an authenticated product journey.
- `verify-homepage-final.txt`, `verify-controls-final.txt`: Playwright CLI function sources. Run with `playwright-cli run-code --filename=<path>`; homepage fallback testing changes only its isolated browser context.
- `primitives-fixture.tsx`: local-dev-only React fixture importing existing components. Not imported by the app and not shipped in the production build.
- `record-homepage-final.txt`, `record-controls-final.txt`: recording scripts.
- `build-final.log`, `lint-final.log`: check logs.

Read the installed javascript-animation, gsap-web, design-taste-frontend, impeccable and playwright-cli skills. Impeccable's scoped motion guidance, Taste's interaction consistency and Playwright verification apply here. The canvas-film output of javascript-animation does not fit this DOM UI. GSAP is not installed and the sequence/once-only observer do not require it. Native WAAPI reuses browser capabilities without adding an engine or dependency. The user's explicit section-reveal request takes precedence over generic skill advice against such reveals.

Limits: Chromium desktop/mobile viewport testing, not physical-device or cross-browser certification. Full authenticated/backend E2E flows were not rerun; shared authenticated controls were tested directly without accounts. Browser reduced-motion preferences intentionally suppress spatial entrances. No deployment performed.
