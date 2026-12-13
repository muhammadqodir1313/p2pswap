# PeerSwap — Landing, Dashboard and Calendar motion

Date: 17 November 2026. Scope: frontend presentation, isolated synthetic verification. No deployment, commit, push, dependency installation, backend changes or Windows security changes.

## Implemented result

- Landing sections now enter from 28px with a stronger decelerating curve. Cards also scale from 0.96. The existing skill exploration grid participates in the reveal sequence.
- Existing decorative workflow wires, exchange geometry and FAQ illustration now follow continuous scroll progress. Upward scrolling reverses their position exactly; essential text remains stationary.
- The shared public backdrop now separates its static filtered glow from animated strokes, preserving its geometry while avoiding repeated glow rasterization during motion.
- Dashboard retains its existing entrance, reflow, page-exit and message architecture. Added a finite welcome emphasis, restrained CTA icon feedback and short skill-content fades.
- Calendar uses the existing workspace theme preference across client navigation and refresh, including Radix portals. Its mock provider, fixed sample clock, local data provenance and separate language selector remain unchanged.

Read before implementation: `AGENTS.md`, motion audit, UI redesign specification/report, UI integration audit, Dynamic Motion report and FFmpeg-free report. Current source and working-tree hashes were checked independently. This task uses native CSS/WAAPI; no component was imported and no new library API or license dependency was introduced.

## Exact application and test changes

| File | Change |
|---|---|
| `src/components/landing/motionSettings.ts` | Section distance/stagger and deceleration curve |
| `src/components/landing/useLandingMotion.ts` | Opacity/scale reveal endpoints; install and clean up parallax |
| `src/components/landing/scrollReveals.ts` | Include skill exploration; cache layout bounds until content/size changes; compensate scale when measuring boundaries |
| `src/components/landing/scrollParallax.ts` — new | Cached section geometry, scroll-progress translation, pause/reduction/cleanup |
| `src/components/landing/ExchangeWorkflow.tsx` | Mark decorative wires as a scroll layer |
| `src/components/landing/ExchangeLines.tsx` | Mark decorative exchange SVGs as scroll layers |
| `src/components/landing/EditorialLanding.tsx` | Mark the decorative FAQ illustration as a scroll layer |
| `src/components/landing/PeerLightStream.tsx` | Separate unchanged static glow/strands and animated pulse paths into aligned SVG surfaces; share immutable strand geometry |
| `src/components/landing/stream.css` | Align and composite the two viewport surfaces, preserving mobile/reduced-motion rules |
| `src/components/workspace/workspace.css` | Dashboard microinteractions; shared dark tokens also apply to explicitly themed portals |
| `src/components/AppHeader.tsx` | Remove Calendar route theme override; expose shared toolbar and workspace styling there |
| `src/components/AppNavigation.tsx` | More portal uses `app-dark`, following the shared preference |
| `src/design-tokens.css` | Remove automatic dark overrides on Calendar descendants and dialogs; retain dormant legacy alias |
| `e2e/natural-motion.regression.ts` | Update intentional timing/distance expectations; wait for an advancing frame after the new zero-opacity starting frame |
| `e2e/landing.visual.ts` | Update intentional forward/reverse distance expectations |
| `e2e/phase2-motion.browser.mjs` — new | Real component fixture, inert services, before/after screenshots, theme and scroll assertions, timing and accessibility probes |

This report and supporting files live under `docs/evidence/phase2-motion/`. Support runners there adapt the existing isolated harnesses; they are not application entry points.

## Landing animation inventory

All new reveal effects are WAAPI with `fill: backwards`; finished effects release their properties. Content has no persistent hidden base style. The shared landing curve is now `cubic-bezier(0.22, 1, 0.36, 1)`.

