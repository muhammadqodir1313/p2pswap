# Phase 1B — target one-way learning architecture

Date: 2026-11-06. **Design proposal only. No implementation, rules, migration or deployment is authorized by this document.**

Inputs: unchanged [Phase 1 audit](CHAT_MVP_ARCHITECTURE_AUDIT.md)/[plan](CHAT_MVP_IMPLEMENTATION_PLAN.md), [learning audit](PHASE_1B_ONE_WAY_LEARNING_AUDIT.md), [economy audit](PHASE_1B_PEERPOINTS_ECONOMY_AUDIT.md). Source anchors include `functions/src/index.ts:createSwapRequest`, `executeSessionSettlementTransaction`, `confirmSessionAttendance`, `resolveAdminSession`, `weeklyReset`, `autoResolveStaleSessions`; `functions/src/calendar.ts:confirmCalendarAttendance`; `firestore.rules`; `src/lib/peerswap.ts`; `src/lib/weekly-points.ts`.

## 1. Decisions and boundaries

Keep chat Option C (isolated Firebase DM plus legacy compatibility) and choose learning **Option B** (independent session documents referencing the accepted conversation). Free chat acceptance only authorizes messaging. Lesson agreement separately binds exactly one teacher, learner, topic and 1-point cost. A conversation outlives any lesson and can host repeated sequential lessons without a new chat request.

No new auth provider, backend, payment gateway or realtime engine. Keep existing configured Firebase database and callable transport. Cloudflare Workers renders the existing frontend; Firebase Admin/crypto stay in Functions, never browser/worker bundles. Preserve all historical source/records, including video/session Functions. No chat-triggered `createSwapRequest`, quota debit, calendar booking or settlement.

## 2. Proposed collections and ownership

The Phase 1 `chat_pairs`, `chat_requests`, `private_conversations`, message and per-user inbox/notification/control projections remain proposals; this audit does not claim they exist.

| Proposed path | Server authority / fields | Client read boundary |
| --- | --- | --- |
| `learning_sessions/{sessionId}` | Immutable conversationId/pairKey, teacherId, learnerId, participantIds, topic snapshot, agreement version/hash, proposedBy, cost=1, schemaVersion=2; status, confirmations/timestamps, hold/event IDs | Exactly its two participants, with bounded participant queries; no automatic broad admin private-chat permission |
| `learning_controls/{conversationId}` | Trusted pair and one open proposal/reserved/active/review session ID, generation; server-only coordinator for sequential sessions | Server-only; expose approved current-session summary via conversation/session projection |
| `peerpoint_wallets/{uid}` | `available`, `reserved`, version, economyVersion, opening migration reference, server timestamps; optional lifetime earned/spent statistics | Owner only. Legacy signed-in profile reads must not expose new wallet records |
| `peerpoint_holds/{sessionId}` | Immutable learner/teacher/session/agreement, amount=1; state `held`, `settled` or `released`, event references | Participants may read a minimal authorized hold; wallet balances of the peer remain private |
| `peerpoint_ledger/{eventId}` | Append-only event, type, session/hold, actors, immutable balanced legs, idempotency key, server time and provenance | Parties to the event can read its receipt; restricted operational audit access needs explicit roles/IAM. No ordinary client writes, including privileged client shortcuts |
| `learning_operations/{actorAndActionHash}` | Actor, operation, payload hash, result/session, createdAt; retry receipt | Server-only; no global enumeration |
| Existing protected `reports` | Add learning-session reference/reason/evidence via strict callable, not arbitrary client fallback | Existing moderation scope; do not expose report details to reported peer or grant unrelated chat history |

Use a server-only system account for explicitly approved issuance/opening entries, with a separate type from user wallets; only that accounting account may have a balancing negative issuance position. This is bookkeeping, not a user overdraft. No cash value, redemption, commission or E2EE claim is introduced.

Wallet partitions are authoritative; holds attribute reserved value; ledger explains every mutation. Earned/spent totals are reporting statistics, not additional spendable balances. Purchased/promotional buckets are not implemented by this proposal: add source lots only when an actual approved issuance/expiry policy requires them. Keep subscription entitlements and weekly quotas separate.

## 3. Session state machine

