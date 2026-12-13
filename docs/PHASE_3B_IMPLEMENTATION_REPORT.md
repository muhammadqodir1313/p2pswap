# Phase 3B implementation report

Phase 3B adds recipient acknowledgments to the emulator-only consent DM engine. The public send acknowledgment and the Phase 3A message format are unchanged. No route invokes the new callables.

## Authoritative records

| Record | Fields and invariant | Access |
| --- | --- | --- |
| Conversation parent | `readState = {version:1, target, through, incoming:[n,n], read:[r,r], readSequence:[s,s]}`. Array indices follow immutable, sorted participantIds. Target equals lastSequence. Through is the last indexed sequence. Incoming totals sum to through. Read ordinals and their global boundaries advance together. | Accepted participants may point-read. Server writes. |
| `read_positions/{sequence}` under the conversation | Immutable `{messageId,recipient,ordinal}`. Each committed sequence has exactly one recipient. Ordinals start at one independently for each recipient. | Server only. |
| Existing own inbox document | `readVersion, incomingTotal, readOrdinal, readSequence, unreadCount`. Unread equals incomingTotal minus readOrdinal. Projections become available together when initialization finishes. | Owner get or bounded list; server writes. |
| Existing own notifications collection | Deterministic `message_{messageId}` document with kind `private_message`, conversationId, messageId, sequence, createdAt and nullable readAt. One per newly committed message, including newly accepted introductions. | Owner get or list with limit ≤50; server writes. |
| Existing chat_operations collection | Actor-scoped hash of operation and clientRequestId. Read operations bind action ID to a hash of conversationId, sequence and messageId. | Server only. |

Ordinals live outside immutable message bodies so the original introduction, provenance, timestamps, message IDs and pagination remain valid. A sender can compare their committed message sequence to the peer's authoritative readSequence using one conversation snapshot. There are no per-message receipt updates or extra indexes.

## Transactions and callables

- **Accept:** creates the sequence-one index row, one incoming ordinal for the recipient, zero read cursors, both inbox projections and the recipient notification in the original acceptance transaction.
- **Send:** shares authorization with read and initialization. Existing same-payload sends return their committed acknowledgment after reauthorization. A new send validates the initialized totals, cursor positions, projections and tail. Message, ordinal, counters, inboxes, notification, limiter, tail and send receipt commit together. A block or disabled profile prevents new activity. Existing accepted history remains readable according to Phase 2 rules.
- **markConversationRead** accepts exactly `{conversationId,messageId,upToSequence,clientRequestId}`. Use the last incoming message in the displayed contiguous prefix. The extra message ID binds the global sequence to a particular immutable document in this conversation. Server validates the sender is the peer and confirms the exact sequence, recipient and ordinal. It updates only the actor's cursor and inbox using max semantics. Response contains success, conversationId and the current owner projection. An old or retried acknowledgment returns current values. Reusing the action ID for different content fails.
- **initializeConversationReads** accepts only `{conversationId}` and returns `{ready,through}`. One call indexes at most 32 records. Repetition may progress another batch; every committed sequence is counted exactly once. Repeating on a ready conversation validates and returns its checkpoint. No global scan or scheduled job was added.
- **acknowledgeChatNotification** remains an owner-only dismissal, including for historical notifications on blocked conversations. It changes only the notification's readAt. The message-read callable never edits notifications.

## History compatibility

The initializer starts from zero incoming and read ordinals only for an uninitialized Phase 2/3A conversation. It validates the canonical accepted grant, both live profiles, the sequence-one introduction and both legacy inboxes. Rows must have consecutive global sequences and participant senders. A 33rd lookahead row detects duplicates at a batch boundary. Each transaction creates immutable ordinal rows and advances the checkpoint together. Continuation checks the saved position against its ordinal. A missing/corrupt checkpoint with conflicting projections or sidecars fails closed. No source history is updated.

Until through reaches target, fresh sends and reads fail with `failed-precondition` and `details.reason = read-initialization-required`. Authorized send retries can still recover an already-committed acknowledgment. On the final batch both inbox projections are published atomically, with **all historical incoming messages unread**. Historical initialization produces no retroactive notifications. Checkpoint, block, profile, send and read races serialize through Firestore transactions. No production backfill was run.

## Exact phase files

- Functions source: `functions/src/chat-access.ts`, `functions/src/chat-read.ts`, `functions/src/chat.ts`, `functions/src/private-message.ts`, `functions/src/index.ts`.
- Client: `src/lib/chat-requests.ts`, `src/lib/private-message-history.ts`.
- Authorization: `firestore.rules`.
- Tests: `test/chat-consent.emulator.mjs`, `test/chat-consent.http.mjs`. The existing pagination fixture now builds genuine pre-3B-shaped history and initializes it before the concurrent append. Its paging and privacy assertions remain.
- Generated Functions: `functions/lib/chat-access.js`, `functions/lib/chat-access.js.map`, `functions/lib/chat-read.js`, `functions/lib/chat-read.js.map`, `functions/lib/chat.js`, `functions/lib/chat.js.map`, `functions/lib/private-message.js`, `functions/lib/private-message.js.map`, `functions/lib/index.js`, `functions/lib/index.js.map`, `functions/lib/build-manifest.json`.
- Documentation: this report, [security verification](PHASE_3B_SECURITY_VERIFICATION.md), and [Phase 3C handoff](PHASE_3B_PHASE_3C_HANDOFF.md).

See verification for current test evidence, limits and release gates. The server can verify membership and message boundaries; the client remains responsible for truthfully reporting a displayed prefix.
