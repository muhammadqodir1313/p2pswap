# Phase 1B — PeerPoints economy audit

Date: 2026-11-06. Audit only. No balances queried or modified, no transactions executed and no code/rules changed.

Baseline: [Phase 1 audit](CHAT_MVP_ARCHITECTURE_AUDIT.md) and [plan](CHAT_MVP_IMPLEMENTATION_PLAN.md), unchanged. Related: [learning audit](PHASE_1B_ONE_WAY_LEARNING_AUDIT.md), [target](PHASE_1B_TARGET_ARCHITECTURE.md), [roadmap](PHASE_1B_UPDATED_ROADMAP.md).

## Current representation, not inferred policy

| Economic concept | Actual implementation | Distinct accounting? |
| --- | --- | --- |
| Weekly subscription allowance | `PLAN_LIMITS` in `functions/src/index.ts`: free 3, premium 15, pro unlimited; usage on profile `weekly_lessons_used`, falling back to `weekly_points_used`; `src/lib/weekly-points.ts` computes remaining | Separate request quota, **not** transferable points or a weekly wallet deposit |
| Spendable balance | `profiles/{uid}.peercoins`; `profile-provisioning.ts:provisionProfile` initializes 10; profile rules require 10 for ordinary creation | One scalar combines all existing value; source/origin not partitioned |
| Earned points | Settlement adds 1 to teacher `peercoins` | Transferable in current scalar model but no distinct earned bucket/lifetime earned counter |
| Purchased/promotional points | No implemented verified credit-issuance/purchase-to-wallet path found in inspected Firebase Functions | No reliable separate bucket/provenance. Current 10-point signup grant is observable behavior, not proof of a purchase or newly approved issuance policy |
| Reserved points | No hold, escrow or reserved partition found | Absent |
| Spent points | Learner `peercoins` decremented and `point_transactions` entry appended at completion | Transfer history, not a complete issuance/reserve/refund ledger or spent balance partition |

`weekly_points_used` and `weekly_lessons_used` are mirrored usage counters, not two balances. Counter precedence in `weeklyPointsFromProfile` deliberately prefers the current lesson counter even when zero. No client-side Monday reset occurs; server reset is authoritative. `src/routes/subscription.tsx` nevertheless labels quotas as weekly/unlimited PeerPoints. Pro unlimited requests does **not** provide infinite transfer value: legacy settlement still needs learner `peercoins > 0`.

Profile display fallbacks in `peerswap.ts` and `DashboardAgenda.tsx` may show 10 when balance data is absent; demo profiles contain fabricated balances. Neither is a financial source of truth or safe opening balance for migration.

## Audited operations

| Function / file | Source behavior | Consequence for new model |
| --- | --- | --- |
| `createSwapRequest`, `functions/src/index.ts:448` | Checks profiles and weekly quota; increments caller usage; creates pending session with learner/teacher roles. Stable optional action ID hashes caller/request; no balance debit/reserve | Request quota consumed before lesson acceptance; cancellation has no matching refund of usage. Do not invoke for free chat or new funded lesson |
| `resolveSessionRoles`, `validateSessionForSettlement` | Exactly maps roles onto requester/partner, preserves inverted direction; only accepted ordinary sessions settle | Reuse validation principles, not legacy fallback inference for new immutable role agreement |
| `executeSessionSettlementTransaction`, `:234` | Session transaction, dual attendance flags; reads both profile balances, learner -1/teacher +1; completes/settles session and appends ledger in same transaction | Good atomic transfer/idempotency foundation, but no held funds, no explicit started lesson and no economic provenance |
| `completeSession`, `:414` | Participant or authorized admin; helper requires both existing confirmations for ordinary completion | Do not allow this endpoint to target new learning records |
| `confirmSessionAttendance`, `:590` | Authenticated participant can confirm own attendance; second confirmation settles atomically. No-show marks disputed plus report without balance transfer | Attendance is not validated chat-based topic completion; no-show handling is not a refund because nothing was reserved |
| `weeklyReset`, `:757` | Every Monday 00:00 Asia/Tashkent; scans profiles, batches usage counters to zero and sets `week_start` | Does not credit or expire `peercoins`. Expiring quota cannot be silently turned into transferable points |
| `autoResolveStaleSessions`, `:806` | Every two hours scans accepted sessions; one confirmation older than 48h becomes needs_review and gets a report | Does not automatically settle/refund. Its unguarded post-query update can race with completion/cancellation; do not reuse for held funds |
| `resolveAdminSession` / `adminResolveSession`, `:1014` | Privileged transaction can settle non-pending/non-cancelled dispute/review without both confirmations; or cancel without point transfer | Conflicts with new mandatory dual confirmation. Preserve legacy source, prevent new-session access; no teacher credit by admin override under new policy |
| `functions/src/calendar.ts:confirmCalendarAttendance` | Slot-role-derived transfer; deterministic `calendar_<slotId>` ledger ID; both flags; accepts requested/confirmed/in_progress slots; rejects historical completed slots without trusted ledger | Independent existing spend path sharing the same profile scalar. No hold and no dual explicit start; needs coordinated cutover |
| `requestSubscriptionUpgrade` | Records pending_payment; says payment integration is pending; does not activate plan or issue credits | No evidence of operational purchased-point issuance or verified payment fulfillment |
| `cancelSubscription` / `adminSetUserPlan` | Sets profile plan; does not remove/credit peercoins or reset usage | Existing downgrade does not confiscate earned balance; future policy must remain explicit |

## Existing ledger and trust

`point_transactions` contains session ID, learner/teacher IDs, points, initiator and timestamp; admin/calendar paths add a type. Ordinary settlement uses a new random ledger doc inside the transaction, with session state preventing duplicate transfer. Calendar uses a deterministic ledger ID as an additional guard. This is not double-entry accounting and does not reconstruct original issuance, reserves or expiry.