Proposed default: one open proposal or unresolved funded lesson per conversation. A new sequential lesson is allowed after settlement or refund, with a new session ID and fresh agreement. Multiple simultaneous lessons with different peers are permitted only if separate points can be reserved.

| State | Allowed server-authorized transition | Financial effect |
| --- | --- | --- |
| `proposed` | Proposer has signed exact role/topic/cost version; other participant accepts, declines; proposer cancels; approved deadline expires | No funds held; accepted chat alone costs nothing |
| `reserved` | Other participant accepts identical agreement, accepted chat and block checks pass, learner has >=1 available | Atomically available -1/reserved +1; create hold and reserve ledger event |
| `reserved` | Both participants explicitly acknowledge starting this lesson | Become `active`; hold unchanged. Server records each own start acknowledgment; first acknowledgment alone does not start |
| `proposed`/`reserved` | Either cancels before both start acknowledgments; or approved pre-start expiry | Terminal `cancelled`/`expired`; full 1-point release if held; no teacher credit |
| `active` | Teacher or learner confirms completion of this exact lesson | Record only caller's confirmation; still held until both |
| `active` | Both completion confirmations exist | Atomically `completed`; consume learner reserved 1 and credit teacher available 1; deterministic settlement event |
| `active` | Participant opens dispute, block interrupts learning, or approved inactivity/review threshold is met | `disputed`/`needs_review`; retain hold, no automatic teacher credit |
| `disputed`/`needs_review` | Reviewed resolution | Proposed default is release/refund, or explicitly resume active agreement for participants to finish/confirm; no override credit before both confirmations |
| Any terminal state | Retry original operation | Return authorized original outcome; no new debit/release/credit or counter reset |

Declined and unfunded cancelled proposals have no refund entry because nothing was deducted. Expiry/start acknowledgment/review durations are not approved product policy yet. Topic/role changes after proposal require a new agreement version and renewed signatures; simplest MVP cancels the proposal and creates another. Funded roles/cost/topic never mutate in place.

“Both confirm completion” is enforced by separate authenticated calls from both UIDs. It is not proof of educational quality. Do not substitute message count, read receipts, local attendance, elapsed time, video activity or a client-supplied `bothConfirmed` field for consent.

## 4. Server-authoritative operation contracts

All contracts below are proposals. Actor comes from Firebase auth. Validate safe IDs, request payloads, immutable agreement version, current state, accepted conversation membership, server rollout gates and relevant block state. Authorization applies before idempotent return too. Persist operation outcomes atomically; same action key with different payload must fail.

| Operation | Input | Required effect/check |
| --- | --- | --- |
| `proposeLearningSession` | conversationId, proposed role direction, one topic, clientRequestId | Exactly the two chat participants, non-self roles, cost fixed by server; proposer signs snapshot; control doc prevents second open session; no balance mutation |
| `acceptLearningSession` | sessionId, agreementVersion, clientRequestId | Other participant only; agreement unchanged; learner wallet funded and valid; reserve 1 atomically. If insufficient, transaction fails without acceptance/hold; original proposal remains retryable |
| `declineLearningSession` / `cancelLearningSession` | sessionId/version/action key | Correct participant/state; if pre-start and held, release exactly once. Cancellation after active is not unilateral refund authority |
| `acknowledgeLearningStart` | sessionId/version/action key | Only caller's start acknowledgment; both needed for active; recheck hold and blocks; no financial transfer |
| `confirmLearningCompletion` | sessionId/version/action key | Active current agreement, caller's own confirmation only; second confirmation atomically settles funded hold; no fresh debit at completion |
| `openLearningDispute` | sessionId, bounded reason/details/action key | Participant only; authorized state; no fake completion/release; preserve hold and create scoped report |
| `resolveLearningReview` | sessionId, proposed resolution, reason/action key | Restricted audited operator; allowed resolution policy only. Never credit teacher without both authentic confirmations. Resume/refund paths need explicit approved policy |
| Bounded expiry/review worker | server-selected eligible IDs | Re-read session/control/hold transactionally; version/state guard; no automatic settlement of one-sided confirmation |

Reuse Phase 1 chat block/report/notification primitives conceptually. On block, server learning operations also consult canonical pair control. New messages stop; before-start sessions should release funds and cancel by proposed default. Active sessions enter review, not payment. Because blocking must not strand money, own completion acknowledgment, dispute, refund and scoped review remain available through an independent secure session path even when chat is blocked. Completion on blocked active records requires the approved reviewed state/resume policy, not a hidden composer action.

