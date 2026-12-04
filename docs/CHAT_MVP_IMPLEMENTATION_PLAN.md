# Secure consent-based chat MVP — implementation and migration plan

Date: 2026-11-06. **Proposal only. Requires explicit approval before Phase 2.**

Read with [the architecture audit](CHAT_MVP_ARCHITECTURE_AUDIT.md). No schema, code, rules, flags, cloud resources, accounts or data have been changed to implement this plan. Existing Uzbek UI, identity, recovery, onboarding, PeerPoints, subscriptions, security fixes and release gates remain intact.

## 1. Architecture decision and invariants

Recommend Option C: a new Firebase-native private DM boundary, plus explicit historical session/calendar compatibility. Existing session messages remain where they are. New messages never use `session-room.ts` ID-prefix routing, Supabase broadcasts, video signaling or local-history fallbacks.

Release invariants:

1. Authenticated, server-derived actors only; no trusted sender/role/participant fields from clients.
2. Exactly one pending request and at most one accepted DM conversation per unordered UID pair.
3. Pending requests expose introductions only to their sender and recipient; no active conversation or ordinary-message access before recipient acceptance.
4. Acceptance atomically creates/resolves the conversation, stores the introduction once, changes request state and updates inbox/notification projections.
5. New chat touches no exchange quota, session, balance, settlement or entitlement records.
6. Blocks stop new requests, acceptance and continued messaging through all retained write paths, not merely the new composer.
7. Only the two participants read private conversation content. Do not inherit blanket admin access from legacy session rules.
8. Existing data is preserved. New DM consent is never inferred automatically from historical exchange participation.

