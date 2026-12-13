# UI-1 — Design System, Motion & Full MVP Interface Upgrade

Date: 2026-11-12. Starting HEAD: `f3c49b2`. Existing extensive uncommitted/untracked implementation was preserved. UI-1 only; no release authorization.

## A. Executive summary

**PASS for the implemented local frontend scope.** The seven active areas now share PeerSwap's existing black/white/lime identity: landing, login, signup, discovery, profiles, chats and notifications. Public/auth pages retain their dark stream atmosphere; authenticated working surfaces remain light and readable. No new package, animation engine, product capability or backend was introduced.

The audit and file-by-file plan were recorded **before UI component edits** in `docs/UI_1_DESIGN_PLAN.md`. Before/after browser captures, real emulator journeys and regression results are separate from earlier phases' historical evidence.

## B. Skills found and used

| Installed instruction source | Use in UI-1 |
|---|---|
| `C:/Users/farho/.codex/skills/design-taste-frontend/SKILL.md` | Used for one visual system, hierarchy, typography, spacing and restrained feedback; consulted system/motion/copy/layout references. Existing-app preservation takes precedence over its new-site kit/dealing/template workflow. No replacement template or new palette was installed. |
| `C:/Users/farho/.codex/skills/micro-interaction/SKILL.md` | Used its pure-CSS, fast feedback and asymmetric enter/press guidance. No Motion/Framer dependency. |
| `C:/Users/farho/.codex/skills/accessible-animation/SKILL.md` | Used tiered reduced-motion guidance, immediate readable content, static background fallback and visible focus. |
| `C:/Users/farho/.codex/skills/playwright-cli/SKILL.md` | Consulted browser/testing workflows and test reference. Actual commands reuse the repository's installed Playwright Node harness; no claim of invoking an unavailable global CLI. |
| `C:/Users/farho/.codex/skills/awesome-design-md/SKILL.md` | Found/read, including reference index; no external style selected because PeerSwap's own landing is the explicit reference. |

Other installed relevant skills include impeccable, javascript-animation, gsap-web and further animation/accessibility skills. They were not needed for these CSS changes. Literal `frontend-design`, `playwright` and `web-design-guidelines` skill directories were not found; `playwright-cli` and the installed Playwright package supply the testing workflow. No skill/dependency installation occurred and no agents were spawned.

## C. Design research

The already authenticated Chrome integration was available. The relevant saved Instagram collection was actually named **website**, not Websites. Reviewed its design-reference list and these two relevant saved videos through the permitted session:

- [Six small motions](https://www.instagram.com/p/DfcwOHLh76I/) by motion_ui_interface: clear state feedback and controlled curves. Applied quiet focus/press feedback; did not copy floating-label behavior, checkout, delete choreography or code.
- [Application dashboard reference](https://www.instagram.com/_code_and_chill_/reel/DffBnb2vlUn/): grouped panels and hierarchy. Adapted rhythm and contrast principles; did not copy its branding, analytics, blue glow, figures or layout.

Only relevant collection navigation/posts were used for research. No likes, follows, saved collections, comments or messages were changed; no credentials were requested, stored or disclosed.

Public sources actually reviewed:

| Source | Assessment and decision |
|---|---|
| [shadcn button](https://ui.shadcn.com/docs/components/button) | Existing cva/Slot-based project primitives already fit React 19/TypeScript/Tailwind 4. Refined their presentation rather than replacing APIs or running an installer. |
| [Radix Dialog](https://www.radix-ui.com/primitives/docs/components/dialog) | Retained existing focus/portal/keyboard lifecycle. Installed react-dialog LICENSE is MIT (WorkOS). Existing implementation remains responsible for accessibility. |
| [Animate UI dialog](https://animate-ui.com/docs/primitives/radix-ui/dialog) | Useful state-transition reference; importing its motion layer would overlap existing Radix/CSS lifecycles. Not imported. |
| [Uiverse](https://uiverse.io/) | Reviewed as isolated CSS inspiration. Platform describes free personal/commercial elements; no individual component source was copied or its license assumed. |
| [Vengeance UI](https://www.vengenceui.com/) | React-oriented interaction examples; pointer displacement and decorative effects are excessive for working chat/forms. No code imported; no licensing claim for unselected code. |
| [Uilora](https://www.uilora.com/) | React/TypeScript/Tailwind offerings, including premium material; no paid block or code used. |
| [Forge UI](https://forgeui.in/) | Reviewed SaaS grouping/notification examples; premium template purchase is unnecessary. No proprietary assets/code used. |
| [Motion accessibility](https://motion.dev/docs/react-accessibility) | Reduced-motion guidance informed the CSS fallback; no runtime dependency added. |

Existing primitives overlap all required needs, so adding another dependency would increase bundle/lifecycle complexity without a demonstrated benefit. React 19/Tailwind 4 compatibility is verified for this implementation by type checking, build and actual browser execution, not inferred for every external library. New CSS/composition is original; existing dependency licenses remain unchanged.

## D. Design system and motion

- Existing base colors retained: `--peer-bg: #0B0B0C`, `--peer-white: #FFFFFF`, `--peer-lime: #C6F432`.
- Light app canvas derives from midnight/white; white cards, neutral borders, readable muted text and dark olive functional accent ink. Lime remains selective on CTAs, selected states, small indicators and focus.
- Existing semantic error/success/warning colors and explicit labels remain; no status was indiscriminately recolored lime. Original Google identity SVG retains its brand colors.
- Shared local font stack matches landing: Arial/Helvetica/sans-serif. No CDN font/image dependency. Headings 28–48px in the app, 32px auth desktop; labels/meta 11–14px, inputs/body 16px. Landing's established headline treatment remains.
- Rhythm uses 4/8/12/16/24/32/48/64px spacing; existing page width and route ownership retained. Controls 12px radius, panels 16px, cards 24px, restrained static shadows. Mobile working controls have 44px minimum touch boxes.
- Shared feedback: **hover 160ms, press 100ms, focus 180ms, panels 220ms, page entrance 260ms, exits 140ms**. Ease: `cubic-bezier(.22,1,.36,1)`.
- Landing settings untouched: section reveal **1400ms**, hero heading/visual **1600ms**, supporting **1200ms**, CTA **1100ms**, group stagger **90ms capped 270ms**, signed **24px** travel, **32px** re-arm buffer; stream speed **0.7**. The actual current background is one fixed SVG/CSS surface, not a document-sized canvas.
- Working UI adds no ambient loop or scroll observer. Message/request rows do not replay entrance animations on snapshots. Reduced motion removes movement while keeping useful state/focus feedback. Existing SVG pause/resume and lifecycle cleanup remain unchanged.

The shared scoped stylesheet is imported alongside AppHeader, AuthLayout and landing, matching existing route-style patterns. This avoids the dev server retaining an old nested stylesheet through the root `styles.css?url` cache. Production CSS is bundled normally. Hidden legacy working pages do not get the `peer-app--mvp` styling class.

## E. Exact files created/modified in UI-1

Presentation source:

1. `src/styles.css` — shared visual tokens.
2. `src/components/motion.css` — shared feedback durations/easing.
3. `src/components/ui-refinement.css` **new** — scoped active-MVP controls, layout, focus, chips, notices, dialogs and responsive rules.
4. `src/components/EnvironmentNotice.tsx` **new** — Uzbek presentation of existing emulator mode.
5. `src/components/AppHeader.tsx` — skip link, icons, scoped styling and compact navigation.
6. `src/components/ui/button.tsx` — presentation data hooks; handlers, disabled/loading/type behavior unchanged.
7. `src/components/ui/input.tsx` — presentation hook.
8. `src/components/ui/textarea.tsx` — presentation hook.
9. `src/components/auth/AuthLayout.tsx` — stable editorial/form composition, existing single stream.
10. `src/components/auth/auth.css` — dark panel hierarchy and responsive auth styling.
11. `src/components/PartnerDiscovery.tsx` — heading, filter grouping, real skills/goals, skeleton/empty/card presentation.
12. `src/routes/partner.tsx` — grouped identity/skills/goals/language presentation.
13. `src/routes/profile.tsx` — presentation class on existing header only.
14. `src/routes/chats.tsx` — correct section heading, explicit notification read labels/icons; stop showing pending-request count as a notification total.
15. `src/components/chat/chat.css` — selected states, borders, bubbles, metadata, composer and responsive polish.
16. `src/components/landing/EditorialLanding.tsx` — explicit style import and local-mode notice in footer.
17. `src/components/landing/landing.css` — CTA radius/arrow feedback; existing composition/motion retained.
18. `src/lib/i18n/locales/uz.json` — new Uzbek presentation labels only.

Local verification/documentation:

19. `e2e/ui-review.mjs` **new** — 5-width captures, overflow, CLS and strict error/external/financial checks.
20. `e2e/ui-interactions.browser.mjs` **new** — real feedback, focus, dialog, draft, theme-preference, reduced-motion and logout assertions.
21. `e2e/ui-accessibility.browser.mjs` **new** — 18 axe page/viewport scans in one scenario.
22. `e2e/ui-signup.browser.mjs` **new** — fresh-namespace mobile signup/onboarding/login-error/retry regression.
23. `e2e/ui-existing-regressions.mjs` **new** — guarded local frontend runner for existing isolated browser suites; no resets.
24. `e2e/ui-motion-recording.mjs` **new** — local credential-free motion recording.
25. `e2e/ui-contrast.mjs` **new** — six rendered flat-color contrast probes.
26. `e2e/ui-profile.browser.mjs` **new** — full-word name wrapping/edit anchors and screenshots at five widths.
27. `docs/UI_1_DESIGN_PLAN.md` **new** — audit/research/plan recorded before component edits.
28. `docs/UI_1_DESIGN_IMPLEMENTATION.md` **new** — this report.

Generated screenshots/JSON/WebM are under Git-ignored `e2e/artifacts/ui1/`. No package/lockfile, Firebase configuration, Functions, Rules, messaging contracts, credential helper, demo fixture, demo launcher or backup script was modified by UI-1. Existing uncommitted files from earlier phases remain as they were outside this touched list.

## F. Page-by-page results

| Area | Improvement |
|---|---|
| Landing | Existing hero/workflow, stream, sections, footer and bidirectional motion preserved. CTA radius/focus/arrow feedback aligns with the app; explicit Uzbek local-test notice replaces the SDK warning's intrusive presentation. |
| Login | Desktop editorial/form split; clear type hierarchy, dark readable panel, 48px fields, lime/black primary action and explicit focus outline. Mobile stays one column. |
| Signup | Same stable auth layout, readable fields/validation and responsive spacing; actual registration, provisioning and onboarding semantics unchanged. |
| Discovery | Strong heading, grouped filters, search icon, visible input boundaries, real offered/wanted hierarchy, skill chips, subtle card lift, skeleton and useful empty state. Loaded-scope text/query limits unchanged. |
| Profiles | Partner identity, skills, goals and languages have clear separate hierarchy. Own profile retains every existing editor action. Long names use full mobile width; edit-anchor headings stay below sticky navigation. |
| Chats | Coherent tabs/selection, quieter surfaces, readable message spacing/timestamps and focused composer. History/order/drafts/retries remain untouched; no message entrance replay. |
| Notifications | Actual section heading, icon/text read labels and clear actions. Pending-request counts remain on Requests only; no invented global notification total or new listener. |

No mock activity, user counts, reviews or matching capability was added. Existing illustrative landing workflow stays labelled as an example. No new lesson/video/payment feature was exposed.

## G. Visual evidence

Before: **16 screenshots**, `e2e/artifacts/ui1/before/{1440,390}/`.

After: **40 screenshots**, `e2e/artifacts/ui1/after/{360,390,768,1024,1440}/`.

Each width contains `landing.png`, `login.png`, `signup.png`, `discover.png`, `partner.png`, `profile.png`, `chats.png`, `notifications.png`. Own and partner profiles are both captured, giving eight views across the seven product areas. Representative rendered images were inspected, including all page areas and the long-name mobile case. Final captures assert no horizontal overflow, page/console errors, external browser request attempts or excluded financial calls.

Additional evidence:

- `e2e/artifacts/ui1/review.html` — local before/after gallery with desktop/mobile selector and motion player; all 32 comparison image paths validated.

- `e2e/artifacts/ui1/states/normal-login-focus.png`
- `e2e/artifacts/ui1/states/reduced-signup.png`
- `e2e/artifacts/ui1/after.json` — overflow/console/network/CLS measurements.
- `e2e/artifacts/ui1/accessibility.json` — all 18 axe scans, including incomplete checks.
- `e2e/artifacts/ui1/contrast.json` — rendered contrast probes.
- `e2e/artifacts/ui1/profile-layout.json` — targeted name/anchor verification.
- `e2e/artifacts/ui1/demo-journey/` — fresh two-account request/accept/message screenshots and certification JSON.
- `e2e/artifacts/ui1/motion/UI-1.webm` — approximately 23 seconds: hero/CTA, authentication/focus, down/up section motion and stream pause/resume. No credentials are entered in the recording. Screenshots alone are not the motion evidence: browser tests also sampled changing/paused/resumed stroke offsets and hover/press transforms.

Earlier Demo Day and identity-update artifact directories were not overwritten.

## H. Accessibility and QA fixes

Automated axe checks use WCAG 2 A/AA, 2.1 AA and 2.2 AA tags on landing/login/signup/recovery/discovery/partner/own-profile/chats/notifications at 390 and 1440: **18 scans, zero violations**. Several decorative/gradient cases remain marked **incomplete color-contrast**, preserved in the JSON. This is not full WCAG conformance.

Six rendered contrast probes passed:

| Probe | Ratio | Threshold |
|---|---:|---:|
| Dark primary CTA text | 15.35:1 | 4.5:1 |
| Dark auth secondary text | 9.95:1 | 4.5:1 |
| Dark input boundary | 3.57:1 | 3:1 |
| Light secondary text | 6.14:1 | 4.5:1 |
| Light input boundary | 3.45:1 | 3:1 |
| Light outline-action boundary | 3.45:1 | 3:1 |

Keyboard checks verify native Enter submission, Uzbek required-field validation, password visibility, visible 2px input focus, five Tab steps inside the peer dialog, Escape dismissal, focus restoration, menu dismissal and draft retention. Reduced motion shows static readable content; light/dark OS preferences preserve the application's existing explicit page color schemes. Mobile names and edit anchors are measured at all five widths.

Confirmed issues corrected during QA:

- **P2, introduced input-focus regression:** removing shadows also overrode the old utility-ring shadow while its outline remained `none`. Confirmed in computed styles. Added explicit 2px solid focus outlines/borders; new browser assertions pass.
- **P2, mobile own-profile name wrapping:** inherited two-column grid squeezed the full given name into a stray final letter. Explicit mobile header layout now gives the name full width; Range fragment checks pass at 360/390/768/1024/1440. Edit anchors have sufficient sticky-header clearance.
- **P3, misleading notification count:** the Notifications tab displayed pending incoming-request count, not unread notifications. Removed that numerical presentation from Notifications, retaining the existing bounded Requests count and actual per-notification read labels. No subscription or schema changed.
- **Development tooling:** root `styles.css?url` retained stale nested CSS during hot updates. Scoped styles now use explicit route-component imports. Owned services were backed up/restored while investigating; no data reset occurred.
- **Capture instrumentation:** Playwright's default caret-hiding style was applied before hydration and produced attribute mismatch warnings. Captures now wait for initialized forms/page state and use `caret: initial`; error checks remain strict, with no warning filtering/suppression.

New harness assumptions were also corrected: wait for actual stream/form readiness; the mobile selected conversation intentionally hides the outer page h1; logout may reach `/login` or `/`, matching the existing auth regression contract. No authentication or authorization code was altered to satisfy those tests.

Remaining manual checks: real Android/iOS keyboards, screen readers, native zoom, non-Chromium engines and assistive-technology review of decorative examples. Viewport emulation is not real-device certification.

## I. Performance

No dependency installed; no new rendering loop, scroll observer or per-frame React state. New ordinary movement uses transform/opacity. Border/color feedback is bounded to small controls. Existing static auth blur is retained, not animated. No autoplay sound, cursor effects, scroll hijacking or ambient motion behind working chat/forms.

Build comparison uses the saved earlier identity-phase production-build log as a **historical local reference**, not a newly rebuilt clean Git baseline. Before: 70 client JS chunks, 1733.13kB raw / 544.56kB summed gzip; 6 CSS chunks, 137.42kB raw / 25.66kB summed gzip. Final: 70 JS chunks, 1738.42kB raw / 546.79kB summed gzip; 7 CSS chunks, 152.15kB raw / 29.34kB summed gzip. Delta: +5.29kB raw / +2.23kB gzip JS and +14.73kB raw / +3.68kB gzip CSS, with no new runtime package. These are sums across all emitted client route assets, not the initial route download or a production performance score. Final exact asset names/sizes are in the executed build log.

The final full local capture sample recorded a maximum CLS of **0.0602**, concentrated in asynchronous own-profile population; discovery and partner were 0 in the earlier complete sample. See `after.json` for current per-view measurements. This is a small controlled local sample, not field Core Web Vitals certification or evidence of production capacity. Long sessions/memory/real-device frame rate were not benchmarked.

## J. Functional regression — newly executed

Use installed Node 24.22.2 for frontend tests and Node 22.23.4 for the service regression, as documented in the existing Demo Day runbook. Environment values below are explicit PowerShell assignments, not assumed from localhost.

| Exact command/check | Result |
|---|---|
| `npm run test:unit` | 57 passed, 0 failed/skipped |
| Node 22 `scripts/test-chat-consent.mjs` | 54 passed, 0 failed/skipped; dedicated 8187 and fresh uniquely generated demo project |
| `node e2e/ui-existing-regressions.mjs` | Existing consent and chat workspace scenarios: 2 passed |
| `node e2e/ui-existing-regressions.mjs --discovery-only` | Existing discovery/profile/persistence/excluded-route scenario: 1 passed |
| `$env:DEMO_PROJECT='demo-peerswap-chat-demoday-ui1'; $env:DEMO_ARTIFACT='e2e/artifacts/ui1/demo-journey'; node --test --test-reporter=tap e2e/demoday.browser.mjs` | 1 passed; fresh Demo Day namespace and genuine emulator authorization |
| `$env:DEMO_PROJECT='demo-peerswap-chat-demoday-ui1auth'; node --test --test-reporter=tap e2e/ui-signup.browser.mjs` | 1 passed; new namespace emptiness verified before synthetic signup |
| `$env:DEMO_PROJECT='demo-peerswap-chat-demoday-final'; node --test --test-reporter=tap e2e/ui-interactions.browser.mjs` | 2 passed; final focus/motion/theme/keyboard/draft checks |
| Same final project, `node --test --test-reporter=tap e2e/ui-accessibility.browser.mjs` | 1 passed; 18 scans within this one scenario |
| Same final project, `node --test --test-reporter=tap --test-name-pattern='unchanged credentials' e2e/demo-identity.browser.mjs` | 1 passed; existing credentials/UIDs/history/non-name data preserved. Identity mutation test was excluded and not executed or counted |
| Same final project, `node --test --test-reporter=tap e2e/ui-profile.browser.mjs` | 1 passed; full name and edit-anchor checks at five widths |
| `node e2e/ui-review.mjs --after` | 40 responsive captures, no overflow/errors/external/financial attempts; operational script, not extra counted cases |
| `node e2e/ui-contrast.mjs` | Six probes passed; not six extra test cases |
| `node e2e/ui-motion-recording.mjs` | Recording saved; not an extra counted test case |
| `npm run typecheck` | Frontend and E2E TypeScript passed |
| Focused ESLint below | 0 errors; 1 warning from the existing buttonVariants mixed export pattern |
| `npm run build` | Local production build passed; no deployment |
| `node scripts/demo-check.mjs` | Service/project/database/profile/block/financial preconditions PASS; expected continuation WARNING for accepted original history |

**121 unique passing test cases = 57 unit + 54 emulator + 10 browser. Zero final failures/skips.** Repeated runs, scans, assertions, screenshots and operational probes are not added to that total. Historical test executions from prior phases are not counted. Intermediate failing runs remain in local logs and are described above; no existing tests were weakened or meaningful errors suppressed.

Focused lint:

```powershell
node node_modules/eslint/bin/eslint.js src/components/EnvironmentNotice.tsx src/components/AppHeader.tsx src/components/auth/AuthLayout.tsx src/components/PartnerDiscovery.tsx src/routes/partner.tsx src/routes/profile.tsx src/routes/chats.tsx src/components/landing/EditorialLanding.tsx src/components/ui/button.tsx src/components/ui/input.tsx src/components/ui/textarea.tsx e2e/ui-*.mjs
```

Existing browser suites verify request create/accept/decline/cancel/block; realtime replies, previews, read/unread, older messages/conversations/requests/notifications, IME/drafts/retry and account isolation. Their tracked paginated listeners measured **3 → 4 → 3** for first/load/compact and **0 after logout**. These are those measured listeners, not a claim that every browser listener was globally instrumented.

Functions-only unit suites, the entire legacy platform audit, password-reset completion and live OAuth were not rerun; backend/configuration was not in scope. Recovery layout/navigation and accessibility were checked. All Firebase/Supabase testing stayed on loopback; only explicitly authorized design-reference websites were accessed remotely.

## K. Demo Day compatibility and safety

The original `demo-peerswap-chat-demoday-final` namespace was exported before owned service changes, restored afterward and verified with the existing emails/passwords. Names remain **Abdullajonov Muhammadqodir** and **Baxodirov Javlonbek**. Read-only existing-account regression verified both UIDs, the unchanged credential-vault bytes, all existing non-name Firestore data and the actual five-message historical conversation. No identity reconciliation/migration was run in UI-1.

The separate `...-ui1` namespace completed Discover → Partner → Introduction → Pending → Notifications → Accept → one conversation/introduction → two-way real-time text/emoji → unread/read → refresh persistence. Its certificate records no external origins or financial endpoint attempts; both balances stayed 10, weekly usage 0, plan free, with no point_transactions record. The isolated `...-ui1auth` signup case used normal existing provisioning and preserved its initial allocation; no real account was touched.

Existing `demo:start`, `demo:prepare`, `demo:check`, DPAPI credentials and backup infrastructure were reused without modification. Existing 8187/9197/5187 test emulators were not cleared/reset. The original demo is restored on loopback port 3000 in continuation state. Use its existing `--continue` launcher mode, not clean-request preparation against accepted history.

No staging/production Firebase or Supabase access, remote policy edit, financial logic change, production configuration change, historical message edit/delete, destructive reset, deployment, migration, Git commit or push occurred. Public-beta **NO-GO** gates remain intact. Browser request isolation is not whole-machine offline certification.

## L. Remaining issues / handoff

- One existing react-refresh lint warning remains; no lint errors. Changing the public buttonVariants export API merely to silence it is outside this visual task.
- Axe's incomplete decorative/gradient contrast cases and real assistive-technology/device checks need manual review; no full WCAG conformance is claimed.
- Hidden legacy financial/session/admin interfaces remain gated. Their visual compatibility was not certified; existing route-exclusion regression passed. No financial endpoint availability or product policy was changed.
- Production email/domain/OAuth/security/release evidence remains separate. UI polish does not approve a public launch.
- Runtime/backend behavior, subscription ownership, cache keys and application persistence contracts remain unchanged. Next appropriate action is founder visual review and, if separately requested, physical-device/accessibility QA.

Stop after UI-1. Do not start another product/release phase without a new instruction.