## 5. Atomic wallet/ledger design

Let each user's available and reserved values be safe, finite nonnegative integers with approved bounded maximums. `owned = available + reserved`. Reserved value cannot be spent elsewhere. No distributed counter or stale client snapshot decides spendability.

| Event | Balanced ledger legs | Postcondition |
| --- | --- | --- |
| Reserve 1 | Learner available -1; learner reserved +1 | Total owned unchanged; hold exists once; teacher unchanged |
| Settle 1 | Learner reserved -1; teacher available +1 | System-wide user owned total unchanged; exactly one teacher credited; no commission |
| Release 1 | Learner reserved -1; learner available +1 | Full pre-start refund; teacher unchanged |
| Approved grant/opening | System issuance -N; user available +N | Explicit provenance, cap and deterministic issuance key; not a reserve/settle side effect |

Each event uses a deterministic ID such as `learning_<sessionId>_reserve`, `_settle` or `_release`. The hold can reach only one terminal outcome: settled or released. Distinct event IDs alone do not prevent both outcomes; every terminal transaction must read and change the **same hold/session** and reject an opposite terminal outcome.

Reservation reads operation receipt, session, learning control, accepted conversation/pair, learner wallet, hold and reserve ledger before writes. It atomically changes session/control, learner partition, hold, ledger and result receipt. Settlement reads session, hold, both wallets, event/receipt and required agreement/confirmation state; atomically records second confirmation, completes lesson, moves value, finalizes hold, frees learning control and writes ledger/notification projections. All reads precede writes; no external calls inside retries. No partial second confirmation or partial credit may survive an aborted transaction.

Pre-start cancellation reads the same session/control/hold/wallet/event documents and changes them in one transaction. Cancellation versus second start acknowledgment serializes: cancellation first releases; activation first rejects unilateral pre-start cancellation. Completion versus dispute/refund also has a single authoritative winner. Repeat confirmations and network timeouts return prior authorized results without new events.

Ledger records are append-only in the new model, protected by explicit deny for direct client creation/update/deletion, and operational IAM/restricted server handlers. Operator corrections use linked compensating events and cannot casually alter a past message/session/ledger. Reconcile wallet partitions against holds and opening-plus-ledger sums using approved read-only tooling later; do not automatically repair production values during audit.