| Target / source | Trigger | Duration / delay | Movement / opacity / ownership |
|---|---|---|---|
| Hero eyebrow, description, actions — `useLandingMotion.ts` | Ready/hydrated entrance | 600ms; 0 / 70 / 140ms | Y12 / 14 / 14px → 0; opacity 0 → 1; no scale |
| Hero headline spans | Ready/hydrated entrance | 800ms; 70ms stagger capped at 140ms | Y18px → 0; opacity 0 → 1 |
| Search label | Ready entrance | 650ms / 70ms | Y8px → 0; opacity 0 → 1; inputs excluded |
| Hero workflow card | Desktop ready; mobile intersection ≥18% | 800ms; desktop 70ms base + capped 70ms stagger, mobile zero | Y18px → 0; opacity 0 → 1; existing 800ms pacing retained |
| Section heading/support groups, FAQ rows, teaching and closing CTA groups — `scrollReveals.ts` | Viewport entry and full offscreen re-entry | 600ms; desktop sibling index ×90ms, capped 270ms; mobile zero | Y±28px → 0; opacity 0 → 1; direction follows scrolling |
| How steps, skill exploration heading and skill cards | Same entry/re-entry; new category cards are collected | 600ms; same stagger | Cards scale .96 → 1; Y±28px → 0; opacity 0 → 1. No grid-parent entrance is stacked on these cards |
| PeerPoints groups, if already enabled by existing product mode | Same section entry | 600ms / same stagger | Existing visual also scales .96 → 1. Feature availability unchanged; dormant branch not enabled for testing |
| `[data-exchange-line]` connector paths | Their containing group's reveal | 1100ms / 0 | Stroke dash offset 1000 → 0; same curve; bounded WAAPI, not scroll parallax |
| Workflow wires `[data-scroll-depth="24"]` | Actual scroll progress | No duration, delay or temporal easing | Individual translate: −12px … +12px over the section's viewport passage |
| Exchange SVGs, depth 36; optional orbit depth 24 | Actual scroll progress | No duration or delay | Translate −18px … +18px, or −12px … +12px; no opacity mutation |
| FAQ decorative mark, depth 20 | Actual scroll progress | No duration or delay | Translate −10px … +10px; text stays still |
| CTA/login — `landing.css` (preserved) | Hover/press | Transform/color 180ms; icon feedback 160ms | Existing lift/press and icon shift; hover transform independent of WAAPI translate/scale |
| Steps/cards — landing and skill-interaction CSS (preserved) | Hover, keyboard focus, selection | Card feedback 180–200ms; icon 220ms; light sweep 580ms; glyph 440ms; selection 260ms | Existing bounded card light and icon response; no new loop |
| Search popup/category controls (preserved) | Open/change/hover | Popup 160ms; categories 160ms | Popup opacity .4 → 1, Y−4px → 0; categories color feedback |
| FAQ details (preserved) | Open/close | 220ms | Height/opacity with discrete content visibility where supported; native details fallback |
| Light stream (preserved) | Visible, unpaused, no reduced motion | `(8…12)/.7` seconds, negative strand phase | Existing 28 SVG pulse paths, linear repeating dash flow; pause control retained |
| Workflow example (preserved) | Visible, unpaused, no reduced motion | 12s linear cycles; existing phased delays | Existing border highlight, wire dash flow and illustrative status opacity; no real presence or analytics |

### Before / after

| Category | Before | After |
|---|---|---|
| Section reveal | 600ms, 18px, opacity .18 → 1 | 600ms, 28px, opacity 0 → 1 |
| Section curve | `(.2,.75,.2,1)` | `(.22,1,.36,1)` |
| Desktop section stagger | 70ms, cap 140ms | 90ms, cap 270ms |
| Appropriate card reveal scale | None | .96 → 1 |
| Skill exploration reveal | Outside section collector | Heading and individual cards included |
| Scroll-linked movement | None | Direct progress translation on decorative layers |
| Backdrop rendering | Filtered glow and moving strokes in one SVG | Static glow and pulses on separate aligned surfaces; same 28 strand paths and pulse timing |
| Dashboard welcome emphasis | Existing 380ms group entry | Same group entry + child opacity emphasis 400ms |
| Dashboard skill readiness | Immediate content swap | Child opacity 180ms, second row delayed 75ms |
| Dashboard CTA icon | Existing shared feedback | Independent 2px/−2px translate over 180ms |
| Dashboard CTA press | Shared duration | 100ms while pressed |
| Calendar theme | Forced dark route and dialog rules | Shared persisted Light/Dark preference |

