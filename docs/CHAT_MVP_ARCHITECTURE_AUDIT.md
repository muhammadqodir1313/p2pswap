# Secure consent-based chat MVP — architecture audit

Date: 2026-11-06. Scope: **Phase 1 only; repository inspection and migration design.**

No application code, security rules, feature flags, cloud configuration, or data were changed for this audit. No migration, deployment, account creation, production database inspection, or Firestore reset was performed. The companion [implementation plan](CHAT_MVP_IMPLEMENTATION_PLAN.md) is a proposal requiring explicit approval before Phase 2.

## Recommendation

Choose **C: hybrid architecture**. Add Firebase-native private conversations with their own consent boundary, while retaining existing session/calendar chat as explicitly identified historical infrastructure. Reuse Firebase Authentication, the configured Firestore database, callable Functions, existing UI primitives, and safe retry patterns. Do not reuse session membership as private-chat consent, send private messages through the Supabase bridge, or relabel the existing chargeable request function as free chat.

The current repository does not implement the requested private-chat model. Its messages belong to exchange sessions or calendar slots. The checked-in message rules allow parent participants to read/create messages without requiring acceptance. This is a source-confirmed authorization mismatch with the new requirements, not a verified production exploit. Cloud-deployed rules, channel policies, and historical records were not inspected.

## Actual architecture and entry points

Paths below are repository-relative. They describe current source, not proposed features.

| Area | Actual files/functions | Current behavior and implication |
| --- | --- | --- |
| Discovery | `src/routes/matches.tsx`, `src/components/MatchCard.tsx`, `src/components/AiMatchFinder.tsx` | Matching cards create exchange requests. `MatchCard.requestSwap` calls `callCreateSwapRequest`; quota/upgrade state is part of this CTA. |
| Dashboard | `src/routes/dashboard.tsx`, `src/components/UserDashboardSwapsAndSkills.tsx` | Requests, accepted exchanges, and selected session chat are embedded in dashboard state. Existing session IDs cannot become DM pair IDs implicitly. |
| Requests | `src/lib/functions.ts`, `functions/src/index.ts:createSwapRequest` (line 448) | Authenticated callable; stable request-ID retry deduplication, participant profile checks, plan limits, and transactional quota consumption. No introduction or canonical unordered-pair consent record. |
| Session lifecycle | `src/routes/sessions.tsx`, `UserDashboardSwapsAndSkills.tsx`, `firestore.rules` | Acceptance/cancellation use direct Firestore updates. Pending recipient may accept; participants may cancel. Rejection and cancellation are not independent request outcomes. |
| Session queries | `src/lib/peerswap.ts:fetchMySessions` | Separate requester/partner queries merged and sorted locally. Errors can become an empty result. This is not an accepted-DM inbox. |
| Durable chat | `src/lib/session-room.ts:subscribeSessionMessages`, `sendSessionChatMessage`, `updateSessionChatMessage` | Firestore listener/direct transaction writes, not a private-message callable. Messages live under a parent session or slot. |
| Chat presentation | `src/components/RealtimeSessionChat.tsx`, `SessionChatModal.tsx` | Plain-text messages, local pending-send UI, stable retry IDs, logistics controls, typing broadcast. No durable read/unread model or history pagination. |
| Video/session UI | `VideoSessionModal.tsx`, `/sessions`, `/calendar`, dashboard exchange panel | WebRTC/media, attendance, recording, review and scheduling dependencies. Hiding one button would not isolate these flows. |
| Alternate realtime path | `session-room.ts:createSessionChannel`, `src/integrations/supabase/client.ts`, `mock-client.ts`, `auth-attacher.ts` | Separate Supabase broadcast transport for chat/update, typing, attendance and WebRTC signaling. Firebase authentication/rules do not automatically authorize it. |
| Reporting | `ReportUserModal.tsx`, `src/lib/functions.ts:callReportUser`, `functions/src/index.ts:reportUser` (line 712), `/admin` | Callable and direct-write fallback paths exist; reports are admin-readable. No private-conversation membership/evidence model. |
| Identity | `src/lib/auth.tsx`, `firebase.ts`, `profile-provisioning.ts`, auth/onboarding routes | Existing Firebase identity and provisioning should remain authoritative; no additional auth provider is needed. |
| Economy | `functions/src/index.ts:executeSessionSettlementTransaction`, `completeSession`, `confirmSessionAttendance`, `weeklyReset`, `autoResolveStaleSessions` | Session quotas, attendance, settlement, stale-session review and subscription functions must remain separate from free DM. |

