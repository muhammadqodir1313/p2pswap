# Phase 2 — secure chat-request foundation

Date: 2026-11-06. Implemented locally; **production disabled, not deployed**. Scope is consent backend/rules plus typed client contracts and tests. No chat UI, general message sender, learning session, wallet, payment or migration is included. Historical Phase 1/1B reports are unchanged; confirmed decisions in the Phase 2 brief supersede their proposed policy values.

## Files changed for this phase

| File | Change |
| --- | --- |
| `functions/src/chat.ts` | Transactional consent service, strict schemas, pair identity, receipts, request/report limiters, blocks, notifications and reporting |
| `functions/src/chat-text.ts` | Pure shared Unicode/UTF-8 introduction validation |
| `functions/src/index.ts` | Eight callable exports and strict DM database resolver; legacy settlement/auth functions retained |
| `firestore.rules` | Explicit private DM reads/server-only writes, private projections/control data, anti-forgery restriction for new report evidence |
| `src/lib/chat-requests.ts` | Typed callable wrappers and shared validation; no direct-write fallback and no UI activation |
| `firebase.chat-test.json` | Separate disposable emulator ports 8187/9197/5187; does not change production Firebase configuration |
| `scripts/test-chat-consent.mjs` | Unique demo project per run, dedicated loopback-only test launch, no resets |
| `test/chat-consent.emulator.mjs` | 22 source/validation/callable/concurrency/rules/regression tests against real disposable Firestore emulator |
| `test/chat-consent.http.mjs` | Actual callable HTTP smoke with local Auth tokens and Node 22 Functions emulator |
| `package.json` | `test:chat` script; no dependency changes/installations |
| `functions/lib/index.js`, `index.js.map` | Regenerated backend entry artifacts |
| `functions/lib/chat.js`, `chat.js.map`, `chat-text.js`, `chat-text.js.map`, `build-manifest.json` | New generated modules and fresh preparation manifest |
| `replica/backend.md` | Scoped backend security checklist, per applied skill |
| `docs/PHASE_2_IMPLEMENTATION_REPORT.md`, `PHASE_2_SECURITY_VERIFICATION.md`, `PHASE_2_PHASE_3_HANDOFF.md` | Delivery, evidence, limitations and next-phase contracts |

Existing `functions/lib/calendar.js`/map were reproduced by backend preparation; no calendar source change was made. Other pre-existing working-tree changes are preserved. Local ignored `test-results/phase2-*.txt` contain verification output; these are not deployment artifacts or committed reports. Frontend build regenerated ignored build output.

## Backend operations

- `createChatRequest`: authenticated actor, real active non-demo profile IDs, no self target, strict allowlisted payload; normalized introduction; one canonical unordered pair and pending generation. Returns existing incoming request without acceptance, or existing accepted conversation. New requests alone consume the rolling request limit.
- `acceptChatRequest`: recipient only, current pending generation, both block directions rechecked. One transaction creates the accepted conversation, deterministic intro at sequence 1, original sender/submission time, both inbox records, notifications, request outcome, pair reference and receipt. No post-commit introduction write.
- `rejectChatRequest`: recipient only; closes pending request and sets 24-hour pair cooldown, privacy-conscious notification kind.
- `cancelChatRequest`: sender only; closes pending request without restoring consumed request quota.
- `blockChatUser` / `unblockChatUser`: own block only on canonical pair; block cancels pending request. Unblock never resurrects it or removes the peer's block. Accepted history stays readable. Existing accepted consent may be reused after neither party blocks.
- `acknowledgeChatNotification`: own notification only; readAt is preserved on retries. This is not a message read receipt.
- `reportChatRequest`: request participants only; bounded reason/details and five new reports per rolling 24 hours; stable report/receipt IDs. Uses existing protected reports, preserves their ISO `created_at` contract, and accepts no arbitrary conversation evidence. General conversation reporting is deferred.

Every callable requires auth and the same fail-closed gate before obtaining a database handle. Test-only enablement requires `CHAT_REQUESTS_EMULATOR_ENABLED=true`, a `demo-peerswap-chat-*` project and loopback Firestore emulator. There is **no production enable override** in this phase. Client flags cannot enable it. No production config/env was edited.

## Schema and reads

