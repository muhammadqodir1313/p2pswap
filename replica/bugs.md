# PeerSwap — confirmed QA findings

Audit: 2026-11-05–06. Base commit: `f3c49b2`; fixes are in the working tree, not committed or deployed. User P0–P3 priorities are authoritative; skill S1–S4 equivalents are included. All mutations/reproductions use loopback demo emulators, never production records.

### BUG-001: personal calendar records were readable by another account
- Severity: **P0 / S1**. Flow: F07-N2. Route: `/calendar`; `firestore.rules`, `src/lib/calendar.ts`.
- Reproduce: owner creates `kind: personal`; another authenticated account reads its document or lists `calendar_slots`.
- Expected: private event is owner/authorized-admin only. Actual: ordinary outsider read succeeded; `privacy-before.log` records “Expected request to fail, but it succeeded.”
- Root cause: unconditional signed-in get/list rules and unfiltered collection reads; calendar cache key also omitted the user ID.
- Fix: resource-aware read rules; public teach/learn + owner/partner queries; owner-scoped agenda; user-specific cache key; visible query failure state instead of silently returning an empty list.
- Verification: privacy rule tests and browser account-switch/direct-read regression pass. Owner/public discovery continue to work. **Fixed locally; production rule deployment remains unverified and was not performed.**

### BUG-002: retries could create duplicate exchanges and consume quota twice
- Severity: **P1 / S1**. Flow: F05-E6. `/matches`, `createSwapRequest`.
- Reproduce: concurrently submit identical request IDs for one authenticated action. Expected one session and one quota increment. Actual two different sessions and two increments (`before.log`: expected 1, received 2).
- Root cause: each callable invocation generated an unrelated session ID; UI lacked a synchronous reentry guard.
- Fix: optional validated, caller-scoped SHA-256 request key, transactionally reuse an existing result before quota changes; MatchCard keeps its key on retry and guards in-flight/sent actions. Old clients and intentional new request IDs keep existing behavior. No pricing/limits/balance change.
- Verification: four concurrent backend retries, distinct intentional actions/callers, invalid keys/auth, browser double-click, and duplicate network requests pass. Fixed in working tree.

### BUG-003: offline chat cleared text and left sending unresolved
- Severity: **P1 / S1**. Flow: F06-N4. Session chat.
- Reproduce: open accepted session chat, disconnect network, type and press Enter. Expected useful failure, retained draft and retry. Actual no failure feedback, empty input, pending Firestore write (`offline-confirmed-before.log`).
- Root cause: plain queued `setDoc`, draft cleared before acknowledgement, no offline guard/deadline.
- Fix: offline feedback before clearing; retain draft until acknowledgement; synchronous send guard; stable message ID for retries; bounded transactional create/read so an uncertain acknowledgement cannot produce a duplicate message; typing timer cleanup.
- Verification: disconnect/reconnect, retained text, successful resend, two concurrent retries producing one message pass. Expected disconnect and optimistic-transaction 409 diagnostics are saved in `expected-network-errors.json`; unexpected app errors/5xx still fail. Fixed in working tree.

### BUG-004: mutual matching ignored search and category filters
- Severity: **P2 / S3**. Flow: F05-H1/E6. `/matches`.
- Reproduce: search a unique fixture prefix, select “O‘zaro moslar”; then choose an unrelated category. Expected intersection of all filters. Actual three results instead of one; category was ignored too (`filters-before.log`).
- Root cause: text/category predicates only applied to `all`, `teach`, or `learn`, omitting `mutual`.
- Fix: apply the same text/category predicates after reciprocal matching. Verification: unique search, sort, mutual/category composition, no-results and reset pass. Fixed in working tree.

### BUG-005: authentication had no safe password reveal control
- Severity: **P2 / S3**. Flow: F02-E6. `/login`, `/signup`.
- Reproduce: try to reveal the typed password. Expected named, keyboard-accessible toggle without submitting. Actual control absent (`before.log`).
- Fix: shared PasswordInput with type=button, pressed state, field reference, unchanged controlled value, disabled-state handling and autocomplete hints.
- Verification: show/hide preserves value on both forms, four-width public checks and touch signup pass. Fixed in working tree.