`firestore.rules` protects ordinary users from changing balance, plan and weekly counters, and blocks direct ordinary session creation/completion. However, privileged client admins can update profiles and **write/update/delete** `point_transactions`; its “immutable/server ledger” comments are not an actual append-only restriction. Admin SDK bypasses rules too. New ledger integrity needs narrowly scoped server operations, restricted administrative IAM and compensating entries rather than editable history. Do not call existing data cryptographically immutable or reconciled.

Normal profile creation requires `peercoins == 10`; subsequent ordinary updates cannot alter it. This reduces self-grant writes but is not a complete Sybil/issuance audit. Provenance, account lifecycle, administrative edits and historical opening balances require reviewed inventory before migration.

## Risks and compatibility assessment

| Risk | Current protection / gap | New release requirement |
| --- | --- | --- |
| Double spend / concurrent lessons | Existing profile transactions serialize actual debits, but do not reserve funds for accepted obligations | Reserve on lesson agreement; all economic writers use one authority |
| Insufficient funds after learning | Learner can spend balance elsewhere before second confirmation; second confirmation aborts and teacher remains unpaid | Learner has 1 available at funding; funded point cannot be spent twice |
| Negative/malformed balances | Swap/admin code checks numeric type and `<= 0`, not finite safe integer or `>= 1`; positive fraction 0.5 can become -0.5. Calendar checks finite/>=1 but not integer | Safe nonnegative integer and upper bounds for every wallet read/write; quarantine malformed historical values rather than silently rounding |
| Duplicate settlement | Atomic session terminal flag prevents repeats in ordinary helper; calendar ledger provides deterministic guard | Deterministic per-session economic event, hold terminal state and ledger all atomic |
| Confirmation replay | Transaction updates own flag; legacy early completed/settled return is idempotent | Verify authorization even for idempotent returns; own confirmation only, same agreement version, terminal state immutable |
| Cancel/start/settle races | No separate reserved/start lifecycle; legacy rules allow cancellation of accepted sessions | One session state/version and hold control in all mutations; one terminal financial outcome |
| Forged roles/topic | Participant role helper is strict; two teaching strings remain client-editable within allowed updates | Immutable exact teacher/learner/topic/cost agreed by both; amendment needs new proposal |
| Subscription confusion | Weekly request quota is labeled PeerPoints; no purchased/earned/reserved buckets | Do not mint wallet units from remaining allowances or Pro infinity |
| Reset race | Weekly reset writes zero from a scan in batches, not a versioned per-window transaction; concurrent request can be reset/lost at boundary | Keep legacy reset away from new wallets; any future quota service needs window/epoch semantics |
| Stale scheduler race | Read accepted snapshot, later plain status update/report can overwrite newer terminal status; report separate from update | New review/expiry jobs re-read state/version transactionally and are idempotent, never auto-pay teacher |
| Admin exception | Legacy dispute settlement can bypass dual confirmation; admin client ledger writes possible | Isolate new collections and forbid override payments before both confirmations |
| Fraud/collusion | Two confirmations prove agreement, not educational value; signup grant can be farmed across identities | Approved anti-abuse controls, bounded issuance and review; no claim of fraud-proof or human-attention verification |

These findings are source-confirmed design/code risks, not newly executed exploits or assertions about cloud incidents. Earlier settlement fixes should be preserved, not rolled back to address the gaps.

## Reservation recommendation

Use **both** an authoritative available/reserved wallet partition and an immutable per-session hold, with append-only balanced ledger events in the same Firestore transaction. A ledger-only reservation would require costly/racy aggregation on every spend; a reserved scalar alone would not identify the owner/outcome of each held point. The target report defines the exact conservation equations and lifecycle.

Do not classify old balances as purchased/earned/promotional without provenance. Recommend an explicitly labeled `legacy_opening` snapshot into a new private wallet only after reconciliation and an approved migration. No migration is executed here. New earned points should be transferable and non-expiring by proposed default; weekly quotas stay separate. Any expiring subscription credit requires a distinct policy/source-lot design before use; it cannot expire teacher earnings after transfer or destroy an active hold.

Existing 10-point initialization must not be re-issued at wallet creation or whenever a profile is recreated. New-user issuance, signup abuse and opening-entry idempotency require approval. A proposed system issuance account can balance explicit grants; reserve/settle/release themselves must never mint or burn units.

## Verification and limitations

Source-reviewed `functions/test/security_hardening.test.mjs`, `functions/test/stabilization.test.mjs`, `test/qa-idempotency.test.mjs`, `test/weekly-points.test.mjs` and relevant rules tests. They contain role/inverted-direction, dual confirmation, insufficient balance, concurrent confirmation, calendar, admin resolution and request-retry coverage. None proves a reservation system that does not yet exist. No test suite was executed in Phase 1B; reset-capable fixtures were not invoked. Typecheck/lint/build were not run for documentation-only changes.

Read-only primary technical references: [Firestore atomic transactions and retry constraints](https://firebase.google.com/docs/firestore/manage-data/transactions), [transaction isolation](https://firebase.google.com/docs/firestore/transaction-data-contention) and [scheduled Functions](https://firebase.google.com/docs/functions/schedule-functions). The local code, not these general references, establishes the findings above.

Unknown: live balance distribution/provenance, admin edits, duplicate/partial historical ledger state, actual paid entitlements, deployed scheduler/rules versions and unresolved legacy liabilities. No production access occurred. See target/roadmap for approval decisions, non-destructive tests, migration and rollback. **Do not start Phase 2 or change the economy automatically.**
