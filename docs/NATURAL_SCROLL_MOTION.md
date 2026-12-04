# Natural landing scroll motion

Verified locally on 2026-11-12. Scope: public landing motion only; existing uncommitted product and stabilization work preserved.

## Reference and diagnosis

Inspected [IELTS Zone Fergana](https://ieltszonefergana.uz/uz/) visually in the browser, including scrolling in both directions. The text-fetch service could not reach the site, but the browser loaded it successfully. Computed styles on observed reference cards used a 500ms opacity transition and a 600ms translate transition with `cubic-bezier(0.2, 0.75, 0.2, 1)`. These observations describe sampled elements, not every animation on that site. Its root used native `scroll-behavior: auto`.

PeerSwap's section entrances lasted 1400ms, moved 24px, and passed through an intermediate keyframe at 65%. The two interpolated segments could produce an uneven velocity change. Step cards previously entered as one group. Long durations kept content partially transparent while the visitor continued scrolling.

Reviewed Animate UI's official [Fade](https://animate-ui.com/docs/primitives/animate-ui/fade) and [Slide](https://animate-ui.com/docs/primitives/animate-ui/slide) documentation as pattern references, plus its [MIT + Commons Clause license](https://github.com/imskyleen/animate-ui/blob/main/LICENSE.md). No library code, reference-site assets, or new dependencies were imported. Existing Web Animations API code supplies the implementation.

## Changes

| Setting | Previous | Current |
| --- | --- | --- |
| Section entrance | 1400ms / 24px | 600ms / 18px |
| Easing | `(0.22, 1, 0.36, 1)` | `(0.2, 0.75, 0.2, 1)` |
| Section stagger / cap | 90ms / 270ms | 70ms / 140ms |
| Hero headline and workflow | 1600ms | 800ms |
| Supporting text / actions | 1200ms / 1100ms | 600ms / 600ms |
| Connector trace | 1800ms | 1100ms |

Entrances use two keyframes for continuous interpolation. Individual step cards and FAQ items animate instead of their enclosing lists, avoiding nested reveal transforms. The ambient stream speed remains unchanged.

Native scrolling, direction detection, offscreen re-entry, boundary hysteresis, batched geometry reads, focus cancellation, reduced-motion behavior and fully visible failure fallbacks remain in place. Reveals animate opacity and translate, without animating layout dimensions. No scroll hijacking was added. Device-specific frame-rate guarantees were not measured.

## Files changed for this task

- `src/components/landing/motionSettings.ts`
- `src/components/landing/useLandingMotion.ts`
- `src/components/landing/scrollReveals.ts`
- `e2e/landing.visual.ts` — motion expectations only
- `e2e/natural-motion.playwright.config.ts` — focused local Workers runner
- `e2e/natural-motion.regression.ts` — motion regressions
- `DESIGN.md` — current motion settings
- `docs/NATURAL_SCROLL_MOTION.md`

## Verification

- Frontend and E2E typecheck: passed before and after changes (`npm run typecheck`).
- Production build: passed (`npm run build`).
- ESLint on the six changed TypeScript files: passed, zero errors.
- Full repository ESLint: failed with 253 formatting errors and 12 warnings outside the changed files. Unrelated work was not reformatted.
- Chromium against the freshly built Worker through local Wrangler: **6 passed in 31.6s**, one worker, zero retries.
- Manual browser review of forward and reverse scrolling: completed on the local Vite preview.

The focused suite covers real wheel entrances and intermediate opacity, exact easing/duration and card stagger, reverse re-entry without boundary flicker, hero pacing and connector bounds, mobile overflow, keyboard FAQ activation, live reduced motion, and unavailable animation API/restored-scroll visibility. Tests explicitly wait for hydration before probing motion; opaque SSR fallback is not treated as proof that animation initialization has completed.

Run after the production build:

```sh
node node_modules/@playwright/test/cli.js test --config e2e/natural-motion.playwright.config.ts
```

The runner uses local Wrangler only. Browser requests outside `127.0.0.1:8787` and WebSockets are blocked; cloud credentials are cleared for its server process. No production Firebase data or remote deployment was used. No backend, security-rule, package or lockfile changes were made for this task. Unrelated product journeys and the full backend test suite were not rerun for this motion-only change.

Screenshots and videos are generated under `e2e/artifacts/natural-motion/`. Existing historical recording helpers with earlier timing assumptions are not the verification source for these settings. No commit, push or deployment was performed.
