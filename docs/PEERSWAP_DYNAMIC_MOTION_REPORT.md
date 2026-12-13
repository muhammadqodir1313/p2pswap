# PeerSwap — Dynamic Motion Overhaul

Date: 2026-11-17 (Asia/Tashkent). Status: implemented locally for visual review. No deployment, commit or push.

## Result

The authenticated workspace now has visibly stronger, coordinated motion: 380ms region entrances, 400ms partner/request/notification entrances, 75ms stagger, a 320ms retargetable navigation indicator, 4px card lift, 300ms dialogs and a 360ms mobile sheet. This repairs property ownership and lifecycle defects rather than simply slowing the previous animations.

Existing CSS and native WAAPI were sufficient. No Motion/Anime.js package, other dependency, manifest or lockfile was added or changed. PeerSwap's logo, lime/black palette, Arial typography, routes, localization resources and supported product behavior remain.

The earlier redesign specification and its reference observations were reviewed alongside both audits. The supplied recordings informed the rail and interaction rhythm; they do not establish a complete rendered dashboard choreography. The motion here is an original PeerSwap treatment within the user's new timing targets, not a claim of frame-accurate reproduction.

## Defects fixed

| Finding                                                            | Implementation                                                                                                                                                                                                                                                                                                                                |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Entrance retains transform and blocks hover                        | Removed forward-filled CSS entrances. WAAPI entry/reflow uses individual translate; hover owns transform. Effects use backwards fill during delay, with no retained property ownership after completion. Browser comparison confirmed the old filled effect and the new released hover.                                                       |
| Parent/page + card displacement and opacity multiply               | The page wrapper stays static. Independent welcome/skills/header/filter/profile/thread regions are choreographed; RevealGroup owns its own direct children. Generic alert CSS is disabled where the same region has a WAAPI owner.                                                                                                            |
| Introduction unmount cuts off dialog close                         | Route dismissal remains immediate. An explicitly user-dismissed Introduction leaves a disposable 160ms visual copy with no IDs, roles, handlers, focus or pointer input; it is inert and aria-hidden, expires on finish/cancel, and is never used for security-driven removals. Shared Dialog restores a connected opener or the main region. |
| Delayed skills flash before entry                                  | Backwards fill covers the entire delay. Only owned animations are canceled. The profile supplies query readiness, so initial fetched skills do not replay as newly added items. Actual additions to an initialized empty list still animate.                                                                                                  |
| Consecutive messages cancel each other                             | Running bubble effects are tracked independently and finish independently. A new sequence update no longer cleans up the preceding message's animation.                                                                                                                                                                                       |
| First live message in an initialized empty conversation is skipped | Initialization is independent of numeric sequence zero. The readiness boundary distinguishes initial history from subsequent live arrivals.                                                                                                                                                                                                   |
| Only first six cards/notices animate                               | All newly mounted nodes in each batch enter, with a capped delay. Retained DOM nodes are not reintroduced on query refresh; changed grid positions use local reflow motion. Request lists use the same primitive.                                                                                                                             |
| Reduced-motion jumps and conflicting overrides                     | Live preference changes cancel WAAPI. Spatial hover endpoints are neutralized, including theme/arrow controls. Small 100ms color/border/opacity cues have explicit cascade precedence; loading remains understandable without movement.                                                                                                       |
| Indicator restarts from previous target                            | Retargeting reads the currently painted transform before cancellation and remeasures on relevant geometry changes. An interruption preserves the visible coordinate rather than the old target.                                                                                                                                               |
| Loading grid changes geometry                                      | Discover loading uses the same grid as results, reserves the scope-note row and shares a 420px minimum card/placeholder height. The fixture measured identical grid top and height before/after arrival. Longer real content can still grow naturally.                                                                                        |
| Client route mounts briefly reset a saved theme                    | A small external preference store reads the existing browser key consistently across client route mounts, with a matching server snapshot and optional in-memory fallback. No auth/provider or production configuration changed.                                                                                                              |

## Exact application files changed