| Collection | Fields/purpose | Access |
| --- | --- | --- |
| `chat_pairs/{sha256(sorted UID array)}` | Participants, generation, pendingRequestId, conversationId, blockedBy, cooldownUntilMs | Server-only; not client-enumerable |
| `chat_requests/{req_hash}` | Sender/recipient/pair/generation, introduction, pending/accepted/rejected/cancelled, timestamps, accepted conversation reference | Sender/recipient get; bounded constrained incoming/outgoing lists; no client writes |
| `private_conversations/{dm_pairHash}` | Two immutable participants, accepted consent, origin request, createdAt/lastMessageAt, lastSequence=1 | Participant get only; global lists denied |
| `.../messages/intro_{requestId}` | Plain text, senderId, sequence=1, origin request, original submittedAt and accepted createdAt | Accepted participants only; bounded parent-specific list; no client writes |
| `profiles/{uid}/chat_inbox/{conversationId}` | Peer/conversation/origin request references, lastMessageAt | Self-only; server-written |
| `profiles/{uid}/notifications/{eventId}` | Request reference/kind, createdAt/readAt, terminal status when applicable | Self-only; server-written/acknowledged |
| `profiles/{uid}/chat_blocks/{peerUid}` | Caller-owned block projection | Self-only; never reveals who else blocked them |
| `profiles/{uid}/chat_operations/{operation+action hash}` | Payload hash, original result, server time | Server-only durable retry receipts |
| `profiles/{uid}/chat_limits/{requests|reports}` | At most five recent server-time values per limiter | Server-only |
| Existing `reports/{chat_hash}` | Verified request link, reason/details, actual reporter/peer, pending status, source | Existing admin read scope; no new DM admin read privilege |

Conversation IDs are deterministic coordination IDs, not secrets. No raw introduction is copied into notifications/inbox/operation receipts. All new chat timestamps use server-generated Firestore Timestamps except existing moderation reports' ISO timestamp. Introduction normalization uses NFC, CRLF/CR conversion, edge trimming, Unicode code-point and UTF-8 limits (1,000/4,096); malformed surrogate strings and whitespace-only content fail. The client wrapper uses the same pure module. No renderer is added; future UI must render text nodes, never HTML/Markdown execution.

No composite indexes are required for the minimal Phase 2 contracts: requests use separate sender/recipient equality queries with `limit(50)`, inbox/notification reads are owner-scoped, and conversations are point gets. Rules cap list size at 50. Multi-field filtering/sorting/pagination belongs to Phase 3 and must define indexes before rollout. No production index/config change was made.

## State, retries and races

New pair → pending; recipient accept → accepted; recipient reject → rejected + 24h cooldown; sender cancel/block → cancelled. Terminal generations cannot authorize a fresh pending request. Opposite-direction creation resolves the same pending record and never auto-accepts. Accepted pair always resolves its existing conversation without a second introduction.

Receipts are scoped by actor, operation and stable clientRequestId (16–80 safe characters). A changed normalized payload under the same key fails. Retries return their original committed outcome, which may be older than current request state; clients must re-read the referenced request for current state. Blocks/auth/profile eligibility are rechecked before relevant result resolution. Notifications have deterministic IDs and acceptance updates existing notification status without resetting readAt.

All pair-affecting operations read the same canonical pair. Firestore transactions serialize conflicting accept/reject/cancel/block requests. Limiter contention across different pairs uses a common sender limiter doc. Request limit is five genuinely new requests in a rolling 24 hours; cancellation does not refund, and retries/pending/conversation resolution do not charge. Rejection creates a pair-wide 24-hour cooldown in both directions. No financial/profile document fields or session records are written by the service.

## Compatibility and release blockers

Legacy `swap_sessions`, `calendar_slots`, video, balances, subscriptions and settlement source remain unchanged. New DM never calls `createSwapRequest`, `session-room.ts` or Supabase. Narrow hardening: direct legacy report writes cannot supply `source`, `chat_request_id`, `conversation_id` or `message_ids` to impersonate new server-validated evidence. Ordinary legacy reports retain their prior behavior.

**Global legacy blocking is NOT implemented.** Existing session/slot participant message permissions still lack the new pair-block gate; old pending membership can still authorize legacy chat. Supabase broadcasts remain independently authorized and live settings unverified. These require approved compatibility/pair mapping, deployed-channel review and old-client strategy; history is not backfilled here. They block production rollout, not a reason to weaken new DM rules or silently migrate old data.

Existing release preflight still reports BLOCKED for historical calendar/attendance provenance and maintenance/hosting/rollback approvals. New chat adds its own disabled gate and compatibility/security release review. No production readiness is claimed.

## Checks actually completed

See [security verification](PHASE_2_SECURITY_VERIFICATION.md) for exact evidence and limitations. Final checks: 22/22 dedicated emulator tests; 47/47 existing Functions tests under Node 22; 28/28 existing unit tests; seven HTTP smoke groups with actual local Auth tokens; root TypeScript including E2E types, Functions compilation/typecheck, focused lint/format and production build passed. Local predeploy preparation and named-database resolution passed without deployment. Release preflight intentionally remains BLOCKED.

No browser UI/E2E flow was run: Phase 2 introduces no rendered feature and legacy browser runners use the application's existing emulator namespace/reset fixtures. No production login, recovery email, cloud data or privileged remote configuration was accessed. Earlier audit test results are not substituted for these newly executed checks.

## Rollback and stop point

New production writes are already disabled. Rollback is to keep that gate off and retain secure read/write boundaries/data; never fall back to chargeable sessions for DM. No migration exists to undo. All test accounts/data were disposable local fixtures; existing app emulators were not reset. No deployment, production financial changes, subscription changes, commit or push occurred. **Stop after Phase 2; await explicit approval for Phase 3.**
