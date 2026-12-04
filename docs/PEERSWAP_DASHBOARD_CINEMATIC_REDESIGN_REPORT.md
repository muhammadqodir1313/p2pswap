# PeerSwap — Phase 3 Dashboard cinematic redesign

Date: 17 November 2026. Status: implemented locally for visual review. Frontend presentation only; no deployment, commit, push, dependency installation or Windows security changes.

## 1. Existing Dashboard assessment

The actual `PersonalDashboard` already provided a personalized greeting, a Discover CTA, teaching/learning skills, up to three filtered directory profiles, incoming-request information and profile/chat shortcuts. Queries, readiness checks, blocking filters, retries and contact destinations were already functional. The design had a strong lime welcome block but comparatively flat secondary panels and little distinction between introduction, information and actions.

The existing motion architecture was valuable: independent page regions, keyed card entry/reflow, interrupted-animation cleanup, private-history suppression and safe inert visual exits. Replacing that architecture or animating its ancestors would have recreated earlier ownership defects.

Inspected before editing: `AGENTS.md`, route/shell/navigation, Dashboard and `PersonRow`, tokens and workspace CSS, UI redesign specification/report, motion audit, Dynamic Motion report and Phase 2 report. The working tree was already extensively modified, including protected areas. This task preserves that starting state rather than treating HEAD as a clean baseline.

## 2. Reference interpretation and component research

The supplied file was inspected at `D:/for_work/taqdimotlar/SaveVid_Net_AQO6seuMhOg1fQ7GaR_3OGnzGj6gbMgDcRv_cDpXUX_RIu18RDz.mp4`. Browser-native decoding reports **720×1280, 5.802132 seconds**. Nine timestamped frames are retained in `evidence/phase3-dashboard/reference-*.png`, with metadata in `reference.json`.

Visible material: black framing, “Dashboard V35”, a navy/blue ambient glow, small interface marks, and a code excerpt about a hoverable statistics card. Several sampled intervals are mostly black. A complete rendered dashboard grid, sidebar composition, usable statistics dataset and full entrance sequence are not visible. The limitation was reported before implementation. The new composition follows the written Phase 3 brief and visible depth/ambient/hover cues; it is an original PeerSwap interpretation, not a frame-accurate replica or proof of unseen reference behavior.

The code shown inside the recording was treated as reference content, not an instruction to install its library or execute its example.

