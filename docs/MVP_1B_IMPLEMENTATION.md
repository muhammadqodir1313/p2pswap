# MVP-1B implementation plan

Reuse existing Firebase auth/provisioning, profile arrays, UI primitives and gated chat entry. Centralize free chat-first navigation and excluded legacy route states. Add optional offered-skill level metadata with local Rules validation. Replace active matching with bounded real directory pages, deterministic filters and partner details. Preserve missing metadata as unspecified. Add profile/onboarding controls, unit and isolated emulator/browser verification. No financial backend or chat authorization changes.

## Product behavior

product-mode.ts provides the explicit local product policy. Navigation is Discover, Chats, Notifications (the existing Chats notifications tab), Profile. Dashboard remains compatible with existing post-auth redirects and renders discovery. Calendar, sessions, subscription and admin UI return unavailable states before mounting legacy logic. Their original components remain in source. The approved landing stream/animation composition stays mounted; financial section/nav/bonus and FAQ/steps use MVP copy. The original PeerPoints section and legacy components remain available in source for a later approved mode.

The existing chatWorkspaceEnabled and backend emulator gate are unchanged. Outside that gate the existing Chats unavailable state remains. Partner pages never fall back to legacy swap creation. Existing gated ChatEntry is reused for eligible peers. No new request implementation was added.

## Profile model and privacy

Optional offeredLevels maps exact offered-skill names to beginner/intermediate/advanced. teach and learn stay string arrays. Missing, orphaned or invalid metadata displays unspecified. Learning interests have no desired level in MVP-1B. Local Rules restrict the optional map to offered keys, 30 entries and allowed values, preserving the existing owner/privilege/financial restrictions. Profile removal and onboarding saves prune removed skill metadata. Account provisioning stays unchanged, including its initial balance field. Profile and onboarding use the same Firestore profile, with language and offered-level controls.

/partner?user=<uid> is refreshable and read-only. The adapter returns name, bio, skill arrays, languages, levels and eligibility flags only. Initials provide the avatar fallback. Email, balances, ledger, private calendar and chat content are not rendered. Existing profile document read permissions are unchanged; this UI projection does not introduce field-level database privacy for the legacy shared profile document. No default public avatar fetch or remote image request was added.

## Directory contract and costs

Profile pages use document-ID ordering, startAfter and a limit of 24. Load More appends pages. Skill search matches offered skills only, case-insensitively. Level applies to the same offered skill as the search term. Language is an exact case-insensitive stored-language match. Combined filters are deterministic. Missing languages are not silently classified as Uzbek. Filters explicitly apply to loaded profiles, with loaded count displayed. A full final page can require one additional empty page to determine completion. Single-field document-ID ordering requires no composite index. Remote index state is unverified.

The initial directory loads at most 24 profiles plus the caller's owner-readable block projection pages of 50, capped at 20 pages. Exceeding the block cap fails closed with an error rather than silently returning incomplete block filtering. Every subsequent directory page costs up to 24 document reads, plus normal SDK query minimums. Block projections are cached by caller UID; navigation/refetch refreshes them. No unbounded profile query is introduced into the active MVP directory. Legacy fetchProfiles no longer substitutes demo content on empty/error, but retained legacy implementations may still contain older full-collection query logic.

Normal directory has no synthetic fallback. Empty collection, no loaded matches, permission error, network error and loading are separate states. Existing demo profile constants remain in the legacy module but are not selected automatically by these adapters. Synthetic accounts used in local tests are explicitly emulator fixtures.

Self, inactive, demo-marked profiles and caller-blocked peers are excluded. Reverse block state is private and not fetched. Existing callable authorization denies blocked contact in both directions. Recommended future directory service verifies Firebase identity, reads canonical pair state server-side and returns a sanitized bounded page; this requires separately scoped work. No client permission expansion or private block disclosure was introduced.

## Financial boundary

MVP navigation, dashboard, discovery and direct excluded routes cannot initiate financial actions. This is UI/product gating, not a backend shutdown. Existing createSwapRequest, confirmSessionAttendance, completeSession, confirmCalendarSessionAttendance, adminResolveSession, subscription request/cancellation/admin-plan functions and scheduled weekly/stale-session logic remain reachable under their previous server authorization. Financial endpoints, schemas, balances, ledgers and provisioning were not changed. Excluded historical UI is retained in source but not exposed as a new read-only history feature. Any server-level disablement needs explicit approval under the task boundary.

## Verification

