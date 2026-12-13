# Phase 3A implementation

The only new backend operation is `sendPrivateMessage`. No route or background listener calls it. The existing callable gate checks Firebase authentication and the disposable demo-project/loopback emulator configuration before obtaining a database handle. Identity comes from the verified callable auth context. Both profiles must meet Phase 2 eligibility requirements.

## Wire and storage contracts

Input is exactly `{conversationId, text, clientRequestId}`. Conversation IDs are canonical Phase 2 DM IDs. Action IDs use the same 16–80 ASCII letters, digits, underscores and hyphens as consent operations. The client supplies an ID once per intended send and retains it across uncertain retries. The server normalizes line endings and NFC, trims edges, preserves internal whitespace, and rejects blank text, malformed UTF-16, more than 4,000 Unicode code points or more than 16 KiB UTF-8. The introduction retains its existing 1,000-point/4-KiB contract.

Success returns `{success:true, conversationId, messageId, sequence, createdAt}`. The wire timestamp is Unix milliseconds. Firestore stores the corresponding server-generated Timestamp. Sequence determines order.

Under the accepted conversation, `messages/msg_{hash([actor,clientRequestId])}` stores immutable `{senderId,text,sequence,createdAt}`. The server checks the original accepted request, its introduction, both eligible profiles, the exact canonical participant pair and the pair's current block state before acknowledging even a previously committed operation. A new send checks the stored tail, advances the safe-integer sequence and atomically updates the message, conversation tail, both inbox activity timestamps, sender limiter and operation receipt. It never writes a text preview outside the conversation.

The sender-scoped receipt binds the operation/action ID to a hash of conversation ID and normalized text. A replay must also match the actual stored message and acknowledgment. Concurrent new sends serialize on the conversation. Quotas serialize across conversations on one sender document. The initial operational limit is 30 new messages per rolling 60 seconds. Exact-boundary slots expire; retries consume zero slots. The limiter contains at most 30 millisecond timestamps. Receipts have no TTL. Quota and receipt retention need review before any rollout.

## Files changed in this phase

- Functions sources: `functions/src/chat.ts`, `functions/src/chat-keys.ts`, `functions/src/chat-text.ts`, `functions/src/private-message.ts`, `functions/src/index.ts`.
- Client: `src/lib/chat-requests.ts`, `src/lib/private-message-history.ts`.
- Access rules: `firestore.rules` (distinct participants; existing 50-row bound and write denial retained).
- Emulator verification: `test/chat-consent.emulator.mjs`, `test/chat-consent.http.mjs`.
- Compiled Functions: `functions/lib/chat.js`, `functions/lib/chat.js.map`, `functions/lib/chat-keys.js`, `functions/lib/chat-keys.js.map`, `functions/lib/chat-text.js`, `functions/lib/chat-text.js.map`, `functions/lib/private-message.js`, `functions/lib/private-message.js.map`, `functions/lib/index.js`, `functions/lib/index.js.map`, `functions/lib/build-manifest.json`.
- Documentation: this report, [security verification](PHASE_3A_SECURITY_VERIFICATION.md), and [Phase 3B handoff](PHASE_3A_PHASE_3B_HANDOFF.md).

See the linked verification for executed checks and release blockers. No deployment configuration, business policy, financial writer or legacy transport was edited.