Existing routes are `/`, `/login`, `/signup`, `/forgot-password`, `/onboarding`, `/dashboard`, `/matches`, `/profile`, `/sessions`, `/calendar`, `/subscription`, and `/admin`, with shared behavior in `src/routes/__root.tsx`. A dedicated `/chats` route is **proposed**, not implemented. Session/chat/video selection currently uses component state; do not invent existing room deep-link parameters. Inventory actual saved links and notification URLs before compatibility changes.

### Current exchange-to-message data flow

1. A matching card invokes `createSwapRequest` with peer/skill/role context and an action request ID.
2. The callable transaction creates a pending `swap_sessions` document and increments `weekly_lessons_used` and `weekly_points_used` according to existing plan rules. A retry of the same action resolves the existing session; a new action ID can produce another session for the same pair.
3. Recipient acceptance updates that parent to `accepted`. UI exposes chat/video controls for appropriate session states.
4. `session-room.ts` selects `calendar_slots/{id}/messages` when IDs start with `demo-slot-` or `slot_`; otherwise it uses `swap_sessions/{id}/messages`. Passing a new DM identifier into this helper would target the wrong collection.
5. `sendSessionChatMessage` checks current auth UID, trims nonempty text, enforces a 4,000 JavaScript-string-length bound, and uses a stable message ID in a Firestore transaction. Existing same-ID sender/text is treated as a retry. A 15-second deadline bounds the client wait.
6. Message snapshots load the entire parent history ordered by `createdAt`. The UI renders text through React, but automatically scrolls on messages/typing updates, even when the reader is viewing older history.
7. Accepted session attendance/settlement and stale-session schedulers continue independently. They must never see a free DM represented as a new session.

### Current collections and authorization boundaries

| Resource | Checked-in access boundary | Compatibility concern |
| --- | --- | --- |
| `profiles/{uid}` | Signed-in profile reads; owner-editable presentation fields with economy restrictions; admin privileges | Public profile eligibility is not message consent. New private subcollections need explicit rules; parent document permissions do not automatically protect them. |
| `swap_sessions/{id}` | Requester/partner or admin reads; normal creation through callable; constrained status updates | Admin/session participant permission is broader than the proposed two-person DM boundary. |
| `swap_sessions/{id}/messages/{messageId}` | Parent participant or admin reads/creates; matching `senderId`; nonempty bounded string | No parent acceptance requirement. No field allowlist, trimmed-content check, trusted timestamp requirement, or controlled message type. |
| `calendar_slots/{id}` | Owner/partner/admin or public teach/learn slot visibility | Earlier calendar privacy work must remain intact. A requested public slot can acquire a partner before owner confirmation. |
| `calendar_slots/{id}/messages/{messageId}` | Similar participant/admin rules to session messages | Also lacks an accepted-consent requirement. Must not become an alternate DM path. |
| `reports/{id}` | Admin reads; client creation checks reporter identity and non-self target | No strict conversation-membership/evidence validation or complete payload schema. Do not copy the fallback into new chat reports. |
| `point_transactions` and settlement records | Protected economy paths | Retain unchanged. New chat must not touch balances, weekly usage, subscriptions or settlement records. |
| Proposed private requests/conversations/inbox/blocks | No current implementation or matching permission grants found | New paths currently fall through default deny. Design them additively, not through a broad recursive allow. |