The faster early deceleration makes the larger reveal legible without delaying interaction. Stagger is bounded, so large lists do not create long waits. Mobile stacked reveals retain zero delay because scrolling already separates their arrival.

## Scroll and interruption strategy

Parallax uses `p = clamp((scrollY + viewportHeight − sectionTop) / (viewportHeight + sectionHeight), 0, 1)` and `translateY = (p − .5) × depth`. It is a position mapping, not a time animation: returning to the same scroll position returns to the same decoration position. The portable rAF approach avoids a new library and scroll-timeline compatibility dependency.

Section top/height are cached and invalidated on size changes. Reveal bounds are also cached until content/size changes rather than repeatedly reading every card's computed style on scroll. Scroll events schedule at most one frame and do not call React state setters. Reads precede writes. Only decorative SVGs/spans own these continuous translations; their containing reveal/hover elements have different owners. No permanent `will-change` was added.

The existing backdrop was a measured paint bottleneck: animated stroke updates shared a surface with static SVG glow filters. A transient DOM experiment measured p95 149ms normally, 18ms with filters removed, and 18ms with filters preserved but separated from the animated strokes. The implementation keeps the glow, gradient, geometry, colors, 28 pulse paths, timings and pause behavior. Two aligned viewport SVGs use `translateZ(0)` for compositing; there is no document-sized canvas or promotion of the card collection. This shared presentation component is also used by auth screens; no authentication behavior changed.

Reveals remain fully visible after completion. A group rearms only after leaving the viewport completely by 32px; upward re-entry uses −28px. Sub-6px direction noise is accumulated rather than treated as a direction change. Minor jitter never resets an already visible group. Resize/restoration settles visible content instead of hiding it again. Focus cancels a containing reveal. Cleanup cancels owned animations and removes observers/listeners/inline parallax properties.

Reduced motion clears parallax, cancels reveal movement and disables existing decorative CSS motion. Unsupported or failing WAAPI leaves normal visible DOM. The existing pause control freezes decorative scroll layers; resume catches up to current position. No essential content visibility depends on parallax support.

## Dashboard polish and preserved behavior

Welcome emphasis is a finite 400ms child opacity effect; hover/focus rotates only its small Sparkles icon over 400ms. CTA icons move 2px diagonally over 180ms. Press feedback uses 100ms. Newly mounted skill rows fade for 180ms with a 75ms second-row offset; ordinary React renders keep their nodes and do not replay CSS animations.

Existing 380ms page-region entry, 400ms card entry, 75ms/capped 225ms list stagger, 200ms card hover, 320ms navigation indicator and safe 160ms inert page-exit snapshots remain intact. Partner card interactions and navigation needed no additional owner. Existing loading grid geometry, private history suppression, first-live-message handling, burst completion, drafts, consent focus restoration and prepend anchoring were regression-tested. No chat implementation changed.

## Calendar root cause and theme fix

Three independent forced-dark paths existed:

1. `AppShell` assigned `calendar-dark` for the Calendar route and forced navigation's dark prop.
2. Calendar was excluded from the workspace theme toolbar and scoped workspace styling.
3. `design-tokens.css` applied dark custom properties to `.peer-app:has(.calendar-v2)` and every `.cv-dialog`, including portals outside the shell.

The route now gets `app-light` or `app-dark` from the existing `useWorkspaceTheme` hook and `peerswap:ui-theme` storage contract. No new theme state/provider/key was introduced. Calendar participates in the same workspace shell and toolbar. Removing the descendant/dialog overrides lets its existing semantic grid, cells, event cards, controls, text, borders, focus and selected styles resolve consistently.

