# Calendar 2.0 — Phase F6 QA report

Date: 2026-11-13. Scope: F1–F5 frontend prototype only.

## A. Executive summary

**FRONTEND MOCK CONDITIONAL GO.** The audited mock flows pass their local checks. Three confirmed presentation/accessibility defects were reproduced and fixed. No P0 data loss, cross-booking mutation, or real/mock write-boundary defect was reproduced in the examined implementation and tests.

**Production integration: BLOCKED — UNVERIFIED INTEGRATION.** Authenticated Dashboard execution, real Firebase notifications alongside mock notifications, and real notification read/unread behavior were not exercised. Mock component tests and passing unit tests do not establish production security or deployment readiness.

Backend, Firebase infrastructure, authentication, financial functionality, and existing routing were untouched. No deployment, migration, commit, push, reset, clean, stash, or production data access occurred.

## B. Baseline

- Branch: `fix/stage-3-2-stabilization`; HEAD: `f3c49b2`.
- Initial `git status --short`: 242 entries, including collapsed untracked directories. This was an extensively dirty checkout, not an F6-only diff.
- Existing changes included backend/rules/configuration, generated Functions output, landing pages, auth/chat/discovery, and all Calendar prototype work. Existing deleted AI Studio/Lovable/history-related files were not restored or removed further.
- Calendar route, Dashboard, PartnerDiscovery, chat route, provider/storage, lifecycle, clocks, notifications, Agenda, deep links, scoped copy, and existing tests were inspected before edits.
- Baseline frontend TypeScript, E2E TypeScript, focused ESLint: passed. Baseline Calendar/chat tests: **112 passed, 0 failed, 0 skipped**.
- No app or emulator listeners were found on inspected ports `3000, 3001, 8787, 8080, 9099, 5001, 8287, 9297, 5287`.
- Existing `e2e/fixtures.ts` requires a running isolated `demo-peerswap` Auth/Firestore environment. Demo Day startup also prepares persistent fixtures, builds backend code, and manages backups. It was not invoked or repurposed. No authentication infrastructure was added for F6.
- Node used for production builds and carried-forward browser scripts: **24.22.2**; focused checks/new browser runner: **26.13.0**. No dependencies installed.

## C. Findings and resolutions

| ID    | Priority | Reproduction and evidence                                                                                                                                                                          | Root cause / affected file                                                                                                    | Resolution                                                                                                                                                                                                                                                                                                                                |
| ----- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F6-01 | P2       | Open Calendar; inspect a Python event's accessible name. Before: `Python, Demo B, 11:00–11:45, Open {id==="mine"?...data.viewer...}`. The new browser assertion failed against the initial source. | A template literal contained unevaluated JSX syntax in `src/components/calendar-v2/CalendarMockPage.tsx`.                     | Removed the overriding `aria-label`; the native button name now derives from its rendered skill, lifecycle/proposal indicator, time, teacher, and role. Added the other participant as screen-reader-only text for My Lessons. Regression verifies no source text, plus translated role/proposal text. Axe verifies label/name agreement. |
| F6-02 | P2       | Set grid `scrollTop=180`; advance demo clock by 15 minutes. Before: `512 !== 180`.                                                                                                                 | An inline callback ref was detached/reattached on every render and unconditionally reset scrolling in `CalendarMockPage.tsx`. | Stable `useCallback` initializes only when a grid element mounts. Browser regression preserves 180 through a clock update. New tab mounts still receive the intended initial scroll.                                                                                                                                                      |
| F6-03 | P2       | Open rescheduling and submit empty date/time. Error appeared, but the Date field had no `aria-invalid` or associated error. The added browser assertion failed on that source.                     | `src/components/calendar-v2/LifecycleControls.tsx` rendered a separate alert without field associations.                      | `useId` error target, `aria-describedby` on both date/time inputs, and `aria-invalid` for invalid proposed time. Browser verifies the invalid field and linked alert before submitting a valid proposal.                                                                                                                                  |

No booking, cancellation, rescheduling, notification generation, or settlement domain logic was changed. Initial expected regression failures and test-harness corrections are not included in final passing counts.

## D. Exact F6 changes

Modified:

1. `src/components/calendar-v2/CalendarMockPage.tsx` — stable grid ref and native accessible event names.
2. `src/components/calendar-v2/LifecycleControls.tsx` — reschedule validation accessibility.

Created:

3. `e2e/calendar-preview.browser.mjs` — reproducible isolated component browser suite using existing Playwright, esbuild, and Axe installations.
4. `test/calendar-qa.unit.test.mjs` — seven focused persistence/time/lifecycle edge-case tests.
5. `docs/CALENDAR_2_0_F6_QA_REPORT.md` — this report.

