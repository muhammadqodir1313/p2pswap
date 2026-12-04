# PeerSwap QA — 2026-11-05

Historical `recon.md` describes an earlier landing reference. This audit tests the current local PeerSwap implementation only, preserving its approved design. No reference service is tested.

## Actual routes and features

| Flow | Routes | Implemented | Missing/external |
|---|---|---|---|
| F01 | `/` | Uzbek landing, FAQ, animated stream, pause, auth links | old carousel/language switcher retired |
| F02 | `/signup`, `/login` | Firebase email/password, Google, profile provisioning/recovery | inspect reveal/recovery; external OAuth/email delivery not exercised live |
| F03 | `/onboarding` | skill catalog/custom search, two steps, skip, drafts/status | no second flow |
| F04 | `/dashboard`, `/profile` | actual skills/profile editing, agenda, sessions | no partner-detail route; partner information is in MatchCard |
| F05 | `/matches` | category/language/mode/search/sort, profiles, callable request | AI integration requires configured service |
| F06 | `/sessions` | request lifecycle, persistent chat, reviews, server attendance | live video requires permissions/signaling |
| F07 | `/calendar` | slots, booking, attendance, personal events | no additional scheduling service |
| F08 | `/subscription` | upgrade request/cancel, admin plan approval | no card checkout implemented |
| F09 | `/admin` | profiles, sessions, reports, feedback, AI review | authorized account only |
| F10 | root/shared | protected redirects, not-found, overlays, toasts, light/dark surfaces | no dedicated settings/notification routes |

## Numbered cases

Every applicable flow: H1 happy path; E1 360/390 mobile; E2 768/1440 tablet/desktop; E3 keyboard/focus/long text; E4 refresh/back/forward; E5 reduced motion; N1 permission/error/empty state.

- F01-H1: signup/login navigation, footer and FAQ. F01-E6: moving stream playhead, pause/resume, hidden-tab pause, one renderer, mobile reduction, failed initialization fallback.
- F02-H1: emulator signup/profile → logout/login, refresh. F02-N2: empty/invalid/wrong password, Uzbek feedback and resolved loading. F02-E6: stable fields while toggling background, Enter, reveal/recovery where present. F02-N3: provisioning interruption recovers the same account.
- F03-H1: offered/wanted save and later edit. F03-E6: search/custom/dedupe/removal. F03-E7: skip both steps, preserve selections. F03-E8: reload/offline retry. F03-N2: completed/skipped/legacy users not forced.
- F04-H1: edit both lists, reload/login. F04-N2: ownership, balance/role/entitlement protection. F04-E6: long names and skills.
- F05-H1: actual partner details/filter/search/sort/request. F05-E6: rapid double request creates one record. F05-N2: empty-result recovery. F05-N3: quota error without policy changes.
- F06-H1: partner accepts, two-way persistent chat, both attendance, one settlement. F06-E6: double send/settle and two tabs. F06-N2: private session/messages denied to outsiders. F06-N3: decline/cancel/invalid transitions. F06-N4: offline send retains text and allows recovery.
- F07-H1: local slot creation/booking/confirmation/settlement. F07-E6: Uzbek dates, correct timezone. F07-N2: forged client settlement rejected.
- F08-H1: upgrade pending until admin approval. F08-N2: client cannot grant plan/balance. Card-declined test N/A without checkout.
- F09-H1: local admin inspects actual sections. F09-N2: ordinary user cannot access admin or change plans.
- F10-H1: dialog trap/Escape/focus restoration, selected/disabled/loading/error states, unknown route. F10-N2: protected access after logout; old locale migrates.

## Automation

Reuse existing core, onboarding/auth, rules, Functions/unit, and Workers suites. Add scoped QA regressions with unexpected console/5xx checks and axe scans. Deliberately injected failures are identified explicitly. All mutations use loopback Firebase demo emulators. No production users, emails, payments, or bookings. Evidence: `e2e/artifacts/qa/`. Results and limitations: `replica/bugs.md`, `docs/QA_AUDIT_REPORT.md`.