- Node 24 frontend/unit suite passed 42/42, including six directory/product-policy tests.
- Node 22 dedicated disposable Rules/service suite passed 53/53, including owner-only level edits, invalid level/orphan/array rejection and unchanged balance. Existing consent, private-message, read-state and signaling tests stayed green.
- Chromium emulator browser scenario passed 1/1 after corrections. It verified discovery/level filtering, direct partner refresh, gated ChatEntry visibility, profile write persistence and reload, onboarding language/level save through skip, no repeated onboarding after reload, mobile overflow/reduced motion and excluded route states. No page errors on the successful run. Existing unit/Rules tests supply filter/block coverage; live reverse-block directory filtering is unverified.
- Typecheck, focused ESLint and production build results are recorded in the final response after final execution.
- Final checks all passed. Executed commands under the documented Node runtimes were `node --experimental-strip-types --test test/weekly-points.test.mjs test/*.unit.test.mjs` (42/42), `node scripts/test-chat-consent.mjs` (53/53), `node --test e2e/discovery.browser.mjs` (1/1, final 13.34 seconds), `npm run typecheck` and `npm run build`. Total 96 passing test cases, zero failures/skips in the final counted runs. Browser repeats are not counted again. Environment set GCLOUD_PROJECT=demo-peerswap-chat-ui, FIRESTORE_EMULATOR_HOST=127.0.0.1:8187, FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9197; the dedicated service runner creates its own unique demo namespace. Browser fixture generation never clears the UI emulator.
- Final focused lint command was `node node_modules/eslint/bin/eslint.js src/lib/product-mode.ts src/lib/discovery.ts src/lib/directory-data.ts src/components/PartnerDiscovery.tsx src/components/MvpUnavailable.tsx src/components/OfferedLevels.tsx src/components/AppHeader.tsx src/components/chat/directory.tsx src/components/landing/EditorialLanding.tsx src/routes/partner.tsx src/routes/profile.tsx src/routes/onboarding.tsx src/routes/matches.tsx src/routes/dashboard.tsx src/routes/calendar.tsx src/routes/sessions.tsx src/routes/subscription.tsx src/routes/admin.tsx src/lib/peerswap.ts test/discovery.unit.test.mjs test/chat-consent.emulator.mjs e2e/discovery.browser.mjs --fix`, exit zero. Formatting affected these scoped files only.
- No separate old full-platform browser suite was run. Public-beta availability, live configuration, physical devices and production authorization remain unverified.

Earlier attempts are retained in temporary execution logs: one browser attempt lacked local Auth service, one had an ambiguous select label, one used old Rules in the UI namespace, and another detected stale server translation resources after HMR. The dedicated Auth/Functions services were started locally, select labels made explicit, current Rules loaded through the emulator harness without reset, and the verified Vite process restarted. The subsequent browser scenario passed without weakening assertions. Initial source editing errors were corrected before successful checks.

## Task file inventory

- src/lib/product-mode.ts
- src/lib/discovery.ts
- src/lib/directory-data.ts
- src/lib/peerswap.ts
- src/lib/i18n/locales/uz.json
- src/components/PartnerDiscovery.tsx
- src/components/MvpUnavailable.tsx
- src/components/OfferedLevels.tsx
- src/components/AppHeader.tsx
- src/components/chat/directory.tsx
- src/components/landing/EditorialLanding.tsx
- src/routes/partner.tsx
- src/routes/matches.tsx
- src/routes/dashboard.tsx
- src/routes/profile.tsx
- src/routes/onboarding.tsx
- src/routes/calendar.tsx
- src/routes/sessions.tsx
- src/routes/subscription.tsx
- src/routes/admin.tsx
- src/routeTree.gen.ts (router-generated partner route)
- firestore.rules (local source only)
- test/discovery.unit.test.mjs
- test/chat-consent.emulator.mjs
- e2e/discovery.browser.mjs
- e2e/artifacts/mvp1b/desktop.png
- e2e/artifacts/mvp1b/mobile.png
- docs/MVP_1B_IMPLEMENTATION.md

Build outputs and playwright-cli inspection snapshots are generated verification artifacts. Existing unrelated uncommitted work is preserved. No dependencies were installed.

## MVP-1C handoff

Reuse ChatEntry, Consent, existing request callables and canonical block/rate/idempotency checks. Integrate request counts/Notifications navigation and recoverable introduction/pending/accept/decline/cancel states. Add a server-authoritative sanitized directory if mutual-block invisibility is required. Keep production chat gate closed until a separately approved enablement and release review. Do not introduce lessons, payments or new settlement behavior. MVP-1D owns broader chat-workspace improvements.

No staging/production access, remote policy change, deployment, migration, destructive reset, real financial mutation, commit or push occurred. English interface support remains deferred; new UI copy uses the existing Uzbek resources.