Repository component-source guidance was followed by consulting the [Uiverse gradient/card example](https://uiverse.io/OMPRABHU8125/shy-monkey-52) and [Animate UI documentation](https://animate-ui.com/docs). Uiverse lists that example under MIT, but its graph/metrics content is unsuitable for PeerSwap's available data. Animate UI's current primitives use Motion, which would add an unapproved dependency. Neither example's code was copied; existing PeerSwap components, Lucide icons, CSS and WAAPI remain sufficient. No dependency was installed.

## 3. Final composition

The existing content is organized into three levels:

1. **Workspace introduction:** a large welcome surface with the real first name, existing localized explanation, the existing Discover action and a decorative exchange illustration. A compact skill panel sits alongside it on wider screens.
2. **Partner surface:** a single rounded section with the existing honest directory-preview explanation, Discover link and three real-data-bound `PersonRow` cards. Their existing profile/contact actions remain intact.
3. **Next actions:** the existing request/chat summary and profile introduction prompt, presented as complementary lower panels.

Surfaces use 22–30px radii, restrained borders, static blue-purple/lime gradient accents and semantic theme colors. Lime remains the primary action/accent. Arial typography and the existing brand/navigation remain. There is no animated full-screen filter, background renderer, perpetual decorative loop or mass `will-change` promotion.

The exchange illustration contains books, learning and paired arrows. It is `aria-hidden` and conveys no activity, presence, recommendation quality or completion claim.

### Real data and honest states

- Greeting still uses `profile.data.first_name` when available; no fabricated fallback identity.
- Skill badges display the actual `teach.length` and `learn.length`; unavailable values use an em dash. These are counts, not completion percentages or activity metrics. Counts update directly from query data; no invented counter roll-up.
- Directory selection still uses the original query, self/block filtering and three-profile limit.
- Incoming requests still use `pendingRequestCount` and the existing loading/error em dash.
- Existing skeleton, empty, retry/error and unavailable-chat behavior remains. No fake profiles or analytics were added to application code. Synthetic identities exist only in test fixtures.

## 4. Exact files changed

Existing application files:

| File | Change |
|---|---|
| `src/components/PersonalDashboard.tsx` | Dashboard-only class/ref, staged semantic targets, actual skill-count badges, decorative illustration and opt-in card choreography; existing query/action bindings retained |
| `src/components/workspace/WorkspaceMotion.tsx` | Shared page entrance skips regions inside the explicitly marked Dashboard motion scope; navigation/exit/message code unchanged |
| `src/components/workspace/WorkspaceReveal.tsx` | Optional Dashboard presentation preset, focus cancellation and continuous scale during interrupted reflow; default list timing/reflow behavior retained |

New application files:

| File | Purpose |
|---|---|
| `src/components/workspace/dashboard-cinematic.css` | Dashboard-scoped layout, surfaces, theme colors, decoration and responsive/reduced-motion styles |
| `src/components/workspace/useDashboardMotion.ts` | Readiness-aware, mount-once-per-node choreography with owned cleanup, focus cancellation, live reduced motion and WAAPI failure fallback |

New test: `e2e/cinematic-dashboard.browser.mjs`. This report and support runners, frozen fixtures, reference frames, screenshots, metrics and traces are under `docs/evidence/phase3-dashboard/`. No existing test configuration, package manifest or lockfile changed.

## 5. Component-by-component result

| Component | Presentation change | Preserved behavior |
|---|---|---|
| Welcome | Muted greeting followed by emphasized real name, ambient material, lime CTA and exchange illustration | Same localization, profile data, Discover destination and profile retry |
| Skill overview | Two tinted blocks with actual counts and compact skill chips | Same teaching/learning arrays, loading skeleton, missing-data text and profile link |
| Partner preview | Layered section, softer avatar tiles, refined card borders, bounded lift/shadow feedback | Original `PersonRow`, directory filtering, levels/languages, profile and contact actions |
| Request summary | Clearer incoming count and localized next actions | Same directory context and request/chat destinations; unavailable states remain honest |
| Profile prompt | Complementary static gradient panel and clear outline action | Same copy and profile destination; no invented completion score |
| Sidebar/header | Existing geometry/destinations with subtle Dashboard-only border/background integration | Same route indicator, shared preferences, keyboard access, mobile navigation and More sheet |

## 6. Motion inventory and ownership

New Dashboard entrances use **`cubic-bezier(0.22, 1, 0.36, 1)`**, opacity **0 → 1**, individual translate and optional uniform scale. WAAPI uses **backwards fill only**. Completed effects release their properties; normal DOM/CSS stays visible when animation is unsupported or fails.

| Element / selector | Trigger | Duration | Delay | Translation / scale |
|---|---|---:|---:|---|
| Shell, toolbar, Dashboard layout containers | Route/content readiness | Immediate | 0 | Static; no shell entrance |
| Welcome eyebrow `[data-dashboard-enter="eyebrow"]` | New node on ready mount | 350ms | 0 | Y12px → 0 |
| Greeting `[data-dashboard-enter="headline"]` | Same | 500ms | 60ms | Y24px → 0 |
| Real name `[data-dashboard-enter="name"]` | Name node becomes available | 500ms | 100ms | Y24px → 0; later text updates do not replay |
| Supporting copy | Ready mount | 400ms | 120ms | Y18px → 0 |
| Primary action | Ready mount | 400ms | 180ms | Y16px → 0, scale .98 → 1 |
| Decorative exchange illustration | Ready mount; hidden at compact breakpoints | 550ms | 110ms | Y24px → 0, scale .96 → 1 |
| Skill panel / newly arriving empty-state region | New region | 500ms | 140ms | Y24px → 0, scale .98 → 1 |
| Partner heading/action group | Ready mount | 450ms | 200ms | Y20px → 0 |
| Partner cards, opt-in `RevealGroup` | New keyed cards | 500ms | 180 / 260 / 340ms | Y24px → 0, scale .97 → 1 |
| Lower request/profile panels | New keyed panels | 500ms | 240 / 320ms | Y24px → 0, scale .97 → 1 |
| Large Dashboard collection, if ever supplied | New-node batch | 500ms | Base delay + min(index ×80ms, 240ms) | Bounded; no cumulative unbounded delay |
| Retained card reflow | Changed grid coordinates | 500ms in Dashboard preset | 0 | Existing FLIP-style translation; continues painted opacity/scale to identity rather than replaying entry or snapping scale |
| Partner hover | Fine hover, normal motion | 200ms | 0 | CSS transform Y−4px; separate from WAAPI translate/scale |
| Card shadow feedback | Hover | 220ms | 0 | Opacity of prepainted shadow pseudo-element |
| Border / CTA icon / press feedback | Interaction | 180 / 180 / 100ms | 0 | Existing restrained color/icon movement and press response |
| Active navigation indicator | Navigation, interruption/remeasure | Existing 320ms | 0 | Existing retargetable transform, unchanged owner |
| Eligible outgoing page visual | Settled user navigation | Existing 160ms | 0 | Existing inert, aria-hidden snapshot; navigation remains immediate |

### Lifecycle guarantees

- The shared page entrance excludes `[data-dashboard-motion]`, so the welcome parent and skill panel do not receive competing generic effects.
- The bespoke hook excludes keyed RevealGroup descendants. It animates individual welcome parts, not their parent. The old child skill-row CSS entry is disabled within the new Dashboard scope to avoid nested entrance effects.
- WeakSets track stable DOM identity. Ordinary query/context updates do not replay entrances. New cards or newly arriving content can enter independently.
- Reordering a retained card mid-entrance preserves its painted scale in the replacement reflow, preventing a scale reset when the earlier animation is canceled. A controlled mid-animation reorder verifies continuity.
- All removed-node and unmount effects are canceled. Mutation/media/focus observers/listeners are removed on cleanup. No animation frame drives React state.
- Focus cancels the relevant entrance, including direct cards in the Dashboard preset. User actions are never held until animation completion.
- The shared default RevealGroup keeps its existing 400ms/75ms timings and existing reflow semantics on other pages.
- No route interception, provider remounting, history manipulation or scroll-restoration replacement was added.

### Reduced motion and failure

Live reduced-motion changes cancel active WAAPI effects. New effects are skipped; spatial hover endpoints are neutralized. Short existing color/focus feedback remains. There is no ambient spatial loop to stop. Unsupported/throwing WAAPI leaves readable, interactive content with no hidden CSS fallback state.

## 7. Themes, responsive layouts and accessibility

The authoritative `peerswap:ui-theme` contract, `useWorkspaceTheme`, `app-light`/`app-dark` and root portal token rules are unchanged. Dashboard gradients mix into semantic surfaces; dark-mode accent text gets a brighter purple tone. Calendar retains the Phase 2 fix and its separate existing language selector.

Verified in the isolated browser:

- 390, 768, 1024 and 1440px in both themes and both Uzbek/English: **16 before and 16 after layout screenshots**, no document horizontal overflow.
- Wider layout: introduction/skills columns, three partner columns and two lower panels. Tablet uses two partner columns; mobile uses one column. The decorative illustration is omitted below 1200px; no essential information disappears.
- Controls retain 44px minimum touch targets where restyled. Navigation and mobile More retain their existing behavior. Long card content wraps; no fixed content-height clipping was introduced.
- Dashboard settled-state axe scans: **zero violations in Light and Dark**. Existing five-view workspace suite also reports zero violations.
- Existing localized strings are reused; no English-only application strings or new locale keys were introduced.
- Keyboard focus, focus during entrance, live/initial reduced motion, failed WAAPI and no hidden content after interruption were checked.
- Light → Calendar → refresh → Dashboard and Dark → Calendar → refresh → Dashboard passed. No second provider/storage key or forced-dark route was added.

Contrast is assessed after bounded entrance/indicator effects settle. An initial test sampled partly transparent text during an entrance and a moving sidebar highlight; the harness now distinguishes that transient frame from stable-theme contrast. This is not a claim that every deliberately transparent intermediate frame meets text-contrast ratios.

## 8. Functional and motion verification

All browser results use synthetic identity/inert service adapters and the actual Calendar mock provider. Build-input assertions exclude real Firebase/Auth SDK modules; external HTTP and WebSocket traffic is blocked. No production Firebase or real user data was used. These are frontend fixture results, not authenticated backend integration certification.

| Check | Result |
|---|---|
| Application and e2e TypeScript | Passed |
| Scoped ESLint on changed TS/TSX and new browser harness | Passed |
| Navigation, Calendar, lifecycle, notification, QA and landing-skills unit tests | 121 passed, 0 failures |
| Existing workspace browser regression suite | 42 checks passed, zero errors/external requests, zero axe violations across its five views |
| Existing focused motion regression suite | 17 checks passed, including message/history/draft integrity, retained cards, dialog dismissal/focus, page-exit geometry and rapid navigation |
| New Dashboard fixture | Passed responsive/theme/language/state, actual count updates, CTA/history, hover, no replay, Calendar persistence, reduction, focus, API failure and authored timing checks |
| Actual skill data binding | Fixture teach list length changes 1 → 2; badge updates immediately without replaying entrance |
| Loading-to-content geometry at 1440px | Partner grid Y667.34375px, width1062px, height420px before and after synthetic delayed data |
| Hover after entry | Computed Y−4px matrix; zero remaining entry animations on the sampled card |
| Card choreography | Recorded 500ms, Y24px, scale .97, delays180/260/340ms; no generic welcome-parent entrance |
| Empty/loading/error/retry presentation | Existing honest states retained and exercised; no replacement data |
| Production build | Production environment guard, Vite build and SSR dist preparation passed in owned temporary mirror; no `.env` files copied or production build served to tests |
| FFmpeg / Windows security | Video remains off; no recording calls added; existing deny-only process guard recorded zero FFmpeg attempts; no security change |

The build retains existing chunk-size/path-plugin/chunking-option warnings. No build configuration cleanup was included.

## 9. Performance measurements

Representative cold initial loads and warm Discover → Dashboard client transitions were measured separately at 1440px. The fixture includes actual components and production-mode React, but is an esbuild test bundle rather than the deployed authenticated application. PerformanceObserver collected rAF intervals, long tasks and layout shifts; CDP timeline traces are retained for warm transitions.

| Run | Interval samples | Median | p95 | Maximum | Long tasks |
|---|---:|---:|---:|---:|---|
| Before, cold, 1× CPU | 99 | 16.7ms | 16.8ms | 49.9ms | 58ms |
| After, cold, 1× CPU | 97 | 16.7ms | 16.8ms | 50.0ms | 56ms |
| Before, warm, 1× CPU | 103 | 16.7ms | 16.8ms | 16.8ms | None |
| After, warm, 1× CPU | 103 | 16.7ms | 16.7ms | 16.8ms | None |
| Before, cold, 4× CPU | 52 | 16.7ms | 166.6ms | 366.6ms | 263ms, 331ms, 137ms |
| After, cold, 4× CPU | 56 | 16.7ms | 149.9ms | 366.8ms | 229ms, 309ms, 136ms |
| Before, warm, 4× CPU | 92 | 16.7ms | 16.8ms | 133.3ms | 133ms, 61ms |
| After, warm, 4× CPU | 90 | 16.7ms | 16.8ms | 116.7ms | 112ms, 62ms |

Initial measured CLS changed from approximately **0.0671 before to 0 after** in this fixture. Warm transitions measured zero CLS in both versions. Reserved greeting/panel/card geometry helps, but real text lengths and service latency can differ.

The new design has a coordinated bounded entrance without a broad median frame-interval regression in these samples. It does **not** resolve cold-load or all route-render long tasks: the 4× CPU cold peak remains approximately 367ms. Warm p95 is essentially unchanged, while the warm peak is somewhat lower in this run. Differences in one short sample are not statistical performance guarantees. The earlier broad workspace probe's long-task limitation remains relevant.

CDP warm traces contain 26/22 Layout events and 66/58 Paint events at 1×/4× after, versus 24/20 and 46/39 before, across route removal, mount, snapshots, controls and animation. The entire navigation cannot be called compositor-only. Spatial entrance effects use translate/scale/opacity, while layout, border/color feedback and initial gradients can still paint. No per-frame geometry loop, animated blur, new renderer or persistent card-layer promotion was added.

No 60 FPS, physical mid-range device, statistical benchmark or production-performance certification is claimed. Native CSS/WAAPI was sufficient; adding Motion/GSAP/Anime.js would not itself remove cold startup or route-render long tasks.

## 10. Evidence and visual review

- [Interactive before/after and motion gallery](evidence/phase3-dashboard/review.html)
- [Before screenshot timestamps](evidence/phase3-dashboard/before/results.json)
- [After assertions, actual timing records and screenshot timestamps](evidence/phase3-dashboard/after/results.json)
- [Browser DOM/screenshot trace ZIP](evidence/phase3-dashboard/after/trace.zip)
- [Before performance](evidence/phase3-dashboard/before/performance.json), [after performance](evidence/phase3-dashboard/after/performance.json)
- CDP timelines: `before/` and `after/performance-1x-trace.json`, `performance-4x-trace.json`
- [Existing workspace checks](evidence/phase3-dashboard/regression/after/results.json), [existing focused motion checks](evidence/phase3-dashboard/regression/after/motion-metrics.json)
- [Build log](evidence/phase3-dashboard/build.log), [scope hashes](evidence/phase3-dashboard/scope-check.json)

There are 16 before and 27 after Dashboard screenshots. Six after sequence images seek actual WAAPI effects to authored times **0, 100, 240, 400, 650 and 900ms**. They are deterministic sequence views, not a continuous video recording; real progression, interruption and performance are verified separately. The remaining after images include responsive theme/language views, states and reduced-motion keyboard focus.

The reference MP4 was decoded through a browser media element/canvas. The blocked Playwright FFmpeg executable was never launched, replaced, reinstalled or whitelisted.

## 11. Protected-file preservation and limitations

The task-start SHA-256 inventory contains **634 files**. Exactly **three existing files** changed, all listed above; **631 remain byte-identical**. No baseline file was deleted and no unexpected modification was found. Two new frontend files and one new test are listed separately. Generated evidence directories and test screenshots are excluded from the source baseline.

Unchanged from this task's starting state: Firebase Auth, Firestore queries/writes/rules/routing, Cloud Functions, backend/security/trust boundaries, messaging authorization/consent, financial/PeerPoints/subscription/session logic, Calendar components/runtime/mock provider, product flags, environment/deployment configuration, manifests/lockfiles, Landing motion files, shared theme hook and Phase 2 report. Existing uncommitted protected-file changes were preserved; this does not mean those files are clean relative to Git HEAD.

Remaining limitations:

- The reference does not expose a complete populated Dashboard or its timing; exact reconstruction cannot be verified.
- Real authenticated Firebase integration, physical touch hardware, screen readers, Safari/Firefox and mid-range devices remain untested here.
- Cold-load and occasional warm-route long tasks remain under CPU throttling. These should be profiled separately before claiming universal smoothness.
- Browser screenshots/fixtures mount components client-side. Production SSR generation passed, but real authenticated SSR/hydration visual timing was not recorded.
- Static contrast passes do not certify every translucent transition frame. Real profile lengths, directory content and network latency can alter layout.

No application functionality or security test was replaced by visual appearance. No deployment, commit or push occurred. Implementation stops for user visual review.