Fifteen pre-existing files changed relative to the motion task's captured 727-file baseline:

- `src/components/AppHeader.tsx`: uses the persistent presentation preference hook.
- `src/components/AppNavigation.tsx`: interruption-aware indicator, geometry observers and cleanup.
- `src/components/PartnerDiscovery.tsx`: loading geometry and reserved scope-note row.
- `src/components/SkillTags.tsx`: presentation readiness passed into the existing list hook.
- `src/components/chat/Consent.tsx`: user-dismissed Introduction visual exit.
- `src/components/chat/Conversation.tsx`: initial-history readiness for message animation; send/read/block logic unchanged.
- `src/components/motion.css`: portal, button and reduced-motion presentation values.
- `src/components/ui/dialog.tsx`: focus fallback when an opener no longer exists.
- `src/components/workspace/WorkspaceMotion.tsx`: independent region and append-only message choreography.
- `src/components/workspace/WorkspaceReveal.tsx`: bounded new-batch entry and stable keyed reflow.
- `src/components/workspace/workspace.css`: removes old animation owners, refines hover/state feedback, reserves grid geometry and corrects reduction rules.
- `src/design-tokens.css`: shared duration/easing values.
- `src/lib/motion.ts`: list fill, ownership, initialization and visual snapshot treatment; unchanged-key updates avoid unnecessary snapshot work.
- `src/routes/chats.tsx`: presentation wrapper around existing request-card mapping.
- `src/routes/profile.tsx`: passes existing profile query readiness to SkillTags; handlers/payloads unchanged.

New source files:

- `src/components/workspace/motion-runtime.ts`: shared WAAPI values, safe playback and disposable visual exits.
- `src/components/workspace/useWorkspaceTheme.ts`: browser preference subscription; no additional provider.

New QA/delivery files: `e2e/dynamic-motion.browser.mjs`, this report, and `docs/evidence/dynamic-motion/` containing baseline hashes, before/after screenshots, measurements, traces, build output and the review gallery.

## Final motion specification

Primary deceleration: `cubic-bezier(.2,.75,.2,1)`. Indicator settlement: `cubic-bezier(.22,.9,.24,1)`. Disposable visual exits: `cubic-bezier(.4,0,1,1)`. These are intentionally monotonic easing curves with a spring-like settlement, not a physics spring or a bounce simulation.

| Category                        | Before                                                                         | Final                                                                                                                               |
| ------------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| Page/section entrance           | Whole page 240ms/8px plus nested 260ms/8px                                     | Independent regions 380ms, translateY18px→0, opacity .3→1; 75ms steps capped at150ms; no moving page ancestor                       |
| Cards / request cards / notices | 260ms, 45ms steps, only first six, fill both                                   | 400ms, translateY18px→0, opacity .25→1; new-batch 75ms steps capped225ms; backwards fill only                                       |
| Eligible page exit              | No outgoing visual                                                             | 160ms, Y0→-6px, opacity1→0; inert visual only on settled Dashboard/Discover/partner link navigation                                 |
| Sidebar indicator               | 220ms from previous target                                                     | 320ms from currently painted Y to measured Y; no overshoot                                                                          |
| Card hover / shadow             | 2px lift often masked by entry; shadow220ms                                    | 4px lift over200ms, border160ms, pseudo-shadow opacity220ms; geometry and shadow have separate owners                               |
| Button hover / press            | 2px hover; 100ms press                                                         | 3px hover over160ms; immediate100ms Y+1px/scale.985 press; original handlers remain synchronous                                     |
| New message                     | 180ms, Y4px, opacity .5→1                                                      | 240ms, Y8px, opacity .35→1; zero stagger; independent effects; no history replay                                                    |
| Skill addition / reflow         | 220ms; 30ms add stagger; no delay fill                                         | 280ms, add Y6px/.4→1; 65ms stagger capped130ms; movement uses measured delta and backwards fill                                     |
| Skill removal                   | 140ms; abrupt starting opacity .7                                              | 160ms, opacity1→0/Y0→-6px on inert snapshot; actual item removed immediately                                                        |
| Dialog                          | 220ms, subtle zoom; Introduction close cut short                               | 300ms open, scale.97→1 and opacity0→1; normal close180ms; user-dismissed Introduction copy160ms                                     |
| Mobile Sheet                    | 280ms open /140ms close                                                        | 360ms open /220ms close; existing full-panel translate and focus lifecycle                                                          |
| Notification read/status        | Immediate visual change                                                        | Background/border220ms, status color160ms; acknowledgement still depends on existing result, without fake success or delayed writes |
| Skeleton / busy spinner         | 2000ms pulse /900ms rotation                                                   | Kept; matching placeholder geometry; motion removed under reduction while existing loading text/state remains                       |
| Reduced motion                  | Global overrides made attempted soft transitions ineffective; raw hover jumped | No spatial motion; active WAAPI canceled; optional100ms control color/opacity feedback; no delayed content                          |