### BUG-006: native authentication validation was English despite Uzbek UI
- Severity: **P2 / S3**. Flow: F02-N2. `/login`, `/signup`.
- Reproduce: report validity of an enabled empty required email. Expected Uzbek prompt. Actual “Please fill out this field.” with document `lang=uz` (`native-validation-before.log`).
- Root cause: browser UI locale, rather than app locale, supplied native validation messages.
- Fix: native invalid/input events supply and clear Uzbek custom validity/invalid state, retaining native validation and focus behavior.
- Verification: required/invalid-email prompts, corrected input, Enter submission and successful signup/login pass. Fixed in working tree.

### BUG-007: inconsistent accessible names and undersized edit/dialog controls
- Severity: **P2 / S3**. Flows: F04-E3, F05-E3, F06-E3.
- Reproduce: inspect profile learning-language X, search sorting, chat modal/mobile video control; inspect 12–22px removal/quick-language/close targets.
- Expected: identifiable actions, named dialog, adequate targets. Actual axe button-name/target-size failures plus independent rendered/source evidence.
- Fix: specific Uzbek labels, DialogTitle/Description, explicit video label, 32px removal/close targets, 40px quick choices, close-button clearance, pressed state and distinct language-input names.
- Verification: app/dialog axe scans and mobile/keyboard checks pass. Fixed in working tree.

### BUG-008: prose links depended on color alone
- Severity: **P2 / S3**. Flows F04/F06/F09. Dashboard/session/admin empty states.
- Reproduce: inspect inline olive links in dark text. Expected distinguishable link styling. Actual axe `link-in-text-block` violations (`app-axe` baseline in before log).
- Fix: scoped, persistent underline for semantic application text links. Verification: application axe matrix has no violations. Fixed in working tree.

### BUG-009: mobile app navigation hid destinations without a scrolling cue
- Severity: **P2 / S3**. Flow F10-E1. Authenticated header at 360/390.
- Reproduce: view header without horizontal swiping. Expected discoverable Profile/Tariffs. Actual strip ended mid-label; later destinations were offscreen.
- Root cause: nowrap overflow navigation. Fix: compact three-column grid with visible destinations and 44px target height.
- Verification: four-width checks, synthesized touch navigation and screenshots pass. Fixed in working tree.

### BUG-010: long uninterrupted names widened narrow screens
- Severity: **P2 / S3**. Flow F04-E6. Profile/dashboard.
- Reproduce: save an 88-character uninterrupted name and 80-character skills; open profile at 360px. Expected contained wrapping. Actual document overflow (`long-before.log`: profile360 false).
- Fix: semantic application text wraps unbreakable content and profile flex children can shrink. Verification: profile/dashboard at 360/390/768/1440 pass. Fixed in working tree.

### BUG-011: Escape closed both logistics panel and chat dialog
- Severity: **P2 / S3**. Flow F06-E3.
- Reproduce: open chat logistics, focus a field/button inside, press Escape. Expected panel closes first, dialog remains. Actual dialog disappeared (`after.log`).
- Root cause: Radix document capture handled Escape before the panel's bubbling handler could stop it.
- Fix: prevent outer dismissal while Escape originates inside the logistics panel; preserve panel handler and subsequent Escape/focus restoration.
- Verification: first Escape closes panel, second dismisses dialog and restores the opener. Fixed in working tree.

### BUG-012: “Today” proposal used UTC instead of the user's local day
- Severity: **P2 / S3**. Flow F06-E6.
- Reproduce: Asia/Tashkent at 2026-11-06 00:30, choose “Bugun”. Expected 2026-11-06; the original `toISOString().split('T')[0]` expression yields 2026-11-05.
- Fix: reuse the existing local-date formatter for defaults and quick-date selection.
- Verification: browser fixed-clock local-midnight regression passes without changing timezone policies. Fixed in working tree.

### BUG-013: important public workflow explanation was too small
- Severity: **P3 / S4**. F01-E3.
- Evidence: independent detector/browser review measured 8–10px toolbar/disclaimer text, including mobile overrides. This is explanation, not decorative indexing.
- Fix: meaningful toolbar/footer text is 12px, mobile footer can wrap; learning-benefit prose has a 65ch measure. Pinned serif emphasis/system font remain; detector style preferences were rejected as false positives.
- Verification: public responsive/axe checks, reviewed screenshots and live motion remain intact. Fixed in working tree.

