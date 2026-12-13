# Phase 2 → Phase 3 handoff

Date: 2026-11-06. **Phase 2 ends here. Phase 3 requires explicit approval.**

Read [implementation report](PHASE_2_IMPLEMENTATION_REPORT.md), [security evidence](PHASE_2_SECURITY_VERIFICATION.md), and the unchanged Phase 1/1B reports. Confirmed Phase 2 decisions supersede historical proposed defaults. New production operations remain disabled.

## Safe foundations

`functions/src/chat.ts` plus eight exports in `functions/src/index.ts` provide create/accept/reject/cancel/block/unblock, own notification acknowledgment and request-scoped reporting. `src/lib/chat-requests.ts` is the typed client boundary with shared pure text validation. No frontend route/component invokes it yet. There is no direct-write fallback.

Create input: `{recipientUid, introduction, clientRequestId}`. Accept/reject/cancel/report use `requestId`; block/unblock use `peerUid`; acknowledgment uses `notificationId`. Every call requires a stable 16–80 character safe action ID. Reports additionally take allowed reason and <=1,000-code-point details. Unknown fields, caller-supplied actor/role fields and invalid IDs fail. All user-facing errors remain Uzbek.

Results contain `success`, optional status/requestId/conversationId/direction/blocked/reportId. `blocked` describes only the caller's own block setting. Generic unavailable errors do not reveal peer block identity. A create resolving an incoming pending request **does not accept it**. Existing accepted resolution creates neither an extra intro nor a lesson. Persist action IDs across uncertain retries; same operation/action with a changed normalized payload is rejected. Receipt results are historical outcomes: fetch the current request afterward rather than assuming a retried `pending` result is current.

## Read contracts

- Requests: separate `chat_requests` queries where senderId==uid and recipientId==uid, each with `limit(50)`. Only those two participants may get a request. Combine/deduplicate client-side. Add indexes only when actual Phase 3 filtered/sorted query shapes require them.
- Inbox: `profiles/{uid}/chat_inbox`, owner only, `limit(50)`. Conversation metadata is a point get from its ID; global conversation list is denied.
- Conversation messages: only accepted parent participants; Phase 2 contains one intro at sequence 1. Parent-scoped bounded reads are allowed, all client writes denied. No collection-group workaround.
- Notifications and own block projections: owner-only bounded lists. Request notifications link to a request, from which accepted conversationId can be resolved. Acknowledging a notification is not a message-read action.
- Pair, limiter and operation-receipt documents remain server-only. Never expose blockedBy or controls through new UI queries.

Intro text is plain untrusted text. Render `{message.text}`/equivalent text nodes; never `dangerouslySetInnerHTML`, raw HTML or executable Markdown. The shared module normalizes NFC and line endings and enforces 1,000 code points/4 KiB; do not use UTF-16 `string.length` for a conflicting client counter.

## Work Phase 3 may add after approval

1. Server-only ordinary text-message operation with accepted immutable membership, canonical pair block check and stable send deduplication in the same transaction. No client message writes and no session-room/Supabase transport.
2. Truthful server-acknowledged sent state, bounded incremental history, safe account/route cleanup and stable scroll position. No automatic jump when reading older history.
3. Authoritative incoming ordinals/read cursors/unread projections; Phase 2 has **not** initialized these semantics. Define a compatibility initializer for the first intro exactly once before normal sends, without duplicating it. Shared sequence begins at 1. Own messages must not count as unread, and background fetching must not mark read.
4. Request/chat/notification UI and responsive navigation only within the subsequently approved UI scope; preserve focus, Uzbek localization and existing design/motion fallbacks. No video/audio/typing/presence/attachments.
5. Broader scoped conversation reporting, indexes and operational controls only with strict evidence/membership validation. Current `reportChatRequest` covers request abuse, not arbitrary message evidence.

## Blocked work

No learning sessions, role/start/completion UI, PeerPoints wallet/reservations/settlement, subscription or payment changes. Those belong to the updated later roadmap, despite their approved future product rules. New chat must never invoke `createSwapRequest` or consume weekly counters/balances.

Do not activate production gates, deploy rules/Functions/frontend, migrate histories or expose old channels as private DM. Legacy pending-chat and global-block bypasses remain rollout blockers. Their migration/compatibility handling cannot be inferred from the new pair documents. No accepted legacy session is automatically a permanent-DM consent grant.

## Reproducing local checks safely

Use installed Node 22 for Functions and a supported frontend Node >=24.12, plus Java required by the installed Firestore emulator. No installation is needed for this delivery. Do not run the old 8080 reset-based rules runner against the user's app emulator.

1. Start only the dedicated Firestore emulator using `firebase.chat-test.json`, demo project `demo-peerswap-chat-local`, loopback port 8187. The existing Firebase CLI is at `node_modules/firebase-tools/lib/bin/firebase.js`; use its actual `emulators:start --only firestore --project demo-peerswap-chat-local --config firebase.chat-test.json` command.
2. Run `npm run test:chat`; the runner assigns a fresh demo namespace and uses no reset/clear/delete. For the declared Functions runtime, invoke `scripts/test-chat-consent.mjs` with the installed Node 22 after compilation.
3. HTTP smoke additionally requires Auth 9197 and Functions 5187 started under Node 22 with project `demo-peerswap-chat-http`, inherited loopback Firestore host and `CHAT_REQUESTS_EMULATOR_ENABLED=true`. Set `GCLOUD_PROJECT=demo-peerswap-chat-http`, `FIRESTORE_EMULATOR_HOST=127.0.0.1:8187`, `FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9197` in the smoke process, then run `node test/chat-consent.http.mjs`. No real accounts or emails are used.
4. Use the existing offline `verify:deploy` preparation helper with `PEERSWAP_FUNCTIONS_NODE` pointing to Node 22; it compiles/verifies but does not deploy. Existing release preflight must still report its unresolved gates.

Final Phase 2 results: 22 dedicated tests, 47 existing Functions tests and 28 existing unit tests passed, no failures/skips; HTTP smoke's seven groups passed. Typechecks, focused lint/format, compilation, production build and local deployment preparation passed. Browser UI and production verification were not executed. See security report for evidence and caveats.

Rollback: keep production disabled, preserve data/rules and stop new local entry points; never reroute DM through chargeable sessions. Request explicit approval before beginning Phase 3.
