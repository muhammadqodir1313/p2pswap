# PeerSwap QA audit — 2026-11-05–06

## Scope and result

Inspected the actual current source, recent working-tree changes, AGENTS.md, scripts, routing, Firebase authentication/provisioning, rules, Functions, localization and shared UI. Read and used playwright-cli, replica-test and Impeccable. Preserved the approved visual direction and existing product policies. No deployment, production accounts, real emails, payments or real bookings were performed.

**16 confirmed product defects were fixed locally:** one P0, four P1, nine P2 and two P3. One P1 was reproduced specifically under deliberately missing/throwing animation APIs. Exact reproductions, causes, fixes and evidence are in [`../replica/bugs.md`](../replica/bugs.md). The actual route/feature inventory and numbered cases are in [`../replica/test-plan.md`](../replica/test-plan.md).

Most material fixes:

1. Personal calendar records are no longer readable by ordinary outsiders. Rules enforce privacy; discovery/agenda queries and account-specific cache keys match those rules.
2. One exchange action has a validated caller-scoped retry key. Concurrent/retried submissions create one session and consume one quota unit. Intentional new actions, old clients, starting balances, tariffs and settlement policy are preserved.
3. Offline chat retains text and resolves feedback; stable message IDs and bounded transactions prevent duplicates on retry.
4. Profile text drafts survive skill/language refetches, with safe offline save/retry and bounded loading. A failing test originally observed the unsaved bio becoming empty.
5. Mutual matching now respects text/category filters. Mobile navigation exposes all destinations; long names/skills wrap while percentages and avatars retain their geometry.
6. Authentication has safe password reveal and Uzbek native validation. Named controls/dialogs, larger edit/close targets, distinguishable links, nested Escape behavior and local-day logistics were repaired.
7. Small workflow explanations and review/admin terminology were clarified without changing the visual identity or inventing product claims.
8. Authenticated list animation now degrades to static content when Web Animations is missing or throws; editing remains functional and failed exit effects leave no snapshots behind.

## Routes and flows actually exercised

| Surface | Evidence and outcome | Limits |
|---|---|---|
| `/` | Actual port 3000 browser inspection; stream movement, pause/resume, scrolling to footer, one fixed renderer, reduced motion, no-WAAPI readable fallback; FAQ/links/Workers SSR tests | Physical hidden-tab lifecycle not reproduced by this browser engine; synthetic visibility event verified the handler |
| `/login`, `/signup` | Email/password signup/login/keyboard, invalid credentials, Uzbek required/email validation, show/hide, background/input stability, mobile touch; Google emulator popup → new account → onboarding → skip → dashboard | Real Google OAuth/domain/provider configuration and real email delivery not certified |
| `/onboarding` | Both selections, catalog/custom search, normalization/removal, both skip steps, reload/draft persistence, offline retry, legacy accounts, repeat-login suppression, provisioning recovery; both steps axe scanned | No duplicate product flow introduced |
| `/dashboard`, `/profile` | Actual saved profile/skills, editing/persistence, empty states, recommendations, long text, unsaved draft preservation, account changes | User-generated content tested with controlled emulator fixtures |
| `/matches` | Partner cards show persisted data; search/sort/category/mutual/no-result/reset; rapid double-click and same-action transport retries; local recommendation UI manually exercised | No standalone partner-detail route exists. “AI” ranking currently uses the existing local rule-based scorer, not an external model call |
| `/sessions` | Real two-user request/accept/chat/review/completion, decline, duplicate settlement, quota exhaustion, outsider authorization rules; chat drawer/dialog focus/Escape and offline recovery | Live camera/microphone/video interoperability not exercised |
| `/calendar` | Slot creation, second-user booking, attendance/settlement, privacy/account-switch/direct-read denial, local-day handling and keyboard dialog | Scheduled cloud delivery not exercised; public teaching/learning slot behavior retained |
| `/subscription` | Upgrade remains pending and cannot be self-activated; ordinary admin actions denied; entitlement/balance security tests | No card checkout exists. No payments executed |
| `/admin` | Authorized emulator admin, all tab surfaces, genuine two-user non-attendance dispute resolution; ordinary user redirect | No real administrator/user data touched |
| root/unknown routes | Protected redirect after logout, direct refresh, back/forward, actual Workers 404/HTTP semantics | Dedicated settings/notification routes do not exist |

All 11 implemented route screens were inspected; 360, 390, 768 and 1440px layouts were checked. Touch was synthesized in Chromium with `isMobile/hasTouch`; it was not a physical handset/on-screen keyboard or Safari test.

## Checks completed