The existing `:root:has(.peer-app[data-peer-theme="app-dark"])` rule supplies dark tokens to body portals; the default workspace root rule supplies light tokens. Explicitly themed More portals now use the same `app-dark` token selector. The unused `calendar-dark` compatibility token block remains for legacy code; active Calendar presentation no longer requests it.

No Calendar component, model, provider, preview runtime, booking function, sample clock, data adapter or language behavior changed. English Calendar still uses its own existing selector; the workspace preference is not silently substituted for it.

## Verification and evidence

Fixture boundary: actual landing, Dashboard, Discover, Chats, Profile and Calendar components; synthetic identity and inert service adapters; actual local Calendar mock provider. Build input assertions exclude real Firebase/Auth SDK modules. HTTP and WebSocket traffic outside each loopback fixture is blocked. These results do **not** certify real authenticated Firebase integration.

| Check | Result |
|---|---|
| Application TypeScript and e2e TypeScript | Passed |
| Scoped ESLint, changed TS/TSX and test harness | Passed |
| Calendar, lifecycle, notifications, QA, landing-skills and navigation unit tests | 121 passed, 0 failures |
| Existing workspace browser suite | 42 checks passed; 0 runtime errors, 0 external requests |
| Existing focused motion checks | 17 passed, including message interruption/history/drafts, hover ownership and layout geometry |
| Existing landing/natural-motion suite | 6 passed; duration/distance expectations updated, assertions preserved |
| Existing public interaction screenshot runner | Passed with 15 timestamped screenshots, including signup/login focus and backdrop pause/resume |
| Phase 2 fixture | Passed at 390, 768, 1024, 1440px; no document horizontal overflow |
| Light → Calendar → Dashboard, Dark → Calendar → Dashboard | Passed via client links in Uzbek and English |
| Refresh while on Calendar | Both themes persisted; grid and portal computed color schemes matched |
| Calendar language and mock sample clock | Both supported languages exercised; +15 minute advance and reset-on-refresh behavior passed |
| Accessibility | Existing five workspace views: zero axe violations; Calendar page/dialog × both themes × both languages: zero; stable reduced-motion landing: zero |
| Reduced motion, keyboard, failed WAAPI | Visible content, cleared spatial parallax, usable focus and API failure fallback passed |
| Production build | Guard, Vite build and SSR dist preparation passed in owned temporary mirror, without copying `.env` files or serving production configuration |
| FFmpeg | Video remains off; no recording calls added; deny-only launch guard recorded zero attempts |

Initial natural-motion sampling assumed the first animation frame already had opacity greater than zero. The new authored start is exactly zero, so that test now waits for an advancing real frame before keeping its existing mid-animation assertions. Five other tests passed on that first run; all six passed after this observation fix. Initial diagnostic output is retained in `natural-initial-results.json`.

Evidence:

- [Before/after gallery](evidence/phase2-motion/review.html)
- [Shared public/auth interaction screenshots](evidence/phase2-motion/public-screenshots.html)
- [Timestamped scroll positions, theme colors and assertion results](evidence/phase2-motion/after/results.json)
- [Frozen before results](evidence/phase2-motion/before/results.json)
- [Phase 2 browser trace](evidence/phase2-motion/after/trace.zip)
- [Workspace regression results](evidence/phase2-motion/regression/after/results.json)
- [Focused motion metrics](evidence/phase2-motion/regression/after/motion-metrics.json)
- [Natural-motion test results](evidence/phase2-motion/natural-results.json)
- [Production build log](evidence/phase2-motion/build.log)
- [File preservation checks](evidence/phase2-motion/scope-check.json)

There are 16 before and 31 after Phase 2 PNG screenshots, including four responsive widths, both Calendar themes, localized portals, CTA feedback, reduced motion and five timestamped scroll positions. No video artifact or FFmpeg-dependent test is required for this coverage.