Actual computed browser values confirmed Sheet open360ms and dialog open300ms, with the expected primary curve and dialog entry scale.97. Timing payloads for all 12 fixture cards recorded400ms, delays0/75/150/225ms with the 225ms cap applied to later cards, and backwards fill.

The optional page exit is deliberately limited. It does not intercept, prevent, wait for or postpone navigation. It is skipped for modified/external links, same-path changes, ongoing entrances, browser Back/Forward, chat/private-history views and profile forms. No provider tree or actual outgoing interactive page is retained. New content becomes interactive immediately. Rapid navigation cancels/removes the prior page copy. The exit copy retains the scoped appearance and is hidden from accessibility/focus/input.

## Isolated browser verification

The harness bundles the real views, route components, shared controls and motion hooks with inert synthetic auth/data adapters. It asserts that real Firebase/auth SDK modules do not enter the bundle. HTTP and WebSocket access outside the fixture is blocked. No live account, emulator data, Firestore, Functions or deployment state is used or changed. Application backend modules/configuration are not rewritten for testing.

Before evidence uses the compiled bundle and styles captured before the motion edits. It is distinct from the current-source after bundle. Both are served only by an owned loopback fixture server and run in headless Chromium. Servers and browser contexts close in finally blocks.

Validation:

- Existing 42 presentation/regression checks passed before and after, including five pages at 390/768/1024/1440px, overflow, navigation alignment/history, Discover filtering/loading/empty/error states, form/action dispatch to synthetic adapters, request acceptance, messaging order, blocking, themes, English controls, keyboard focus and mobile More dismissal.
- Additional 17 focused motion checks passed: all12 cards/notices; no unchanged replay; hover release; initialized-empty first message and a fast burst; history remaining static; draft preservation across snapshot and tab changes; dialog focus/exit cleanup; delayed skill fill; skill removal cleanup; retained card identity during filtering; aligned inert page exit; loading geometry; rapid navigation; history prepend scroll anchor; and live reduced motion.
- Zero page errors and zero unexpected external requests in the primary fixture results.
- Axe reported zero violations across Dashboard, Discover, Profile, Notifications and an actual synthetic conversation view. This is automated fixture coverage, not a physical-device or screen-reader certification.
- Frontend no-emit TypeScript, E2E no-emit TypeScript and scoped ESLint passed. No unrelated backend test suite or video-dependent configuration was run.
- Production environment guard, Vite production build and distribution preparation passed in an owned temporary mirror with sanitized environment. No .env or service credentials were copied. Read-only public app configuration and pure `functions/src/chat-text.ts` were necessary compile inputs; backend files were not edited or executed as a service.

The initial build mirror lacked those two compile inputs and failed resolution; `build-initial.txt` preserves that result. Adding the missing read-only inputs fixed the mirror. The final complete build is recorded in `build-after.txt`; existing bundle-size/bundler warnings remain.

## Performance measurements and visual evidence

Open [the visual review gallery](evidence/dynamic-motion/review.html). It contains desktop/mobile/theme comparisons and a keyboard-accessible scrubber over actual frozen browser effect samples at 0/100/220/400/625ms. These samples are not a video or a frame-rate claim.