Firestore transactions provide atomic commit and retry behavior; design must account for contention rather than assuming exactly-once invocation. See [transactions](https://firebase.google.com/docs/firestore/manage-data/transactions). This design supplies exactly-once **economic outcome** through state/event guards, not exactly-once network delivery.

## 6. Security boundaries and tests

- Client rules allow participant-scoped session reads only; deny all economic/state writes. No direct client acceptance/cancellation like legacy `swap_sessions`. Parent participant IDs and agreement are server-immutable.
- Wallet is owner-readable; do not put private partitions in currently signed-in-readable profiles. Ledger receipts must not expose unrelated balances or global queries.
- Ordinary DM remains available without funds and never starts/settles a lesson. Learning API cannot create a pending-bypass conversation. Accepted chat does not reserve/charge automatically.
- New callables and legacy callables use different collection/schema boundaries. Reject cross-kind IDs; do not route by a string prefix that could confuse slot/session/DM types.
- Legacy admin privileges do not imply new-session override transfer rights. Server authorization is mandatory because Admin SDK bypasses rules.
- Bound participant queries/pagination and index `participantIds` plus activity/state where actually needed; hold reads are by known session ID. Keep message text and wallet records out of public discovery indexes.

Required tests: simultaneous reservations for a one-point learner across peers; second acceptance rejects without a hold; held funds unavailable to legacy writers; repeat confirmations/settle after timeout; cancellation/start, completion/dispute and cancel/settle races; repeated release; malformed/fractional/NaN/unsafe balances; forged roles/topic/version/cost; missing profiles/conversation/hold; guessed IDs and outsiders; blocked active-session recovery; reset/downgrade while held; opening migration retry; wallet/hold/ledger reconciliation and conservation. No commission and exact teacher credit must be asserted, not just endpoint success. Also preserve original chat consent/block/privacy, calendar privacy, auth/onboarding/recovery and prior security regressions.

## 7. Business policy register

| Case | Approved requirement | Proposed default / decision needing approval |
| --- | --- | --- |
| Pre-start cancellation | Full refund of 1 held point | Either participant may cancel until both start acknowledgments; exact start handshake needs approval |
| Cancellation after start | Not specified | No unilateral transfer/refund; mutual cancellation may authorize full release, otherwise review. No penalty/partial payment introduced |
| Teacher no-show | Not specified | If not started, cancel/refund; if active/disputed, review with hold retained and no automatic teacher credit |
| Learner no-show | Not specified | Same no-fee default; no teacher compensation before dual completion. Any penalty would require policy revision |
| One confirmation only | Both required for teacher credit | Keep hold, remind privately, then review after proposed 48h. No automatic payout; deadline requires approval |
| Abandoned/unstarted | Not specified | Proposed pre-start expiry with full release; duration/notifications need approval |
| Abandoned active/disputed | Not specified | Review deadline/SLA and fair release policy required before funded release; no indefinite unexplained hold or automatic payout |
| Fraudulent mutual confirmation | Cannot prove learning from two clicks | Bounded grants/requests, abuse monitoring, scoped reports and operator review. Sanctions/clawbacks require explicit policy, never silent negative balances |
| Block with lesson | Blocking must stop messaging | Pre-start release; active review/recovery path independent of chat; block not proof of fault |
| Insufficient after proposal | Learner must fund 1 point | Acceptance/reservation fails atomically; proposal can retry after earning legitimate credits. Do not reserve at free chat request |
| Multiple sessions | Sequential lessons may share same chat | One unresolved/open lesson per pair; distinct session IDs each time. Parallel pair lessons would need an approved policy extension |
| Earned points/expiry | Community-wide transferable learning | Recommend no expiry for earned units; weekly quotas stay separate, no conversion of Pro infinity or remaining quota |
| Downgrade/cancellation | Preserve existing entitlements/business records | Must not confiscate wallet/hold/earned value. Subscription benefits and funding grants require separate approval |
| Initial/purchased/promotional issuance | Not defined by this updated brief | Preserve historical value after review; do not assume new grants, exchange rates or purchases. Observed signup 10 is not approval to mint another 10 |

Until hold resolution, issuance provenance and legacy cutover decisions are approved, funded lessons remain gated off. This report does not implement proposed defaults.

## 8. Historical migration and rollback

No automatic conversion of `swap_sessions`, calendar slots, attendance flags, old ledgers or chat histories. New wallets require an approved inventory, verified opening snapshot and one-time deterministic opening entries. Keep unknown old value as `legacy_opening`, not fictional purchased/earned provenance. Quarantine malformed balances for review; do not silently clamp or mint compensating value.

**Do not run dual spend authorities.** Legacy swap settlement, calendar settlement and admin settlement all debit `profiles.peercoins`. Choose and approve either (1) drain/freeze new legacy obligations, resolve outstanding ones and then snapshot/cut over, or (2) adapt every retained economic writer to one authoritative wallet service before enabling new reservations. A read-only profile balance mirror is optional, never a second wallet. Historical legacy operations remain available only according to the approved active-obligation strategy. Existing weekly reset must never reset wallets/holds.

Migration should use explicit economy versions, dry-run reconciliation, deterministic per-user opening guards and named-database checks. Opening records must survive profile deletion/recreation; preventing duplicate issuance needs an approved account-lifecycle policy. Rollout is additive/cohort-gated and does not waive existing calendar/attendance provenance, compiled Functions, deployment-preflight or non-atomic deployment gates.

Rollback stops new proposals/reservations while preserving private chat/history and safe operations for **existing holds**. Keep server settlement/release/review available under the approved policy; do not turn off every economic function and strand funds. Preserve ledgers, holds, wallet authority and secure rules; never copy reserved value back to `peercoins` or revert to independent legacy debits without reconciled approval. Resolve outstanding holds before any later wallet retirement. No runtime rollback is needed for these documentation-only changes.

## 9. Verification status

Architecture and repository source were inspected read-only. No browser/emulator financial flow, concurrency probe, test suite, lint/typecheck/build, inventory, migration or deployment was executed. The design is unimplemented and not production-verified. See roadmap for gated tests and explicit next-phase approval.