Firestore Admin SDK writes bypass client rules; every callable therefore needs explicit authorization and validation. Transactions may retry, so their bodies must have no external side effects and all reads must precede writes. See [Firestore transactions](https://firebase.google.com/docs/firestore/manage-data/transactions) and [rules conditions](https://firebase.google.com/docs/firestore/security/rules-conditions).

## 2. Proposed minimal authoritative model

Names and fields below are **proposed**, not existing APIs. Final TypeScript schemas and index definitions belong to approved implementation.

| Path | Authority / purpose | Main fields |
| --- | --- | --- |
| `chat_pairs/{pairKey}` | Server-only coordination record; never directly listable/readable by clients | immutable sorted `participantIds`, generation, current pending request, accepted conversation ID, per-user block flags, rejection cooldown timestamp |
| `chat_requests/{requestId}` | Server writes; sender/recipient reads only | immutable sender/recipient/pair/generation, normalized introduction, optional validated skill context, pending/accepted/rejected/cancelled status, creation/update/response timestamps, conversation ID only after acceptance |
| `private_conversations/{conversationId}` | Server writes; exactly two accepted participants read | immutable pair/participants/origin request, accepted grant, createdAt, last sequence/message summary, per-participant incoming totals and read cursors |
| `private_conversations/{id}/messages/{messageId}` | Server writes only; parent-authorized reads | immutable sender UID, plain text, sequence, recipient incoming ordinal, server createdAt; introduction also preserves request submittedAt/origin request |
| `profiles/{uid}/chat_inbox/{conversationId}` | Server-written, self-readable list projection | peer UID, bounded last-message summary, lastMessageAt, incoming count, own read ordinal, unread count, archivedAt if implemented |
| `profiles/{uid}/notifications/{eventId}` | Server-created, self-readable notification projection | event kind, request/conversation target, safe label metadata, createdAt/readAt, aggregate unread-message reference |
| `profiles/{uid}/chat_blocks/{peerUid}` | Server-written, self-readable projection of caller's own block | peer UID and creation time; do not reveal peer's private block settings |
| `profiles/{uid}/chat_limits/state` | Server-only bounded abuse counters | timestamps for last five new requests, bounded message-rate state if adopted |
| `profiles/{uid}/chat_operations/{operationHash}` | Server-only operation receipt for retry deduplication | operation, normalized payload hash, result IDs/outcome, createdAt |

Reuse existing protected `reports` for moderation only after adding a strict server-scoped chat-report contract; no second moderation system. Existing reporting fields can be extended additively. The canonical pair document is needed for race-safe uniqueness/blocking; own inbox/notification documents avoid unsafe global queries. Do not add presence, typing, reactions, attachments or separate realtime infrastructure.

### Identity, text and timestamps

- Server sorts the two validated UIDs and hashes an unambiguous encoding such as `JSON.stringify(sortedUids)` with SHA-256. Conversation ID can be `dm_<pairHash>`. Determinism provides coordination, not secrecy; authorization must hold even when an ID is known.
- Each pair has monotonically increasing request generations. A terminal old request cannot authorize a later generation. Historical requests are not overwritten.
- Proposed intro bound: 1,000 Unicode code points and 4 KiB UTF-8; ordinary text: 4,000 code points and 16 KiB. Normalize CRLF and NFC, trim edges, reject whitespace-only text, preserve emoji/ZWJ sequences and internal meaningful whitespace. Share server/client counting semantics; do not rely on JavaScript UTF-16 length alone. Exact limits require approval.
- Store server timestamps for committed events. The first message retains original request `submittedAt` separately from its acceptance `createdAt`; a server sequence ensures it is first regardless of timestamps.
- Render text through React text nodes, never HTML/Markdown execution. Sender display names come from profile data and are not authorization fields. Do not log text, tokens, passwords or message/reset codes.
- New DM messages are immutable in MVP. No client editing, deleting, logistics, system-message type selection or arbitrary metadata.

## 3. State transitions and concurrency

| Current state | Actor / operation | Result |
| --- | --- | --- |
| No accepted conversation/pending request | Either eligible unblocked user creates request | One pending generation; no ordinary conversation exists |
| Pending | Same sender retries | Same request/result; no new quota event, notification or intro mutation |
| Pending A → B | B tries to create B → A | Resolve existing incoming request; require explicit accept/reject. Never auto-accept or replace the introduction |
| Pending | Intended recipient accepts | Accepted request plus one conversation and exactly one introduction message, atomically |
| Pending | Intended recipient rejects | Terminal rejected; proposed pair cooldown begins |
| Pending | Original sender cancels | Terminal cancelled; no rate-limit refund |
| Accepted | Either participant opens/retries request | Resolve existing conversation, no new introduction/request/session |
| Any pair | Either participant blocks | Cancel pending request with generic unavailable outcome; deny new requests/accept/send both ways; retain authorized historical reads |
| Blocked | Block owner unblocks | Remove only their block; other participant's block still applies. Proposed existing accepted conversation resumes only when neither blocks |
| Rejected/cancelled | New request after eligibility/cooldown | Next generation, bounded by rate limits; old links remain terminal |

All pair-affecting operations read/write the same canonical pair control document in transactions. Simultaneous A → B and B → A creations conflict/retry into one pending request. Accept/reject/cancel races have one committed winner; losers return the current outcome/conflict without a second conversation. Acceptance checks both the pending request and current generation. Block/send races serialize through that pair document: a message committed before the block may exist; no send authorized after the block commits.

Use stable caller action IDs and operation receipts. Reuse with a different normalized payload is an error. Retried acceptance returns the existing conversation and never resets notification read state or increments counters again. Retention of operation receipts requires an approved policy; do not enable automatic TTL deletion now. Pair uniqueness must hold even if old receipts are eventually pruned.

## 4. Proposed callable contracts

All endpoints verify auth, schema, bounded IDs, server feature gates and ownership. Use existing callable transport/region conventions. Results must not disclose whether another user blocked the caller. An unavailable/blocked target produces a generic Uzbek user-facing outcome. Never use a failed callable as permission to write directly to Firestore.

| Proposed endpoint | Client input | Server checks and result |
| --- | --- | --- |
| `createChatRequest` | recipientUid, introduction, clientRequestId, optional skill context | Derive sender; reject self; verify actual eligible profiles, no demo target; normalize; resolve pair/receipt/block/cooldown/rolling limit. Return pending request, existing incoming request, or existing accepted conversation with authorized status. |
| `acceptChatRequest` | requestId, clientRequestId | Recipient only; current pending generation; block checks; transaction creates/resolves conversation + first intro + projections and accepted outcome. Return conversationId. |
| `rejectChatRequest` | requestId, clientRequestId | Recipient only, pending current generation; terminal outcome/cooldown; deterministic notification. |
| `cancelChatRequest` | requestId, clientRequestId | Original sender only, pending current generation; terminal outcome; no counter refund. |
| `sendPrivateMessage` | conversationId, text, clientRequestId | Accepted immutable membership; pair blocks; size/rate checks. Assign sequence and recipient ordinal; persist message/inboxes/notification atomically. Return authoritative message ID/sequence/time. |
| `markConversationRead` | conversationId, throughIncomingMessageId | Caller membership; referenced message belongs to this conversation and was sent by the peer. Advance only caller's cursor monotonically. Return authoritative own unread count. |
| `blockChatUser` / `unblockChatUser` | peerUid, clientRequestId | Derive owner; update canonical pair plus own projection; block cancels pending. Unblock cannot clear another user's block. |
| `reportChat` | conversationId or requestId, reason enum, bounded details, selected message IDs, clientRequestId | Verify caller is a participant of referenced object; verify evidence belongs to it; store minimal evidence and reporter identity server-side. Never return report details to reported user. |
| `markChatNotificationRead` | notificationId | Update caller's notification only; idempotent. Notification read does not mark conversation messages read. |

Message IDs should be deterministic within a conversation from actor UID plus client action ID. On retry, compare immutable sender/payload hash before returning the committed message. Returning an already committed own-message acknowledgment after a later block must not create/update anything or expose new content. Timeouts leave a retryable uncertain send, not a second fresh ID. Keep draft until acknowledgment; clear pending client state on account change.

### Atomic acceptance write set

Read request, pair, operation receipt, existing conversation/intro and required inbox/notification state before writing. Verify immutable UIDs, generation, pending status, recipient and blocks. Then commit accepted request, canonical conversation reference, conversation, deterministic `intro_<requestId>` message at sequence 1, both inbox projections, participant counters, deterministic notifications and receipt in **one transaction**. No post-commit first-message write or notification trigger is needed for MVP. If a conversation already exists, resolve its original consent instead of appending a second introduction.

## 5. Security Rules and query strategy

- Explicit default deny remains. Clients cannot create/update/delete pair controls, requests, conversations, messages, counters or projections. All mutations use validated callables. Read-state/notification mutations are also callables for a single invariant-preserving path.
- Requests are readable only by sender/recipient, with separate bounded incoming/outgoing queries constrained to authenticated UID. Intro fields never enter ordinary conversation queries while pending.
- Conversations/messages require accepted server-authored consent and immutable two-person membership; guessed IDs, profiles, admin flags and local status changes grant nothing. Do not add a generic admin private-message read exception.
- Own inbox/notifications/block projections are readable only at the authenticated user's subtree, not through collection-group scans. Other participant's inbox is private; shared read receipts contain only the bounded cursors necessary for the two participants.
- Require bounded list queries where supported, e.g. messages newest 50 ordered by sequence, older-page cursor and maximum permitted page size. Fetch list summaries from own inbox, then point-read/open an authorized conversation. Avoid unbounded global conversation subscriptions.
- Rules are not filters: a query must satisfy the permission constraints for its possible result set. Test empty and populated queries, missing parents, guessed paths and collection-group denials. See [Firestore secure query guidance](https://firebase.google.com/docs/firestore/security/rules-query).
- Keep existing profile/economy/calendar restrictions. Rules for new subcollections must be explicit; do not broaden parent profile access or client subscription writes.
- App Check can supplement abuse protection after emulator/deployment planning, but never substitutes for identity, membership, acceptance, blocking or rate limits.

Proposed indexes: incoming requests by recipient/status/update time; outgoing by sender/status/update time; own inbox by last activity (composite only if filtered by archive); notifications by read state/creation time if that filter is used. Message sequence pagination normally needs a single-field index. Exempt large unqueried message/intro bodies from indexing where appropriate. Validate actual query/index requirements before creating deployment config; no index was added in Phase 1.

## 6. Rate limits, blocking and moderation

Proposed initial request policy: **five genuinely new requests per sender in a rolling 24 hours**, one pending pair request, and **24-hour pair cooldown after rejection**. These are proposed product values requiring approval, not changes to existing PeerPoint policy. Keep at most five recent request timestamps per user; prune expired entries and add the new one atomically with pair/request creation. Retry, incoming-request resolution and existing-conversation reuse do not consume slots. Cancellation/rejection do not refund them. Bound report and message submission as well; select explicit message/report windows during Phase 2 review instead of relying solely on disabled buttons.

Use server time, not client timestamps/localStorage. No global scans or client-writable counters. Distinct-pair requests from the same sender must contend on the same limiter doc, so parallel clients cannot exceed the limit.

Proposed block behavior: both participants can still read their already authorized accepted history; neither can send or create new requests while either blocks. Hide composer with a clear Uzbek explanation; do not expose who blocked whom. Preserve messages and report evidence. Unblock removes only the caller's block and does not resurrect a cancelled pending request. Whether an accepted conversation resumes without renewed consent is an approval decision.

Reports should offer Uzbek reason labels and optional bounded details. Store only explicitly selected, server-validated message evidence and relevant object IDs in the existing protected reports collection. Keep report content hidden from the reported user. No blanket moderation read of every private conversation; escalation, retention and any exceptional access need an approved separate policy. Existing broad direct-report fallbacks must not accept new conversation evidence as trusted input.

## 7. Sent/read state, unread counts and history

- “Sent” means server persistence acknowledged, not recipient delivery or human attention. A failed/pending local send has explicit retry UI and a stable action ID.
- Server assigns a monotonically increasing conversation sequence and a separate incoming ordinal for the receiver of each message. Conversation stores two incoming totals and two read cursors. Own unread = own incoming total minus own read incoming ordinal. Do **not** use `lastSeq - readSeq`, which incorrectly counts the user's own messages.
- Mark read only when the document is visible, the conversation is active and the relevant incoming message is rendered in the visible reading range. Fetching a background page is not a read. The client sends the last visible incoming message ID; server verifies its sender/conversation/ordinal, advances only the caller cursor with max semantics, and recomputes unread from current totals in a transaction.
- Shared bounded read ordinals allow the sender to display a read indicator for their own messages. A caller cannot move the peer's cursor or claim an arbitrary future sequence. This records application visibility acknowledgment, not proof of human attention.
- Send/read transactions contend on the conversation/cursor projections so a new message concurrent with reading remains correctly unread. No per-message read writes/listeners.
- Listen only to the newest bounded page for the selected conversation plus bounded own inbox/notification/request views. Load older pages with cursors; deduplicate by message ID and preserve viewport anchor when prepending. New own sends or already-near-bottom views may follow the end; otherwise show an Uzbek new-message button without forced scrolling.
- Clean up on unmount, route and UID changes. Do not duplicate the same listener in sidebar and room. No account-unscoped local message persistence in MVP; offline send should preserve a retryable draft without inventing delivery.

## 8. Notifications and write costs

The repository has toast feedback, but no suitable persistent notification architecture was found. Add the minimal per-user notification projection above, shared by the Chats requests and notification UI.

Use deterministic IDs for new request, accepted and rejected events. Keep rejection wording privacy-conscious. Use one aggregate unread-message notification per conversation/recipient, updated rather than appending one document per keystroke/message. Clicking/reading a notification and reading a conversation are separate actions; do not reset previously read request notifications during retries.

All MVP projections commit in the request/accept/send transaction. Avoid asynchronous trigger duplication, push/email delivery and external side effects. If push is added later, use an idempotent outbox; it is outside current MVP scope.

Costs are bounded, not zero: normal sends write a message, conversation counters/summary, two inbox projections and one aggregate notification, plus any approved limiter/receipt record. Acceptance creates a bounded set of approximately 8–10 documents depending on projection reuse. Transactions may retry under contention; monitor write volume/latency. A single conversation counter document is acceptable for two-person MVP traffic with abuse bounds; do not shard prematurely. Never write to PeerPoints/session/subscription counters.

## 9. UI and feature flags

Preserve approved black/white/lime tokens, Uzbek interface, readable application surfaces and existing motion/accessibility fallbacks. No library or dependency installation is planned for Phase 1. Reuse current primitives in Phase 4; inspect rendered flows before designing components.

Proposed UI boundaries:

- Discovery/profile/matching CTA state from server: `Chat boshlash`, `So‘rov yuborildi`, `So‘rovni ko‘rish`, `Chatga o‘tish`, `Foydalanuvchi bloklangan`. Do not repurpose session quota state as DM eligibility.
- Accessible request composer: peer identity, real skill context, labeled textarea/counter, inline Uzbek validation, pending/error/retry state and focus restoration. No conversation navigation before acceptance.
- Proposed `/chats` plus a dedicated conversation route chosen with existing router conventions: desktop split pane, mobile separate full-screen list/room and back navigation. Requests tab contains incoming/outgoing pending, accept/reject/cancel and terminal outcomes.
- Conversation header and block/report actions; safe text wrapping/emoji, local timestamps, sent/read indicators, incremental history, stable scroll position, keyboard-friendly composer and failure retry.
- Shared notification surface and unread badges using the same server projection. No fake activity or online/last-seen claims.
- Historical session/archive adapter explicitly identifies original session/slot context. Never pass DM IDs to `SessionChatModal`/`session-room.ts` by accident.

Central proposed client flags: `consentChat`, `legacyVideoUi`, `legacySessionCreationUi`. New chat defaults off until approved backend/rules/indexes/tests are ready. Server-controlled write gates must independently enforce rollout and legacy policy; client flags are presentation only. New DM has no video, voice, attachment, typing or presence controls. Keep all old source/functions and historical records.

## 10. Compatibility and rollout sequence

1. Approve this architecture and unresolved product decisions. Preserve the current dirty working tree and earlier QA/security fixes; do not auto-commit.
2. Prepare an approved read-only historical inventory/export procedure: statuses, participants, active sessions, duplicates, message envelopes, orphaned messages, pair mappings, saved links and deployed versions. Do not run existing write/reset fixtures against live data.
3. Implement additive backend/rules/indexes with new write gates off. Test explicit named database selection and Workers/browser import boundaries. No migration or collection deletion.
4. Define trusted legacy consent grants and parent-to-canonical-pair mapping for retained chat. Rules cannot derive a SHA-256 key themselves; use server-authored immutable mappings. Missing/ambiguous mapping must fail closed for new writes and receive a reviewed recovery/history path, not implicit consent.
5. Close pending-session/slot message bypasses; define accepted active-session compatibility and terminal-history read-only access. Completed/disputed/cancelled records require consent provenance review, not a blanket new grant. Enforce canonical blocks on retained legacy direct Firestore writes and all server/broadcast paths. Unverified public Supabase access is a release blocker, not something a hidden button fixes.
6. Preserve `/sessions` and `/calendar` history/approved active-session access and existing backend settlement. If old clients must stop creating new exchange sessions, use an approved server gate returning an upgrade-required outcome; do not remove the callable or change historical charges. Plan any temporary write freeze because frontend/rules/Functions releases are not atomic.
7. Enable a controlled cohort only after security tests, compatibility review, operational configuration and existing release-preflight gates pass. No automatic conversion/merge of historical sessions into permanent DM. Existing users still use explicit recipient consent for new DM.
8. Review rollout telemetry without private content. Expand only after safe request/conversation/notification behavior and old-client handling are verified. Deployment still requires separate authorization.

## 11. Test plan and acceptance gates

These are **future tests, not passes**. Use a disposable loopback emulator project and unique per-run fixtures; no `clearFirestore`, collection wipes or production writes. Existing reset-based runners must not be invoked unchanged under this brief. Do not send real recovery emails, book real sessions or execute payments.

| Layer | Required checks |
| --- | --- |
| Pure/unit | Canonical pair symmetry/encoding; text normalization/emoji/byte limits; state machine; generation handling; limiter boundary; incoming ordinal/unread calculations; stable request/message IDs and payload mismatch rejection |
| Callable emulator | Unauthorized/self/fake-profile requests; five-per-rolling-window concurrency; A → B/B → A race; retries after uncertain success; accept/reject/cancel race; stale request generations; exact-once intro and original sender/submission time; accepted conversation reuse |
| Rules emulator | Unauthenticated/third-party/admin/nonparticipant denied DM reads/writes; pending intro isolated; all direct mutation attempts denied; query constraints and empty/populated queries; self-only projections; no role/participant/status/timestamp/read-state forgery; no profile-entitlement escalation |
| Block/moderation | Both block directions; block versus send/accept race; unblock cannot clear peer block; retries do not send again; legacy session/calendar/broadcast bypass attempts; report evidence membership and privacy; notification spam/report limits |
| Messaging | A/B text and emoji; same-action concurrent retries; stable message acknowledgment after failure; pagination deduplication; no forced scroll while reading; hidden-tab/background-fetch does not read; two-device read/send races; own messages not counted unread; peer cursor cannot be advanced by sender |
| Notifications | Incoming request + Requests tab; acceptance/rejection events; no duplicates on retries; message aggregate unread; own-only reads/acknowledgment; no reset of already-read notifications |
| Economy/history | Chat leaves balances, both weekly counters, plans, ledgers and session counts unchanged; historical duplicate histories remain separate; calendar privacy, attendance/settlement idempotency and active-session compatibility remain valid |
| Browser | Two authorized emulator users, third-party probes, list/request/room navigation, direct refresh/history, logout/account switch cleanup, offline retry, 360/390/768/1440 widths, long Uzbek/emoji text, keyboard/dialog focus/Escape, labels/errors, reduced motion and existing background controls |
| Build/runtime | Root and Functions typecheck/lint/unit checks; focused auth/recovery/onboarding/profile/QA regressions; production environment guard/build; Functions compile/deploy preparation; Workers SSR and existing release preflight with blockers retained |

Security gates for Phase 2: no private access before acceptance; recipient-only acceptance/rejection; sender-only cancellation; unordered-pair uniqueness; atomic exact-once intro; block/rate enforcement; direct-write denial; free chat; no legacy bypass. Do not proceed to user-facing rollout if these fail. Test absence of leaks through error payloads, stale listeners, local storage, Supabase channels and admin routes as well as ordinary UI paths.

Use the repository's actual scripts (`test`, `test:unit`, `test:rules`, `test:emulator`, `test:e2e`, `test:workers`, `typecheck`, `lint`, `build`, `preflight`, `verify:deploy`) only after reviewing side effects. The existing `test:rules`/emulator suites reset Firestore and need a safe isolated approach before execution under this constraint. A new emulator pass does not prove deployed rules or production readiness.

## 12. Rollback and approval decisions

Phase 1 rollback: remove only these two new documents if desired; no runtime/data rollback exists or is needed. Do not revert unrelated project work.

Later rollback: disable new request/send gates and hide new entry points while retaining accepted history/read access and secure rules. Preserve new collections, receipts and reports; do not erase messages or restore permissive legacy rules. Compatibility flags may expose approved read-only archives, never silently restore chargeable exchange creation as a replacement for free chat. Retain immutable mappings/indexes until an independently approved retirement plan. Old-client write behavior and support messaging must be tested before rollout.

Approval requested for:

- Option C and additive Firebase-only DM storage/callables.
- Proposed text/byte limits, five-request rolling limit and 24-hour rejection cooldown; message/report limiter values still need selection before rollout.
- Blocked history staying readable, unblock behavior and moderation evidence/retention policy.
- Trusted legacy consent/pair mapping, handling ambiguous history, active-session compatibility and old-client creation gates.
- Dedicated Chats/notification UI and staged server/client flags.

**Tests executed for this plan: none.** Read-only source/config/test inspection and primary-documentation research are recorded in the audit. No production inventory, browser interaction test, emulator mutation, build or migration was performed. Stop here and wait for explicit Phase 2 approval as required by the brief.