Builds, harness bundles, screenshots, logs, and accessibility JSON were written outside the checkout to `C:\Users\farho\AppData\Local\Temp\peerswap-f6-build-ckkmv4pc`.

The initial tracked `git diff --binary` was saved there and compared after the frontend edits: **identical**. The edited Calendar directory was already untracked, so that comparison alone does not cover it. Calendar/chat/dashboard route files, PartnerDiscovery, auth, and Firebase client files were additionally byte-compared with the initial source copy and were unchanged. Do not use the large repository-wide diff as the F6 change list.

## E. Tests and commands

Commands executed from the checkout unless stated otherwise:

```powershell
node node_modules/typescript/bin/tsc --noEmit --incremental false
node node_modules/typescript/bin/tsc --noEmit --incremental false -p e2e/tsconfig.json
node node_modules/eslint/bin/eslint.js src/components/calendar-v2 src/routes/calendar.tsx src/routes/chats.tsx src/routes/dashboard.tsx src/components/PartnerDiscovery.tsx test/calendar*.mjs e2e/calendar-preview.browser.mjs
node node_modules/prettier/bin/prettier.cjs --check src/components/calendar-v2 src/routes/calendar.tsx src/routes/chats.tsx src/routes/dashboard.tsx src/components/PartnerDiscovery.tsx test/calendar*.mjs e2e/calendar-preview.browser.mjs
node --experimental-strip-types --test test/calendar*.unit.test.mjs test/chat-workspace.unit.test.mjs test/chat-entry.unit.test.mjs
node e2e/calendar-preview.browser.mjs C:\Users\farho\AppData\Local\Temp\peerswap-f6-build-ckkmv4pc
```

The browser runner requires an existing production build/source copy in an OS-temporary `peerswap-f6-build-*` directory. It writes harness files/evidence only there, serves loopback on an automatically assigned port, blocks all off-origin browser requests and WebSockets, and closes its browser/server. It does not run AuthProvider or authenticate a real user. Screenshots use reduced-motion emulation; browser timezone is America/Los_Angeles to exercise independent Tashkent display.

Production build command, run in the isolated source copy without copying `.env` files, with cached Node 24 on PATH:

```powershell
$env:PEERSWAP_WORKERS_CERTIFICATION = 'local'
npm run build
```

This ran the existing production environment guard, Vite build and distribution preparation. It passed before fixes and after the final source fixes. Existing Vite plugin advice and preparation output were not changed. Build success is not Workers runtime certification or approval to publish the prepared directory.

Carried-forward F4/F5 browser scripts were copied from the previous temporary evidence directory, then executed against the fresh F6 source/build using Node 24:

```powershell
node f4-regression-check.mjs
node f5-bundle.mjs
node f5-browser-check.mjs
```

The F4 script serves the actual production-built SSR Calendar route on loopback and blocks external browser traffic. The F5 script uses the previous isolated component fixture. These supplemental scripts remain temporary evidence, not new repository infrastructure.

| Check                                                    | Final result                                                                         |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Frontend TypeScript                                      | PASS, no diagnostics                                                                 |
| E2E TypeScript                                           | PASS, no diagnostics; new `.mjs` runner additionally executes directly and is linted |
| Focused ESLint                                           | PASS                                                                                 |
| Focused Prettier                                         | PASS                                                                                 |
| Calendar tests                                           | 112 passed, 0 failed, 0 skipped: original 105 + 7 new                                |
| Chat entry/workspace tests                               | 7 passed, 0 failed, 0 skipped                                                        |
| Combined focused unit run                                | **119 passed, 0 failed, 0 skipped**                                                  |
| New component browser suite                              | 3 viewport scenarios passed: 390/768/1440                                            |
| Existing production-built Calendar browser regression    | 3 viewport scenarios passed                                                          |
| Existing notification/Agenda/reminder browser regression | 3 viewport scenarios passed                                                          |
| Axe                                                      | 18 scoped scans; **0 violations** in final new-suite run                             |
| Isolated production build                                | PASS                                                                                 |

The seven added unit cases cover canceled pending proposals against replacement bookings; clock rewind after completion/disagreement; future-envelope byte preservation and last-good memory fallback; storage revision conflict; failed reset; year rollover/full publication horizon; and real-clock recreation preserving booked schedule.

Backend suites, live Firebase notification tests, authenticated browser journeys, and manual assistive-technology tests were **not executed** in F6. They are not counted as passed or as skipped Node test cases.

## F. Integration verification