### BUG-014: untranslated review/admin status terms
- Severity: **P3 / S4**. F06/F09.
- Reproduce: open non-attendance review and admin dispute; “No-Show”, “Needs Review”, ambiguous “48s” appeared in interface labels.
- Fix: Uzbek non-attendance/review labels, explicit 48-hour wording, clear completion action. Stored status/API identifiers remain unchanged.
- Verification: real local admin dispute resolution passes with the new labels. Fixed in working tree.

### BUG-015: saving a skill erased unsaved profile name/bio edits
- Severity: **P1 / S1**. Flow F04-E6. `/profile`.
- Reproduce: type unsaved name/bio, then add a skill with Enter. Expected both draft fields remain. Actual bio became empty after skill refetch (`draft-before.log`).
- Root cause: an effect copied every refreshed server profile into editable text state, overwriting local changes.
- Fix: server values are defaults for untouched fields; local drafts survive refetches and reset only when the account changes. Saving is guarded while data is unavailable/in flight, has offline/deadline recovery, retains drafts on error, and reports a useful Uzbek error plus developer diagnostic.
- Verification: unsaved name/bio survive skill addition; offline save resolves with retained draft; online retry persists; existing profile-editing regression also passes. Fixed in working tree.

### BUG-016: failed animation initialization broke authenticated profile editing
- Severity: **P1 / S1 under the injected failure condition**. Flow F10-E5. Profile skill lists/shared list motion.
- Reproduce: make `Element.prototype.animate` unavailable (or throwing), open profile and add a skill. Expected ordinary static content and functional editing. Actual `TypeError: node.animate is not a function` reached the route error boundary; the new skill control disappeared (`static-before.log` and browser console).
- Root cause: shared list animation assumed Web Animations always initialized, unlike the guarded public landing enhancement.
- Fix: feature detection, cancellation/static fallback, caught animation initialization errors, optional animation/media APIs, and immediate cleanup of exit snapshots when animation cannot start.
- Verification: both missing and throwing API modes pass adding/removing skills without page/console errors. All eleven QA tests also pass with normal animation support. Fixed in working tree; this was a deliberately injected failure, not an ordinary Chromium outage.

## Test infrastructure, not product defects

- TEST-001: existing core tests assumed empty global collections and one globally named calendar/dispute fixture. Repeated runs encountered historical local fixtures. Assertions now scope to the run's account/session IDs, slot/skill fixtures are unique, and admin actions target the named dispute group. No broad database cleanup was introduced.
- TEST-002: one Playwright trace/file stream error occurred while files were changing. Stable reruns with trace recording disabled passed all assertions; screenshots, axe results, console/5xx guards and motion recordings remain available.
- TEST-003: an initial Workers readiness attempt under system Node 26 timed out. The declared Node 24 runtime completed production build and all 13 Workers tests; no application error was inferred from the initial timeout.
- TEST-004: loopback-only OAuth test guard initially blocked Firebase SDK's public Google bootstrap scripts. This produced attributed `auth/internal-error`/`network-request-failed`, not evidence of a disabled provider. Only read-only SDK scripts were then allowed, while sign-in stayed on the local Auth emulator.

## Remaining gaps / to check

- **P0 release verification:** changed Firestore rules and callable code are not deployed. Production protection cannot be inferred from emulator results; verify the reviewed rules/functions in the intended project before release. Do not deploy as part of this task.
- **P2 product gap resolved locally, 2026-11-06:** existing Firebase recovery request UI is now implemented at `/forgot-password`, with real emulator reset/old-new-password verification. Provider-hosted completion remains in use; production email/action-domain configuration and real expiration remain unverified. See `docs/PASSWORD_RECOVERY.md`.
- No separate partner-detail, settings, notifications, or card-checkout routes exist; discovery cards, profile, session chat and manual upgrade requests are the actual features.
- Real Google OAuth, real email delivery, live video/device interoperability, physical mobile keyboard/iOS and cloud scheduler delivery remain unverified. Emulated provider success is distinct from production OAuth success.
- Browser environment did not mark a background tab hidden; the actual visibility-handler branch was tested with a synthetic hidden event and source cleanup reviewed. Do not claim a physical hidden-tab lifecycle test passed.
- Broad production-scale load testing and a complete assistive-technology audit were not performed. Query scalability and arbitrary external/user media remain to check, not reproduced bugs.
