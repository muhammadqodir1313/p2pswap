# MVP-1E plan

Retain existing discovery/consent/messaging infrastructure. Fix sticky pagination errors, add idempotent listener ownership and read-only diagnostics, allow explicit older-page compaction, clarify navigation selection and dialog focus return, and improve mobile touch targets. Verify paginated listener counts, keyboard/reduced-motion flows, two-account messaging and financial non-interference locally. Inventory financial endpoints and propose server gating without implementing it. No financial, provisioning, Rules or chat-gate changes.

## Findings and implementation

Confirmed source defect: a success callback from one live page could reset error=false after another page failed. The hook now latches failure, closes its page subscriptions and ignores subsequent callbacks until explicit retry. Idempotent subscription scopes close all owned listeners on error/reset/unmount; late registration into a closed scope is stopped immediately. Unit tests exercise cleanup, duplicate registration, repeated close and independent scopes. Server-error timing was established by source inspection; that exact interleaving was not injected into a live Firestore stream.

The new compact control appears after multiple feed pages are loaded. It resets only that feed to its newest 50-row page and releases old page listeners/records. Older data remains available through Load More. The message component, draft and uncertain-send receipt identity remain mounted. No hard history cap or virtualization was added. Existing chronological ordering now uses lexical document-ID comparison at equal timestamps, matching the query tie-break rather than locale-dependent sorting.

Navigation selection now distinguishes Chats from Notifications despite their shared /chats path. The installed TanStack implementation automatically overwrites aria-current for matching links; an actual browser test detected two current links. Explicit undefined-tab search matching plus the router's explicitUndefined option resolves this. Partner/dashboard routes retain Discover context, onboarding retains Profile context, and inactive admin workflows are removed from active MVP navigation. Existing route guards remain.

The introduction dialog focuses its field. Escape closes it and returns focus to the visible Chats heading when the originating profile link is no longer mounted. Canonical request status changes use a status region. Mobile header/main buttons have 44px targets. Sidebar search waits for peer names/errors before announcing an empty result, preventing premature no-results feedback. New copy uses Uzbek resources; English expansion is deferred. Existing components were reused without installing external UI libraries.

## Performance measurements

Chromium measured the actual registered **paginated feed listeners** through the read-only module counter. These counts exclude the Auth provider, selected-conversation parent/message/block subscriptions and DOM observers.

| Operation | Observed paginated listeners |
|---|---:|
| Chats first page (inbox, incoming and outgoing feeds) | 3 |
| After loading the second inbox page | 4 |
| After compacting back to the newest inbox page | 3 |
| After logout/unmount | 0 |

Synthetic histories exceeded 50 conversations, requests and notifications. Load More retained access to older rows, and compaction preserved the active conversation. Each page is limited to 50 documents and has one listener. Compaction performs a new latest-page read of up to 50 documents. Profile query-cache entries may remain until their normal garbage collection or workspace cleanup; the listener counter is not a heap measurement. Message history retains its latest-50 listener and explicit bounded older reads. No per-message or per-frame React state loop was introduced.

Virtualization is deferred because this phase adds an explicit release control, and replacing the existing anchored message log could affect focus, read receipts and older-message anchoring. Multi-hour heap, regional billing, physical keyboard and very long-message-history performance were not measured. No production-capacity claim is made.

## Product and financial verification

The two-account request test covers discovery, partner navigation, keyboard activation, validation, Escape/focus restoration, pending state, Notifications and Requests, accept/decline/cancel/block, one persisted introduction, refresh and unchanged actor financial snapshots. Sender offers SQL and seeks the run-specific React skill; recipients offer that React skill and seek SQL. Role/skill fixtures are deterministic; unique suffixes avoid resetting or colliding with existing emulator records.

The messaging browser scenario covers real sends/replies, read/unread, preview and history persistence, sidebar search, loaded-scope labels, pagination, compaction, IME dispatch, in-memory drafts, actual offline/reconnect and uncertain-send retry. It checks 360px selected-conversation navigation, reduced motion, no horizontal overflow, logout and account-switch denial. A WCAG 2 A/AA axe scan returned no violations for the tested mobile conversation state. It does not establish conformance of every route or substitute for VoiceOver/TalkBack/physical-device testing. Request handling also ran at 390px; desktop ran at 1440px.

Browser route guards record and abort any attempted call to the eight financial user/admin endpoints, and require zero attempts. Synthetic profile balances, weekly usage and plan snapshots are compared at discovery/request/acceptance milestones and after terminal actions. Messaging verifies unchanged balances, counters and plans, and empty learner/teacher ledger queries. Active MVP journeys made no financial mutation. The existing full service regression suite also contains separate disposable synthetic financial fixtures; those exercises do not represent active MVP calls or real financial changes.

The discovery/profile regression also passed filter-to-detail navigation, proficiency persistence, onboarding save/skip, refresh, chat gating and excluded direct routes. Its prior button locator was updated to the already-established Chat qilish label and older-profile paging to preserve repeatability with accumulated synthetic data.