| Integration                                         | Status                                              | Evidence and limits                                                                                                                                                                                                                                                                                                                         |
| --------------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Authenticated Dashboard + PartnerDiscovery + Agenda | **UNVERIFIED runtime**                              | Static PASS: `src/routes/dashboard.tsx` inserts Agenda through `PartnerDiscovery`; `src/components/PartnerDiscovery.tsx` renders it after its existing user/onboarding/profile guard, inside AppShell before discovery. No safe running authenticated environment was available. The fixture mounts Agenda, not an authenticated Dashboard. |
| PartnerDiscovery behavior                           | **UNVERIFIED runtime**                              | Existing query/filter/auth logic was unchanged; source byte comparison passed. This is not an end-to-end verification.                                                                                                                                                                                                                      |
| Live notifications alongside mock notices           | **UNVERIFIED**                                      | Static boundary PASS: `src/routes/chats.tsx` keeps Workspace and the separate Calendar section under the existing auth/onboarding guard. Real `Notifications`, pagination and subscription modules were unchanged by F6. No live Firebase stream exercised.                                                                                 |
| Real notification read/unread                       | **UNVERIFIED**                                      | Existing `acknowledgeChatNotification` handler retained. No real notification was marked read in F6.                                                                                                                                                                                                                                        |
| Mock notification read/unread                       | **PASS, fixture**                                   | Recipient-scoped UI/read persistence; writes use provider/local mock adapter. Real IDs are not passed to the mock operation.                                                                                                                                                                                                                |
| Mock isolation                                      | **PASS, inspected/tests**                           | No Firebase/Supabase/callable imports or remote mutations in Calendar modules; authorization/generation guards tested. Recipient simulation is explicitly labeled and never changes Firebase auth.                                                                                                                                          |
| Shared Calendar/Agenda/notice state                 | **PASS, fixture**                                   | Shared module runtime/provider, mutation revisions, focus/storage subscriptions; book/cancel/reschedule reflected on SPA navigation, deep links and refresh.                                                                                                                                                                                |
| Deep links                                          | **PASS, tests/fixture**                             | Validated ID/generation, participant resolution, missing target feedback, canceled-history read-only behavior and replacement booking identity.                                                                                                                                                                                             |
| Production authorization                            | **UNVERIFIED / not implemented for this prototype** | Mock localStorage consistency checks are not a security boundary. All prototype participants/data are synthetic.                                                                                                                                                                                                                            |

Real notifications use `usePagedRows`, existing auth UID guards, and their existing read callable. Calendar notices use `calendar-v2-mock:` IDs, their own section/state, and a local provider method. No aggregate unread count was introduced. Inspection found one shared runtime focus/storage listener pair while subscribers exist; this does not prove real Firestore listener behavior under authenticated navigation.

## G. Accessibility and responsive QA

- Existing Radix dialogs/tabs were retained; no imported/new visual components or dependencies.
- New browser checks exercise Enter on events/Agenda, Space on mark-read, Tab/Shift+Tab containment, Escape and event focus restoration, and ArrowRight/ArrowLeft tab selection.
- Date/time validation is now associated with its alert. State uses text, not color alone. Event names include rendered lifecycle/proposal text.
- Axe scans at each width: Calendar, creation dialog, booking dialog, lifecycle dialog, notifications section, Agenda section. No exclusions of individual Axe rules were introduced. This is scoped automated evidence, not application-wide WCAG certification.
- 390/768/1440 checks passed with no page-level horizontal overflow. Creation dialog bounds fit the viewport. Weekly timeline intentionally scrolls horizontally; dialog content remains vertically scrollable. Representative mobile Calendar and lifecycle screenshots were visually inspected.
- Screenshots: `f6-calendar-{width}.png`, `f6-surfaces-{width}.png`, `f6-dialog-{width}.png`; automated findings: `f6-accessibility.json`, in the temporary directory above.
- Native selectors, role toggles and existing focus styling were retained. Short events still use their existing scrollable content; this pass does not certify every possible arbitrary text length or touch device.
- Manual screen-reader, 400% zoom, physical touch-device, cross-browser and exhaustive contrast testing: **UNVERIFIED**. Browser automation used Chromium and reduced-motion preference.
- Calendar scoped Uzbek/English resources contain both variants. Global navigation and synthetic profile/skill content retain their existing language; complete global localization was outside F6. Representative flows ran in English, with Uzbek defaults, history, missing-target and notification checks.

## H. Persistence and time