Browser evidence confirmed the old card's hover transform stayed atY0 while a finished forward-filled CSS animation remained. Afterward, the settled hover wasY-4px with no retained entrance animation. The loading fixture's grid remained at top 499.875px and height 420px before and after results appeared. Older-message pagination preserved the visible anchor within the 2px test tolerance and did not replay bubble animation.

The following is one matched 1.2-second headless route probe per version, under4× CPU throttling, including route rendering. It is not a statistical benchmark, an animation-only trace, or a production-device comparison:

| Measurement                   | Before | After |
| ----------------------------- | ------ | ----- |
| Frame interval samples        | 40     | 43    |
| Median interval (ms)          | 16.7   | 16.7  |
| 95th percentile interval (ms) | 133.3  | 16.8  |
| Maximum interval (ms)         | 383.34 | 416.7 |
| Intervals over 25ms           | 3      | 2     |

Recorded long-task durations: before [432, 111]ms; after [410, 90]ms. The maximum frame interval remains large during route work. The percentile difference from these small samples is not proof of a general speedup. **This work does not certify 60 FPS.**

See `before/motion-metrics.json`, `after/motion-metrics.json` and the screenshot/DOM `route-trace.zip` in each directory. Profile the production bundle on a physical mid-range device before claiming consistently fluid route rendering under load. No blanket will-change, layout-property animation on cards or second animation engine was introduced.

## Windows Smart App Control and FFmpeg

Windows Code Integrity event 3077 blocked Playwright's bundled `ffmpeg-1013/ffmpeg-win64.exe` during the initial video-enabled harness attempt. That failed attempt is not counted as successful verification. Its recording option was removed before the user's explicit FFmpeg investigation; subsequent and final verification uses screenshots, DOM assertions, timing measurements and browser traces, with no recordVideo/video calls.

Smart App Control was not disabled/bypassed. No security policy, allowlist, executable replacement, Playwright reinstall or alternate encoder was used. At the original motion delivery, the older natural-motion configuration and dedicated recorder still enabled video and were left unchanged pending approval. The user subsequently approved the two test-only fixes: the natural-motion configuration now explicitly disables video, and the dedicated recorder now captures timestamped PNGs instead of WebM. Assertions, interactions, screenshot-on-failure and trace-on-failure settings are preserved. See [the approved FFmpeg-free test follow-up](PEERSWAP_FFMPEG_FREE_TEST_REPORT.md) for fresh verification and exact scope. Screenshot/DOM tracing does not require the FFmpeg recorder.

## Scope preservation and limitations

`evidence/dynamic-motion/scope-check.json` compares the 727-file baseline: 15 existing frontend files changed, none disappeared, and all 87 checked protected inputs remain identical. In particular, Functions, Rules, Firebase/authentication/data-operation modules, product flags, calendar preview source, router/root providers/generated route tree, manifests/lockfiles and production configuration are unchanged. Existing uncommitted work remains. No PeerPoints, subscription, video-session or disabled session feature was enabled.

Remaining limits:

- Real backend consent/read-receipt behavior, deployed permissions, production capacity and security release gates were not recertified. Public-beta NO-GO remains separate from this UI result.
- Physical devices, assistive technology and production SSR first-paint performance were not exercised. Client theme remounts are stabilized; the matching server snapshot still permits a preference restoration on initial hydration.
- Full-page exits are intentionally absent for private chat/profile and Back/Forward; entrances and state correctness take priority there. Dismissal snapshots are finite and noninteractive, not retained React screens.
- Very large directories, unusually long content and every legacy shared component were not performance-benchmarked. The 420px minimum is a fixture-verified reservation, not a cap on real content.
- No WebM recording was created because FFmpeg is blocked. Visual review uses screenshots, frame samples and traces.

No new dependency is proposed. The repaired native architecture meets the requested choreography without installing Motion for React. Work stops here for visual review; no commit, push or deployment has occurred.