The message rules are at `firestore.rules:170` and `:264`; parent lifecycle rules start at `:123` and `:211`. Participant message updates can change `logistics` while retaining sender/text, without a detailed logistics-state schema. Direct clients can therefore exercise capabilities hidden by UI controls. This audit did not execute those writes.

### Alternate transports and caches

`createSessionChannel` uses `session-room:${sessionId}` with broadcast configuration but no explicit `private: true` or Firebase membership handshake in the call. Its exported send/update methods persist to Firestore and broadcast message payloads. Current chat also uses the channel for typing, while video uses signaling/attendance. These paths must all be included in compatibility review.

The real Supabase client has its own session handling; `auth-attacher.ts` reads a Supabase session rather than establishing a Firebase-UID authorization bridge. The mock implementation uses same-origin `BroadcastChannel`; its `removeChannel` is a no-op and does not close that channel. Neither mock behavior nor possession of a channel name proves two-user authorization. Real project RLS/public-channel settings are unknown. Private realtime authorization requires explicitly configured authorization, not merely an authenticated Firebase browser; see [Supabase Realtime authorization](https://supabase.com/docs/guides/realtime/authorization).

Local session history/attendance and IndexedDB recordings also exist in `session-room.ts`. History keys use session IDs rather than an account namespace. Do not use them as a private DM cache or settlement authority. New DM state should be cleared/unsubscribed on logout/account change, with any future persistent cache receiving a separate privacy design.

## Findings and release implications

Severity describes risk if the current infrastructure is reused for the requested MVP. No production exposure or incident is asserted.

| ID | Priority | Evidence / reproduction at source level | Expected versus current | Required direction; verification status |
| --- | --- | --- | --- | --- |
| CHAT-01 | P1 security release blocker | Pending session already contains both UIDs; nested message rules check participant identity, not accepted status | Pending introduction must not grant ordinary chat; current direct reads/writes can be authorized before acceptance | Separate consent boundary; explicitly gate retained legacy paths. Source confirmed, no live exploit test. |
| CHAT-02 | P1 privacy release blocker | `createSessionChannel` exposes independently authorized broadcasts; actual service policies unknown | No alternate unapproved message/signal path; Firebase rules alone cannot guarantee channel isolation | Keep new DM off this bridge; verify/isolate retained production channels before rollout. Deployment impact unverified. |
| CHAT-03 | P1 economy/flow conflict | `createSwapRequest` increments existing weekly counters and makes settlement-eligible session entities | Chat is free and must not create an exchange session | New chat callables and collections; retain old function and policies for compatibility. Source confirmed. |
| CHAT-04 | P1 consent/concurrency gap | Existing request ID hashes caller/action, not unordered pair; no server block/rate infrastructure for DM | One pending request/accepted conversation per pair; race-safe consent | Canonical pair transaction plus generation/idempotency records. Not currently implemented. |
| CHAT-05 | P2 message integrity | Rules validate sender/text length but allow additional payload/timestamp/type fields and unconstrained logistics replacement | Strict immutable server-authored envelope; no forged system/read state | Server-only new message writes and strict schemas. Source confirmed; legacy migration cannot trust all old metadata. |
| CHAT-06 | P2 usability/scaling | Whole-history listener; automatic scrolling on messages/typing | Incremental history, stable reading position, visibility-aware read receipts | Bounded queries and explicit new-message affordance. Source confirmed, no fresh UI reproduction in this phase. |
| CHAT-07 | P1 missing safety capability | No block store or two-way send enforcement found; report fallbacks lack conversation checks | Block must stop new requests and continued messaging through every retained path | Shared server block control and scoped report evidence; compatibility gate required. |
| CHAT-08 | P2 missing product capability | No durable notifications, DM inbox, sent/read cursors or unread architecture found | Requests visible in Chats and Notifications; accurate unread/read state | Add minimal per-user projections; Sonner toasts are not a notification inbox. |
| CHAT-09 | P2 cache/lifecycle risk | Account-unscoped local history; mock channel cleanup no-op | No account-crossing DM cache or accumulated channel subscriptions | Do not reuse caches/bridge for DM; audit retained legacy cleanup in approved implementation. Source confirmed. |

## Infrastructure worth reusing

- Firebase Auth, profile provisioning, protected route behavior, Uzbek localization, and existing auth recovery.
- Configured Firestore instance and callable client wrapper conventions. Derive actor identity from callable auth, never payload UIDs.
- Transactional idempotency ideas from existing request/message helpers, with new pair-level invariants.
- Existing Dialog, Tabs, Button, Textarea, Avatar, ScrollArea, icons, focus handling, toast feedback and theme tokens. UI changes need their own rendered review in Phase 4; no component dependency is required in Phase 1.
- Existing rules/Functions/browser test structure, after making new tests safe and isolated without database resets.

Do not reuse video signaling, typing, recordings, attendance, logistics proposals, point calculations or demo-profile fallbacks as DM functionality. `fetchProfiles` can return demo profiles on errors/empty results; the new server must validate actual target profiles and refuse demo/nonexistent identities rather than fabricating conversations.

## Migration options

| Option | Benefits | Risks / complexity | Assessment |
| --- | --- | --- | --- |
| **A. Extend session chat in place** | Least apparent UI/data duplication; existing listeners and dialogs | Parent membership/status/admin access conflicts with explicit consent; overloaded slot-ID routing; quota and settlement coupling; duplicate historical sessions; logistics/video fields and alternate transport; broad migration surface | High security and regression complexity despite fewer new files. Not recommended. |
| **B. Separate private conversation infrastructure** | Clean consent model and isolated server APIs/rules; free messaging separated from economy | A parallel DM system alone does not resolve old chat entry points, history, old clients, deep links or bypasses. Replacing all old chat would increase migration risk | Appropriate new DM boundary, insufficient compatibility strategy on its own. |
| **C. Hybrid: isolated DM plus explicit legacy compatibility** | Same clean DM boundary as B; historical chats remain identifiable; no destructive merge; additive rollout and controlled feature gates | Must maintain an explicit legacy adapter, security gates and temporary dual histories. Requires inventory and careful old-client cutover | **Recommended.** Lowest risk to consent, historical data and existing business logic. |

“Hybrid” does not mean sending the same message into both stores. New DM has one authoritative Firebase path. Legacy history remains in its original parent collections; it is not automatically imported or granted permanent-DM consent.

## Historical compatibility and release gates

Before approving any migration, inventory existing session/slot statuses, participant identities, duplicate pairs, orphaned messages, timestamp/type variants, active exchanges, saved links and deployment versions using an approved read-only procedure. No such remote inventory ran in Phase 1. Preserve each original history and ID; never silently merge/delete duplicates. Accepted session participation does not automatically authorize a new permanent private conversation.

Keep `/sessions` and `/calendar` available for approved history/active-session compatibility. Hide new video/session entry controls only after documenting how active users finish or view existing records. Preserve `VideoSessionModal`, callables, schedulers, billing and settlement source. A feature flag hiding the UI is not authorization.

Legacy pending-message access and block bypasses are rollout blockers. Future rules/server changes must gate every retained write path, including calendar chat and old clients. Legacy parents will need a trusted server-authored pair mapping/consent provenance if rules are to consult canonical blocks; rules cannot simply compute the proposed SHA-256 pair key from arbitrary UIDs. Unknown/ambiguous historical consent must be reviewed, not inferred from the existence of a message or blindly granted access.

`scripts/release-preflight.mjs`, existing deployment-preparation tests and historical-calendar documentation retain their release gates. Firebase rules, Functions and the Workers frontend do not deploy atomically. This chat proposal does not waive earlier undeployed security fixes, attendance provenance review, historical calendar review, maintenance/canary/rollback approval or production configuration verification.

## Runtime and operational constraints

- `src/lib/firebase.ts` and `functions/src/index.ts:getDb` select the existing configured database. `firebase.json` explicitly targets the named database `ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1` in the existing project. Do not accidentally deploy DM rules to `(default)` or silently write DM data there. Verify the Functions database selection explicitly, including its current fallback behavior, before rollout.
- DEV loopback emulator guards use `demo-peerswap`; Auth/Firestore/Functions ports are 9099/8080/5001 where configured. Production configuration must remain distinct.
- Root `package.json` requires Node >=24.12; Functions use their own Node 22 runtime. Do not import Admin SDK or Node-only crypto into the browser/Cloudflare renderer.
- `nitro.config.ts` uses `cloudflare-module`, Node compatibility and `src/worker-renderer.ts`. Keep private access behind Firebase clients/callables, with listeners mounted in browser effects and cleaned up on account/route changes.
- No dedicated chat composite-index configuration was found. Select indexes from bounded approved queries, deploy before enabling clients, and test the named database target.

## Complexity estimate and assumptions

Planning estimate, not a delivery commitment: request/security backend 5–8 engineer-days; message/read/unread engine 4–6; UI and notifications 4–6; legacy compatibility 2–4; security/browser regression and documentation 3–5. Approximately **18–29 engineer-days**, plus review and any historical-data/configuration remediation. Existing identity/UI primitives reduce work; alternate legacy transports and consent provenance increase it.

Unverified: deployed rules/Functions versions; Supabase private/public policies and actual channel use; production history volume/duplicates/consent provenance; real saved deep links; moderation retention requirements; index coverage and operational quotas. Product approval is needed for rejection cooldown, exact text/rate limits, retained blocked-history behavior, unblock behavior and legacy active-session compatibility.

## Checks actually completed

**Executed:** read-only file inspection/searches of the above routes, helpers, Functions, rules, tests, package/runtime/deployment configuration and prior reports; current Git status inspection; source fingerprint capture for six key auth/chat/economy files. Consulted current primary documentation for [Firestore transactions](https://firebase.google.com/docs/firestore/manage-data/transactions), [rules/query constraints](https://firebase.google.com/docs/firestore/security/rules-query), [rules conditions and server SDK bypass](https://firebase.google.com/docs/firestore/security/rules-conditions), and [Supabase Realtime authorization](https://supabase.com/docs/guides/realtime/authorization). Reviewed relevant Supabase changelog guidance for the existing bridge; no Supabase connection was established.

**Source-reviewed, not executed:** `test/firestore-rules.test.mjs`, `test/qa-idempotency.test.mjs`, `test/qa-privacy.test.mjs`, Functions security/stabilization/deployment tests, existing browser auth/onboarding/QA suites and Workers runner. Current message-rule tests seed accepted parents and cover outsiders/spoofing, not the complete pending-consent/block/read-state model. `test/firestore-rules.test.mjs:70` calls `clearFirestore`; related suites also reset data. Those suites were deliberately not run because this brief prohibits Firestore resets.

**Not executed:** browser click-through/security probes, emulator writes, unit suites, typecheck, lint or production build. This is documentation-only Phase 1; prior QA report results are historical and are not new verification of the proposed chat. No screenshots or motion recording were captured. No implementation or security-test pass is claimed.

**Delivery checks:** both Markdown files passed UTF-8/replacement-character and local-link checks. SHA-256 fingerprints for `firestore.rules`, `functions/src/index.ts`, `src/lib/session-room.ts`, `RealtimeSessionChat.tsx`, `VideoSessionModal.tsx` and `MatchCard.tsx` matched the read-only audit baseline after document creation. Existing unrelated working-tree changes were not reverted.

## Phase outcome and next step

Phase 1 delivers this audit and its companion implementation plan. No runtime rollback is needed because only these two documents are added; existing unrelated working-tree changes are preserved. The next recommended step is **explicit approval of Option C and its listed policy/compatibility decisions**, followed by Phase 2 server/rules implementation and isolated tests. Do not proceed to implementation or deployment on the basis of this audit alone.