See [financial inventory and unimplemented gating proposal](MVP_1E_FINANCIAL_SAFETY.md). Authorized financial callable availability remains a release blocker. Account provisioning and its existing initial allocation are unchanged.

## Commands and current results

All tests used installed Node 24 frontend tooling and Node 22 for the service runner. Frontend was loopback port 3000, Firestore 8187, Auth 9197, Functions 5187. Browser helpers verify frontend emulatorSettings.projectId before entering credentials. Service tests use their own fresh demo-peerswap-chat-* project; browser tests use demo-peerswap-chat-ui with unique synthetic accounts. No emulator clear/reset was run. Credential/config fallback was constrained with a nonexistent credential path, loopback metadata and a dead loopback HTTP/HTTPS proxy with loopback exemptions. HTTP browser requests are limited to local/data origins. Existing emulator-only gates remained closed for real projects.

| Command | Result |
|---|---|
| Node24 node --experimental-strip-types --test test/weekly-points.test.mjs test/*.unit.test.mjs | Final 49/49 passed, zero failed/skipped |
| Node22 node scripts/test-chat-consent.mjs | 54/54 passed, zero failed/skipped, 98.48 seconds |
| Node24 node --test e2e/chat-workspace-mvp.browser.mjs | 1/1 passed, zero failed/skipped, 39.80 seconds |
| Node24 node --test e2e/chat-requests.browser.mjs | Corrected navigation run 1/1 passed, zero failed/skipped, 41.43 seconds |
| Node24 node --test e2e/discovery.browser.mjs | 1/1 passed, zero failed/skipped, 17.63 seconds |
| npm run typecheck | Passed after router matching correction |
| npm run build | Final passed |

Focused lint command was `node node_modules/eslint/bin/eslint.js src/lib/subscription-scope.ts src/lib/product-mode.ts src/components/chat/usePagedRows.ts src/components/chat/ConversationSidebar.tsx src/components/chat/Consent.tsx src/components/AppHeader.tsx src/routes/chats.tsx test/mvp-hardening.unit.test.mjs e2e/mvp-network-guard.mjs e2e/chat-requests.browser.mjs e2e/chat-workspace-mvp.browser.mjs e2e/discovery.browser.mjs --fix`. Remaining verification output is read before reporting completion.

Final counted result is 106 passes (49 unit + 54 emulator + 3 browser), zero failed/skipped. Final lint, unit suite, typecheck and production build each exited zero. The corrected request and profile scenarios ran after the final navigation fix; the messaging scenario passed with the financial-attempt guard and listener measurements. No historical execution was included in these totals.

The initial strengthened request browser test failed on the duplicate aria-current links, accurately identifying the router behavior; it passed after the source fix. Prior report counts are historical and excluded. Repeat runs and assertions inside one browser scenario are not counted as extra test cases. The separate Functions unit suite was not rerun because no backend source changed. Physical-device, VoiceOver/TalkBack, remote configuration and production tests were NOT EXECUTED, not counted as skipped runner cases.

## Exact files changed

- src/lib/subscription-scope.ts
- src/lib/product-mode.ts
- src/components/chat/usePagedRows.ts
- src/components/chat/ConversationSidebar.tsx
- src/components/chat/Consent.tsx
- src/components/AppHeader.tsx
- src/components/app-theme.css
- src/routes/chats.tsx
- src/lib/i18n/locales/uz.json
- test/mvp-hardening.unit.test.mjs
- e2e/mvp-network-guard.mjs
- e2e/chat-workspace-mvp.browser.mjs
- e2e/chat-requests.browser.mjs
- e2e/discovery.browser.mjs
- docs/MVP_1E_IMPLEMENTATION.md
- docs/MVP_1E_FINANCIAL_SAFETY.md
- e2e/artifacts/mvp1e/desktop.png
- e2e/artifacts/mvp1e/mobile.png

The inherited request/profile harnesses also refreshed generated e2e/artifacts/mvp1c/conversation.png and e2e/artifacts/mvp1b/desktop.png/mobile.png. Local build and playwright inspection files are generated artifacts. No dependency, lockfile, Rules, Functions, financial schema or provisioning source was edited in this phase.

## Remaining limitations and MVP-1F handoff

No known local functional blocker remains in the verified flows. Public beta stays NO-GO: public chat is intentionally gated, deployed indexes/IAM/Rules are unverified, and existing authorized financial callables/schedulers remain available under their historical contracts. The financial gating design requires separate explicit approval and tests; it was not implemented. Prior calendar attendance provenance and release governance gates remain open.

MVP-1F should prepare the full Demo Day rehearsal script, approve the exact local data namespace/cleanup policy, verify safe startup in a clean environment and repeat the selected journeys with operators. Future release verification requires a separate authorized target and permission scope. Do not start financial gating, staging, deployment, lessons or video as part of this handoff.

No staging or production service was accessed. No real accounts, balances or records were modified. No migration, deployment, remote policy update, destructive reset, historical deletion, commit or push occurred. Stop after MVP-1E.