| Check | Result |
|---|---|
| Existing full authenticated journey | **8/8 passed** after fixes and fixture isolation: actual Auth/Firestore/Functions emulators |
| New QA suite | **11/11 passed in the final full run**: public responsive/password validation, mobile touch/focus/history, app axe/layouts/admin, rapid request/retries, chat recovery/idempotency/drawer, filters, privacy, long names, both onboarding steps axe, unsaved profile draft/offline recovery, missing/throwing animation initialization |
| Existing onboarding regressions | **5/5 passed** |
| Existing profile edit regression after draft fix | **1/1 passed** (also part of the full eight-case journey) |
| Functions + frontend/unit | **47 + 28 passed** (`npm test`) |
| Firestore/backend regression suite | **27/27 passed**, including privacy and caller-scoped request idempotency |
| Production Workers/public suite | **13/13 passed** under Node 24 |
| Type checking | passed, frontend and E2E |
| Lint | 0 errors; 12 remaining React Refresh export warnings |
| Production build | passed under the declared Node 24 runtime; existing bundle/compiler warnings remain |
| Whitespace check | `git diff --check` passed |

AXE WCAG A/AA checks recorded **30 screen/viewport/state scans with zero violations after fixes**: public 12, application 14, chat/drawer 2, onboarding 2. This is sampled automation, not a complete WCAG/assistive-technology certification. Normal QA flows fail on unexpected console exceptions/errors or any 5xx. Deliberate offline diagnostics, the guard-blocked Google health-check image, and Firestore optimistic-transaction 409 retries are narrowly scoped and saved separately; they were not silently discarded or declared application failures.

Reproduction commands use the existing emulators at Auth 9099, Firestore 8080 and Functions 5001 with project `demo-peerswap`, and Vite 3001 for all test writes. Port 3000 was inspected read-only. Fixture helpers refuse other projects/origins before registration. Standalone rule privacy tests use an isolated demo namespace on the same loopback Firestore emulator. Existing rule tests reset their demo fixtures; no production data is involved.

Representative commands (with guarded emulator environment variables set):

```text
node node_modules/@playwright/test/cli.js test --config e2e/auth.playwright.config.ts
node node_modules/@playwright/test/cli.js test --config e2e/qa.playwright.config.ts --trace=off
node node_modules/@playwright/test/cli.js test --config e2e/onboarding.playwright.config.ts --grep onboarding:
npm test
npm run test:rules
npm run typecheck
npm run lint
npm run build
node e2e/run-workers.mjs
```

The final full QA run includes all eleven cases and passed in 4.1 minutes after the last motion fallback fix. Core tests now scope counts and actions to their own users/sessions rather than relying on an empty shared emulator. Historical test data is not treated as a product failure or broadly wiped for the browser suite.

## Independent visual review

Two independent reviewers were authorized by the user. Assessment A reviewed rendered desktop/mobile landing/auth and authenticated evidence before detector output reached synthesis. Assessment B used the actual browser detector overlay after the CLI detector hit a navigation timeout; its server/browser were closed. Full B provenance: `e2e/artifacts/qa/assessment-b.md`.

The composition is coherent and specific to skill exchange; calm light application surfaces continue the black/white/lime identity. The example workflow is explicitly labeled “MISOL” and not real activity. The reviewers identified hidden mobile destinations, small/unnamed editing controls and undersized explanatory copy. These were addressed. The detector's dislike of the pinned serif accent/system font was not treated as a defect or used to redesign the page. Assessment A's original Nielsen sample was 28/40 before fixes; no invented independent post-fix score is claimed.

Sampled technical assessment after fixes: accessibility 3/4, performance 3/4, theming 4/4, responsiveness 3/4, implementation integrity 3/4 — **16/20**, within the tested scope. Performance evidence is bounded renderer count, mobile strand reduction, pause/reduced-motion and cleanup inspection; it is not a load-test or 60fps guarantee.

Questions skipped: the user requested concrete fixes and verification and already authorized the independent reviewers; no additional visual-direction decision was needed.

## Evidence

All media/logs are under `e2e/artifacts/qa/`:

- `review-dashboard-{desktop,mobile}.png`, `review-profile-{desktop,mobile}.png`, `review-matches-{desktop,mobile}.png`.
- `review-onboarding-desktop.png`, `review-onboarding-mobile.png`, actual route screenshots for calendar/sessions/subscription/admin, `landing-desktop.png`, `landing-footer-desktop.png`, `landing-lower-mobile.png`.
- `landing-motion.webm`: visibly changing stream, real pause/resume, continuous wheel scrolling to footer. `skill-journey.webm`: local account onboarding to dashboard.
- `motion-review.log`: stream moved/froze/resumed; same one fixed SVG with pointer-events none at footer; 14 visible mobile strands; reduced pulses hidden; no-WAAPI content opaque/readable. The real background-tab attempt returned `hidden=false`; synthetic handler verification returned paused.
- `google-verify.log`: real Firebase Auth emulator provider `google.com`, new-user questionnaire, skip → dashboard and protected-route denial after logout. Initial OAuth network guards and final allowed read-only bootstrap assets are explained in bugs TEST-004; no real Google account was used.
- Before/after bug logs, core/QA/onboarding/rules/unit/typecheck/lint/build/Workers logs; public/app/chat/onboarding axe JSON; explicit expected network diagnostics.

Screenshots include Firebase's emulator notice and controlled test profiles. They are test evidence, not claims of real users or platform activity.

## Files changed in this audit

Backend/security: `firestore.rules`, `functions/src/index.ts`; generated `functions/lib/index.js` and `functions/lib/index.js.map` were rebuilt.

Client logic: `src/lib/functions.ts`, `src/lib/session-room.ts`, `src/lib/calendar.ts`, `src/lib/motion.ts`, new `src/lib/auth-validation.ts`.

Routes: `src/routes/login.tsx`, `signup.tsx`, `profile.tsx`, `matches.tsx`, `calendar.tsx`, `admin.tsx` (all under `src/routes/`).

Components: new `src/components/auth/PasswordInput.tsx`; `src/components/MatchCard.tsx`, `SkillTags.tsx`, `SkillSearchFilter.tsx`, `RealtimeSessionChat.tsx`, `SessionChatModal.tsx`, `SessionReviewModal.tsx`, `ui/dialog.tsx`, `app-theme.css`, `landing/landing.css` (all under `src/components/`).

Tests/tooling: new `e2e/qa.audit.ts`, `e2e/qa.playwright.config.ts`, `test/qa-privacy.test.mjs`, `test/qa-idempotency.test.mjs`; updated `e2e/fixtures.ts`, `e2e/peerswap.spec.ts`, `package.json`, `package-lock.json`. Only a development AXE dependency was added; no production animation/auth/backend provider was introduced.

Documents: `replica/test-plan.md`, `replica/bugs.md`, this report. Other pre-existing dirty files were preserved; no commit/history rewrite/deployment was performed.

## Remaining issues / release limits

1. **P0 release verification:** local security rules/callable fixes have not been deployed. Production privacy and retry protection must be verified against the reviewed deployment before release; emulator success is not evidence of current cloud rules/code.
2. **Password recovery gap resolved locally on 2026-11-06:** `/forgot-password` now requests reset email through the existing Firebase provider, with neutral Uzbek feedback. Emulator reset/login verification passed; production sender/domain/template/hosted completion and actual expiry remain unverified. See [PASSWORD_RECOVERY.md](PASSWORD_RECOVERY.md).
3. Real OAuth/domain settings, email delivery, payments (no checkout exists), live video/signaling/devices and scheduled cloud invocation were not certified. The local Google emulator success is not real OAuth success.
4. Physical mobile keyboard/iOS, real hidden-tab lifecycle, production-scale load and a full manual screen-reader audit remain unverified. Existing React Refresh/bundle warnings are not hidden or treated as proof of a runtime defect.

The project is not declared “fully tested” or “production-ready.” The report lists what ran and what remains outside the evidence.

## Follow-up: slower reveals and password recovery — 2026-11-06

The 16 earlier fixes remain intact. This scoped follow-up did not repeat the platform audit
or change rules, Functions, authentication provisioning, balances or release gates.
Section reveals now use shared 950ms/70ms/capped-210ms settings, retaining signed 24px
movement, the 32px re-arm buffer and the independent stream. Live browser verification
passed 50 assertions, including focused-control settling and missing/throwing APIs.
Details and recording: [SCROLL_ANIMATION_FIX.md](SCROLL_ANIMATION_FIX.md).

Recovery adds one public route, bringing the implemented route-screen inventory to 12.
New emulator recovery tests passed 2/2, a separate CLI walkthrough passed 10 assertions,
and the existing auth/onboarding/profile subset passed 7/7. Type checking, focused lint,
28 frontend unit tests and the production build passed. The final production local
Workers/public suite passed **15/15**. This extends the historical audit evidence above;
it is not a claim that live Firebase email or hosted completion was verified.

See [PASSWORD_RECOVERY.md](PASSWORD_RECOVERY.md) for changed files, exact reset coverage,
the emulator's expiry limitation and remaining production configuration checks.