- Actual adapter: `mock-storage.ts`; key `peerswap:calendar-v2:mock:v1:<encoded-preview-identity>`; current envelope version **4**. Legacy versions 1/2/3 are read and upgraded on a successful write. Existing version-specific tests passed; v4 event/read/lifecycle persistence passed.
- Booking ID, slot version/generation, cancellation history, rescheduling and independent confirmation/report records are retained. Old canceled targets remain read-only after rebooking.
- Malformed JSON, unsupported version, invalid/duplicate records, unavailable/quota-failing storage and revision conflicts have fallback coverage in the focused suites. Invalid bytes are retained; a storage warning signals memory-only behavior. Failed reset preserves bytes/state; successful reset removes only the current preview key.
- Same-tab duplicate booking is rejected; the browser double-click creates one booking. Adapter revision checks protect observed stale writes. **There is no atomic multi-tab transaction**; simultaneous races remain a prototype limitation.
- UTC instants are used for records; Tashkent wall-date conversion uses fixed UTC+05 and explicit Intl timezone. Tests cover midnight/week/month/year boundaries, exact eligibility cutoffs, full seven-day publication interval, buffers, expiry, and reminder window `[start − 15 minutes, start)`.
- Shared SPA demo clock survives route changes but resets to the fixed seed time on refresh; records remain persisted. Existing visible hint explains this. The new rewind test preserves completion/disagreement and rejects duplicate confirmation; existing reminder rollback tests preserve dedup/read identity and hide reminders outside their eligible window.
- Real preview seed dates move on provider initialization, but saved booking overlays remain pinned; new unit test verifies this. Foreground checks occur on loads/interactions/focus, not a background scheduler or continuous timer.

## I. Outstanding risks

| Priority                                                | Risk                                                                                                                                               | Next action                                                                                                                                                     |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P0 verification priority, not a confirmed vulnerability | Authenticated Dashboard and live/mock notification coexistence/read state unverified                                                               | Run those journeys in an explicitly disposable, isolated Auth/Firestore/Functions environment before claiming integrated readiness. Preserve Demo Day fixtures. |
| P1 production requirement                               | Browser-controlled storage and simulated actors are unsuitable for real user authorization/concurrent booking                                      | Backend design and server-side transactional implementation in a separately approved phase.                                                                     |
| P2 prototype limitation                                 | Cross-tab races and memory-only recovery cannot guarantee durable multi-user data                                                                  | Keep preview labeling; design authoritative concurrency/durability on backend.                                                                                  |
| P2 verification gap                                     | Manual screen reader, zoom and cross-browser/device coverage incomplete                                                                            | Assistive-technology and device QA before broad accessibility claims.                                                                                           |
| Operational, outside F6                                 | Existing distribution preparation includes `server` and `supabase-schema.sql`; build success alone does not establish safe public asset boundaries | Retain existing release NO-GO and review hosting/public assets under the release certification workflow. F6 neither publishes nor changes these artifacts.      |

No remaining confirmed blocking frontend mock defect was found in the tested scope. Absence of a reproduced defect is not proof of unrestricted security or complete coverage.

## J. Backend handoff — requirements only

1. Bind actor identity to authenticated Firebase UID; remove simulated-actor authority from real commands. Authorize teacher/learner and notification ownership server-side.
2. Atomically claim one open slot against expected version, create a distinct booking identity/generation, and enforce both users' scheduling/buffer constraints under concurrent requests.
3. Atomically cancel/reopen with history retention; stale generation/booking commands must never mutate a replacement booking.
4. Rescheduling needs recipient-only acceptance/rejection, server timestamps/expiry, duration invariance and transactional revalidation of both schedules. Canceled/completed proposals must stay nonactionable.
5. Store per-participant completion/no-show evidence independently. Define disagreement precedence, late confirmations and administrative review without automatic financial effects or penalties.
6. Generate notification events transactionally/outbox-style with stable deduplication, participant-scoped reads and idempotent acknowledgements. Keep real delivery separate from preview records.
7. Implement server reminder scheduling and invalidation on cancellation/rescheduling; foreground polling is not delivery infrastructure.
8. Specify intended named Firestore database, least-privilege rules/IAM, bounded indexed queries and retention. Verify membership/ownership and negative cases in emulators.
9. Plan legacy Calendar/settlement coexistence and read-only historical audit first. Never upload local preview envelopes into production as a migration. Any financial settlement requires separate authorization/design and existing server-authoritative protections.
10. Require emulator concurrency/idempotency tests, authenticated UI integration and coordinated rollout/rollback evidence before changing Public Beta status.

No part of this backend handoff was implemented.

## K. Final verdict

**FRONTEND MOCK CONDITIONAL GO** for isolated prototype/UI work.

**PRODUCTION INTEGRATION: BLOCKED — UNVERIFIED INTEGRATION.** Public Beta remains NO-GO. Next action is isolated authenticated Dashboard/notification verification and manual accessibility QA, followed by separately approved backend design.

All pre-existing work was preserved. Backend, Firebase configuration/rules/indexes/schemas, auth infrastructure, Discover behavior, real notification persistence, financial features and production services were untouched. No deployment or Git publication occurred. Stop after F6 reporting.