The additional 15 public interaction screenshots are in `e2e/artifacts/ui1/motion/2026-11-17T15-34-54-268Z/`; the linked gallery presents them without copying or converting video.

## Performance observations and limits

Measured scroll reversal at 1440px returned the workflow layer to exactly the same computed translations: Y0 → −1.055px, Y200 → 1.527px, Y400 → 4.108px, Y200 → 1.527px, Y0 → −1.055px. These are one layer's sampled positions, not its entire authored travel range.

The final instrumented, screenshot-traced 4× CPU landing scroll probe sampled 60 frames: median 18.5ms, p95 34.2ms, maximum 40.8ms; 10 frames exceeded 25ms. The existing workspace route probe sampled 20 intervals: median 16.7ms, p95/max 750ms, with 708ms and 133ms long tasks. These headless/instrumented results do not establish smooth physical-device rendering or 60 FPS.

The untraced 4× CPU control used the frozen before bundle and final after bundle, 90 frames per probe:

| Probe | Median | p95 | Maximum | Frames >25ms |
|---|---:|---:|---:|---:|
| Before, normal motion | 77.3ms | 85.2ms | 141.1ms | 88/90 |
| After, normal motion | 19.7ms | 35.3ms | 46.0ms | 17/90 |
| Before, reduced motion | 16.8ms | 19.8ms | 21.3ms | 0/90 |
| After, reduced motion | 16.7ms | 18.8ms | 21.8ms | 0/90 |

See `before/performance-untraced.json`, `after/performance-untraced.json`, the unthrottled `performance-untraced-1x.json` files, and `after/render-cost-diagnostic.json`. These short sequential measurements show a substantial local improvement, with slow intervals still present; they are not a hardware certification or statistical benchmark across devices. The performance-only runner requires a visible landing and all 28 pulses before measuring, so an empty/error page cannot count as a fast result.

Without CPU throttling, normal-motion median/p95 changed from 76.0/84.5ms before to 16.7/18.2ms after. The final after probe had zero intervals over 25ms in that 90-frame sample. Device/GPU differences and longer sessions can produce different results.

Existing ambient SVG stroke loops and large-frame trace capture remain relevant costs. The glow surface was isolated rather than removed. No new ambient loop or large collection of promoted layers was introduced. Mid-range physical devices, Safari/Firefox, touch hardware and screen-reader testing remain outstanding. Native CSS/WAAPI is sufficient for this implementation; Motion for React would not by itself remove rendering or hydration costs and is not justified here.

A normal-motion axe probe can flag the existing illustrative `MISOL` label during a partly transparent animation frame. Stable reduced-motion content and the new Calendar theme surfaces pass. This does not certify contrast at every intermediate frame of existing decorative loops.

Production build retains existing large-chunk, path-plugin and chunking-option warnings. No bundle/configuration cleanup was added to this presentation task. Real SSR hydration timing and real authenticated navigation still need integration review; the isolated browser fixture mounts actual components client-side. Production SSR generation passed, but that is not a visual hydration recording.

## Protected-file preservation and review stop

The task-start SHA-256 baseline contains 631 existing files. Only the 14 listed existing frontend/test files changed; 617 remained byte-identical, no baseline file was deleted, and no unexpected modification was found. The two new source/test files are listed above. Evidence directories and generated screenshot artifacts are outside that source baseline.

In particular, Firebase Authentication, Firestore queries/writes/rules/routing, Cloud Functions, Calendar mock/domain/runtime files, chat consent/permission logic, PeerPoints/financial/session/subscription logic, product flags, production environment/configuration, deployment infrastructure, package manifests and lockfiles were preserved. Existing uncommitted work was retained. No production account or backend data was accessed. Nothing was deployed, committed or pushed.

Implementation stops here for visual review. Physical-device performance and authenticated integration remain review limitations, not claims of completed production certification.
