# PeerSwap — D4.3H-1: Session, Calendar & PeerPoints Architecture Review

Date: 2026-11-17 (Asia/Tashkent)  
Disposition: analysis complete; implementation and release not authorized.

## 1. Executive summary

Retain the chat-first MVP and keep financial/session UI unavailable as defined in `src/lib/product-mode.ts:2`. Recommend **Approach B: an incremental server-authoritative lifecycle**, reusing the existing transactional settlement code and selected Calendar V2 foundation patterns. Do not enable financial functionality, replace the calendar, or broaden the five-line D4 owner-block read candidate as part of this review.

The most important boundary failure is that trustworthy transactions can consume untrustworthy lifecycle state. The policy captured in D4.3G permits direct session creation, peer confirmation forgery and direct completion; legacy calendar owners can modify both completion flags and booked roles/cost. Local settlement reads those fields. These are confirmed source-level permission issues; a financial exploit against the deployed backend is **not demonstrated**, because deployed Functions parity is unknown and no transactions were executed.

The newer local `firestore.rules` already closes several ordinary-client gaps. It is materially different from D4.3G's captured policy and is not a drop-in approved deployment artifact. It still allows privileged ledger mutation and broad administrative session writes. Additional local findings include existence-only calendar settlement evidence, completion shortcuts without provenance checks, inconsistent balance validation, optional/incomplete request idempotency, and a stale-session scheduler that can overwrite a concurrent completion.

Before affected functionality is enabled: establish backend availability policy, contain every direct-write path, establish server-owned transitions and settlement evidence, and isolate untrusted historical records. Before a public chat beta, independently resolve the D4.3G legacy-chat bypass/read-policy and release-evidence blockers. Hiding UI does not prove backend containment or certify chat.

**Work performed:** local file reading and static reasoning only. No remote Firebase connection, live data access, callable invocation, transaction, emulator, reproduction test, build, dependency change, account action, deployment, commit, push or cleanup. Only this report is created. Existing dirty working-tree changes and D4 evidence are preserved.

## 2. Existing architecture

### Evidence and version boundaries

Reviewed `docs/D4_3F_EMULATOR_RULES_SECURITY_REPORT.md`, `docs/D4_3G_RELEASE_PREPARATION_SECURITY_REVIEW.md` and all entries in `docs/evidence/d43g/security-risk-matrix.json`, then inspected the owning local Rules, client helpers/routes, backend modules and test definitions.

| Layer | Actual source/evidence | Interpretation |
| --- | --- | --- |
| Product policy | `src/lib/product-mode.ts`; `src/routes/sessions.tsx:71`; `src/routes/calendar.tsx:97` | Sessions render `MvpUnavailable`; chat-first calendar renders `CalendarMockPage`, not legacy `CalendarPage`. Preserve this distinction. |
| Captured remote Rules | `docs/evidence/d43g/active-source.rules` | D4.3G reports a capture at `2026-11-17T04:48:08.787Z`, Ruleset `06efd019-b33e-4915-be78-e4f655588772`, SHA-256 `9dc33a89c183f579411e7059d37d3d2dfe803f6818d27e4e438d84a9d206f5a5`. Historical evidence in this review; not freshly verified. |
| Local main Rules | `firestore.rules` | Contains newer session/calendar/chat/V2 protections absent from the capture. Never describe local protections as deployed. |
| Local backend source | `functions/src/index.ts`, `functions/src/calendar.ts` | Authenticated callable settlement and schedules; source presence does not establish deployment or operational availability. |
| Generated backend | `functions/lib/*`; `functions/scripts/prepare-deploy.cjs`; `scripts/release-preflight.mjs` | D4.3G recorded manifest/input mismatch. No build/preflight rerun here. Generated code and test imports cannot certify current source parity. |
| Calendar V2 | `functions/src/calendar-v2/*`; `src/components/calendar-v2/*` | Separate mock UI and emulator-only backend foundation, not a deployed booking/PeerPoints workflow. |

`functions/src/index.ts:getDb()` selects the explicitly named database outside validated demo/emulator modes. D4.3G identifies project `beaming-multiplexer-qsmzh` and database `ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1`. Neither was contacted. Trusted server access must enforce authorization itself; client Rules do not constrain Admin SDK writes.

### Documents and flows

| Collection | Fields and ownership in the current implementation |
| --- | --- |
| `profiles/{uid}` | `id`, `plan`, `peercoins`, `weekly_lessons_used`, legacy `weekly_points_used`, `week_start`, profile metadata. `peercoins` stores the UI's PeerPoints. |
| `swap_sessions/{id}` | `requester_id`, `partner_id`, `learner_id`, `teacher_id`, two skill descriptions, `status`, per-participant confirmation flags/timestamps, settlement flags/amount/times, no-show/review/admin metadata. |
| `calendar_slots/{id}` | `owner_id`, nullable `partner_id`, `kind` (`teach/learn/personal`), skill/description/online flag, ISO start/end/creation times, status, `peerpoint_cost`, `owner_done`, `partner_done`. One document combines availability, booking and completion. |
| `point_transactions/{id}` | Session reference, learner/teacher, points, initiator, creation time, optional type. Normal/admin swap settlement uses random IDs; calendar uses `calendar_${sessionId}`. No common explicit source namespace/schema version. |
| `reports/{id}` | Deterministic no-show/stale reports plus other reports; admin resolution does not atomically close related report records. |

Legacy calendar booking is independent of `swap_sessions`: it settles directly through `confirmCalendarAttendance()`. There is no inspected canonical link preventing the same real lesson from being represented and paid in both systems. That is an architectural risk, not evidence of actual double charging.

Calendar V2 contracts separate canonical slots, discovery projections, bookings, proposals, participant confirmations, no-show reports, reservations, outbox and reminders (`functions/src/calendar-v2/contracts.ts:4`). They use schema version 2, timestamps, generation/revision/scheduleRevision and caller-scoped receipts. `runFoundationTransaction()` explicitly requires a demo loopback emulator and an enable flag; it is not an exported production lifecycle. Mock completion is not PeerPoints settlement.

## 3. Calendar findings

### Current operations

`src/lib/calendar.ts:createSlot()` writes an open slot with no partner and false flags; `updateSlot()` writes supplied metadata; `joinSlot()` writes caller UID plus `requested`; `setSlotStatus()` writes a status; `deleteSlot()` deletes. These helpers rely on Rules, not their TypeScript types, for authorization. `src/routes/calendar.tsx` retains this legacy flow behind `CalendarRoute()`'s mock branch.

`functions/src/calendar.ts:confirmCalendarAttendance()` authenticates the caller, validates a bounded ID, reads the slot and checks owner/partner membership inside the transaction. It reads deterministic ledger evidence, refuses a historical completed slot without evidence, permits requested/confirmed/in-progress slots, validates distinct participants, teach/learn kind and cost 1, then confirms only the caller. Once both stored flags are true, it atomically debits learner, credits teacher, completes the slot and writes the ledger entry. Teach means owner earns; learn means partner earns. Insufficient funds abort the second confirmation and all payment writes.

### Findings

| ID / classification | Evidence, consequence and required treatment |
| --- | --- |
| C1 — Confirmed source-level issue; High; D4 G1 | Captured policy `active-source.rules:157-198` allows owner edits of both flags, status, partner/kind/cost and unrestricted owner deletion; partner may edit status/own flag without transition validation. Creation only pins owner/open, not flags/roles/cost. D4.3F verified an owner completion-flag write. This breaks attributable consent and preservation of booking evidence. Financial composition with the local backend remains conditional. |
| C2 — Existing correctly implemented protection | Local `firestore.rules:370-409` pins initial empty booking/false flags/cost, forbids direct completion/flag edits even for admin updates, freezes booked roles/cost, excludes self/personal joins and limits deletion to open/cancelled slots. These are local protections to retain, not missing work or evidence of deployment. |
| C3 — Confirmed source-level issue; High; D4 G3 | `confirmCalendarAttendance()` returns settled when `calendar_${sessionId}` merely exists, before validating its content or the slot's current lifecycle/role integrity. Combined with admin-client ledger writes, evidence is not authoritative. Require source/ID/participants/amount/version match and an atomic canonical settlement record; malformed evidence must fail closed. |
| C4 — Confirmed source-level issue; Medium | Backend allows `requested` settlement and checks no start/end time. Both participants can complete before explicit owner booking confirmation or lesson end. If dual attendance is intended to imply acceptance, document that policy explicitly; otherwise require confirmed booking and server time at/after end. V2 mock end-time checks do not protect this legacy callable. |
| C5 — Confirmed validation gap; Medium | Local Rules permit start/end/description changes on booked slots, including after first attendance; no full timestamp/duration/length/schema validation. Legacy server settlement ignores schedule. Freeze schedule after confirmation, or use mutually approved revision-bound rescheduling; validate intervals server-side. Do not quietly import V2 timing policy without approval. |
| C6 — Potential architectural risk; Medium | `fetchSlots()` fetches authorized kinds/participants then filters dates client-side, with no query limit. `fetchUpcomingSlots()` catches failures and returns `[]`. Broad captured reads include personal slots; local Rules still expose full teach/learn slot documents to signed-in users irrespective of booking status. Decide public projection versus private booking data; bound queries and distinguish unavailable from empty. |
| C7 — Missing verification evidence; High | Historical flags, completed slots and ledger markers lack verified provenance. The existing refusal to retrocharge completed/no-marker slots is correct. Stricter future Rules cannot make existing flags trustworthy; quarantine ambiguous records and require reviewed reconciliation before any new payment path consumes them. |

Client operations may retain bounded authorized reads and strictly validated edits to an owner's unbooked availability/personal notes. Clients submit booking, acceptance, attendance and cancellation **intent** to backend functions. The backend owns participants once booked, role/cost snapshots, revision, authoritative schedule transitions, completion, settlement and audit evidence. Booking contention requires atomic open-to-booked comparison, not a stale UI check.

## 4. Session findings

### Current workflow and transition ownership

`functions/src/index.ts:createSwapRequest()` authenticates, checks distinct existing partner, resolves normal/inverted learner-teacher mapping, and atomically increments the caller's quota and creates a pending session. Limits are free 3, premium 15, pro unlimited; only the requester consumes quota at request creation, not at settlement. No balance hold or debit occurs then.

`src/routes/sessions.tsx:accept()` and `cancelSession()` directly update status; `EditSessionModal.handleSave()` directly edits skill text. Local Rules allow only the invited partner's pending-to-accepted transition, either participant's pending/accepted cancellation and limited text edits. Captured Rules allow much broader transitions. Requester deletion of a pending session remains allowed in local Rules; the quota is not restored and the original request-id document can disappear.

`confirmSessionAttendance()` routes a negative attendance/no-show intent into a transaction that checks membership, blocks pending/cancelled/settled sessions and atomically marks disputed plus a deterministic report. Otherwise it invokes `executeSessionSettlementTransaction()` with caller-only confirmation. That helper requires accepted, non-disputed/no-show state, validates roles, waits for both confirmations, then transfers one point and writes completed/settled state plus ledger atomically. `completeSession()` checks participant/admin permission outside the settlement transaction; the helper rechecks participant membership only when confirming attendance.

| ID / classification | Evidence and implication |
| --- | --- |
| S1 — Confirmed source-level issue; High; D4 G2 | Captured `active-source.rules:89-120` permits requester-created pending documents without quota mutation or closed schema, including caller-supplied role/confirmation/settlement fields. Either participant can change both confirmations/status. This bypasses the intended callable lifecycle. Local `firestore.rules:285-307` fixes ordinary-client create/confirm/accept gaps; do not report them as absent locally. |
| S2 — Confirmed source-level issue; High | Local `firestore.rules:287-290` still permits admin creation and broad admin updates whenever incoming status is not completed. Admin can alter settlement markers/roles or reopen completed records; the ordinary-participant branch blocks these changes. This weakens settlement idempotency under privileged mutation. Deny direct sensitive admin writes and use audited commands, without alleging ordinary-user escalation. |
| S3 — Confirmed source-level issue; Medium | `createSwapRequest():512-603` accepts optional `requestId`. With it, SHA-256 caller/key identifies one document and quota mutation is atomic; without it, retries create new sessions. Replays compare requester/partner only, not role/skill payload. Changed payload under the same key silently returns the previous session. Require a stable key and normalized payload fingerprint; preserve intentional distinct requests. |
| S4 — Potential architectural risk; High | Retry evidence lives in the deletable session document. Pending deletion can erase the deduplication key; a retry can recreate the session and consume quota again. Use independent immutable operation receipts and cancellation/tombstones rather than deleting canonical requests. No new arbitrary pair-wide duplicate ban is necessary. |
| S5 — Confirmed validation gap; Medium | Existing profile and role checks are useful, but creation lacks active/demo/block/skill eligibility checks, bounded skill text validation and strict counter validation. `confirmSessionAttendance()` treats missing or non-boolean `didAttend` as attendance unless exactly false; session ID/reason validation is weaker than calendar. Add closed command schemas and explicit intent enums/booleans. |
| S6 — Confirmed source-level issue; High | `autoResolveStaleSessions():874-928` reads accepted sessions, then later performs unconditional session update and separate report write. A concurrent completion/cancellation can be overwritten to needs_review; a crash can leave status without report. Re-read and conditionally transition in one transaction with deterministic report. It correctly does not pay automatically. |
| S7 — Potential architectural risk; Medium | `completeSession():483-499` authorizes against a pre-transaction snapshot; settlement's completed/settled shortcut occurs before its membership check. Move caller/admin authorization inside the transaction before all replay returns. Current ordinary IDs are immutable locally, which limits the race; broad captured/admin mutation means the invariant is not universal. An outsider replay response on a completed session is a validation-order concern, not proof of a transfer or live balance exposure. |
| S8 — Confirmed source-level inconsistency; Medium | `resolveAdminSession()` transactionally settles disputes correctly, but its comment promises related-report resolution while no related reports are updated. No-show retries also return alreadyDisputed for a second caller without a separate report. Define whether one shared dispute is intentional; keep resolution/report audit consistent and do not erase an opposing participant's evidence. |

Proposed explicit transitions: pending → accepted by invited partner; pending/accepted → cancelled by an allowed participant; accepted → awaiting-peer (represented by attributable confirmation records); dual confirmation → completed only with settlement; accepted → disputed/needs_review through validated commands; disputed/needs_review → completed or cancelled only through audited admin resolution. Cancellation/attendance races must serialize against the same canonical document. Reject unknown states. Legacy swap records have no scheduled interval, so do not invent an end-time check for them without adding an approved schedule contract.

## 5. PeerPoints findings

### Existing accounting behavior

`src/lib/profile-provisioning.ts:provisionProfile()` transactionally creates a missing own UID profile with ten points/free plan/zero usage, preserving existing balance and plan on repeat login/provisioning. Both policy versions pin ordinary creation defaults and deny owner balance/plan/quota updates. Display fallbacks in `src/lib/peerswap.ts` are not server balance initialization. Multi-account starter rewards remain an abuse-policy question, not arbitrary balance escalation.

Normal swap settlement and admin settlement each transfer exactly one point from learner to teacher, in the same transaction as canonical status and a ledger entry. Calendar does the same with role direction from kind. There is no inspected reservation/escrow mechanism, top-up settlement or general refund API. Multiple bookings can therefore compete for the same available point; the last settlement may fail. That is predictable only if users are told that creation does not reserve funds.

Cancellation before settlement transfers no points, so there is no debit to refund. Quota consumed at request creation is separate and currently not restored. `resolveAdminSession()` refuses cancellation after completed/settled state; it is not a post-settlement refund handler. Do not implement a refund merely by reopening a session or deleting its ledger.

| ID / classification | Evidence and treatment |
| --- | --- |
| P1 — Confirmed source-level issue; High | `executeSessionSettlementTransaction():311-320` and `resolveAdminSession():1111-1119` treat either completed status or is_settled as sufficient proof and return bothConfirmed/settled without checking ledger evidence. Captured client flags/status and privileged edits can invalidate this assumption. Cross-check immutable evidence and refuse inconsistent legacy states. |
| P2 — Confirmed source-level issue; High | Both policy versions permit admin create/update/delete of `point_transactions`; profiles also allow broad admin updates. The ledger cannot be called append-only and direct balance correction can bypass it. No ordinary client write permission or forged custom claim is established. Remove client financial writes including admin; provide backend correction only if needed and separately approved. |
| P3 — Confirmed validation gap; High before economics | Swap/admin `typeof number` plus `<= 0` accepts fractional balances; 0.5 can become -0.5. Non-finite inputs are not rejected explicitly and malformed teacher values fall back to zero. Calendar checks finite learner >=1 and finite teacher, but does not require nonnegative safe integers for both. Apply identical finite, safe-integer, nonnegative validation and overflow checks to every writer/counter. These are source-level input-validation findings; no corrupt stored value was observed. |
| P4 — Existing protection with residual risk | Concurrent normal/admin settlement transactions serialize on the same session/profiles, so random ledger IDs alone do not prove duplicate payment. The residual problem is mutable session markers and incomplete evidence. Prefer a deterministic namespaced settlement key shared by both normal/admin resolution, with content validation and no overwrite. |
| P5 — Potential architectural risk; Medium | `weeklyReset():823-853` scans all profiles and unconditionally resets counters in batches; `createSwapRequest()` never evaluates week_start. Concurrent/new usage can be erased by a delayed/retried reset, and missed reset can retain old quota. Use server-calculated Asia/Tashkent week buckets in the quota transaction; keep legacy counter compatibility during cutover. Reset jobs must not grant extra balance. |
| P6 — Potential architectural risk; Medium | Initial grants and privileged balance edits are not represented by a complete issuance/correction ledger contract. Current ledger records are transfers, not a full reconstruction of balance history. Do not claim balance equals the sum of existing ledger entries without approved opening balances/provenance. |
| P7 — Missing verification evidence | No deployed writer inventory, valid historical balances, duplicate ledger scan, admin correction practice or refund policy has been verified. No live queries or transactions are warranted by this report. |

For any later approved refund/correction, require a unique operation key, original settlement reference, actor/reason, bounded integer amount, inverse balance effects and append-only reversal evidence in one transaction. Define insufficient recipient balance and authorization policy first. Keep this optional mechanism unavailable until needed; it is not required to launch chat.

## 6. Authorization and data-integrity findings

The classifications used throughout are **Confirmed source-level issue**, **Potential architectural risk**, **Missing verification evidence**, and **Existing correctly implemented protection**. “Confirmed” means inspected source proves the condition; it does not mean this review reproduced an exploit. High severity denotes consequence if the affected capability is enabled/composed with matching backend code.

| Boundary | Captured policy / local source | Proposed owner |
| --- | --- | --- |
| Read own session/booking/ledger | Participant/admin conditions exist; legacy calendar reads are much broader | Bounded participant reads; deliberate minimal discovery projection; separately defined admin support reads |
| New swap | Captured ordinary direct create; local admin direct create; callable quota checked | Trusted create command: caller-derived identity, validated roles, quota and idempotent receipt |
| Availability metadata | Direct owner create/edit | May remain direct for unbooked nonfinancial fields under closed schemas; alternatively reuse backend validation |
| Booking, acceptance, cancellation, attendance | Split direct writes and callables | Trusted commands with per-state/actor authorization and revision checks |
| Roles/cost/status/settlement flags | Captured client-editable; partly protected locally | Canonical server-owned fields after booking; no admin-client override |
| Balances/quota/ledger | Ordinary owner protected; broad admin permissions | Trusted transactional writers; append-only financial evidence; audited corrections |
| Operational availability | productMode only hides UI; financial callables/schedulers remain exported | Explicit server feature policy that fails closed before database mutation; separate read/support policy |

For a chat-only release, approve containment of the legacy financial lifecycle rather than silently relying on hidden controls. Define which existing booked sessions, if any, may still be resolved by support; an indiscriminate switch could strand legitimate records. Client Rules and backend availability must agree, including administrative exceptions and schedules. Actual deployed availability is a missing-evidence issue (D4 G6).

Cross-module D4 G4/G5 remain relevant dependencies: captured legacy message paths can bypass new consent/block gates, while private conversation/request/inbox reads are absent and new local chat callables remain emulator-gated. Financial remediation must not accidentally enable chat, publish broad local Rules, or redesign unrelated messaging. A separate chat release decision is still necessary.

## 7. Existing protections to preserve

- Authentication, UID-based identity, distinct participant and role-direction validation; preserve inverted lessons.
- Atomic profile debit/credit, canonical completion and ledger writes in ordinary/admin/calendar settlement; insufficient-funds rollback; normal concurrent duplicate prevention while canonical state remains trustworthy.
- Correct local admin dispute settlement in `resolveAdminSession()`; do not reintroduce direct admin completion as a “fix.”
- Calendar participant authorization inside its transaction and refusal to retrocharge historical completed/no-marker records.
- Local ordinary-client denials of settlement/attendance/balance edits and partner-only acceptance; local calendar self/personal-join, booked-role/cost and active-deletion protections.
- Transactional profile provisioning that preserves existing balances and plans, strict ordinary defaults, and persisted quota display behavior (`src/lib/weekly-points.ts`).
- No automatic payment by stale-session scheduler; disputed/no-show settlement rejection in ordinary flow.
- Calendar V2's production-closed foundation, caller-scoped payload-bound receipts, read-before-write plans, revision/participant checks, projection allowlist and reservation/outbox patterns. Reuse patterns without claiming completed production workflows.
- D4.3F guarded local evidence and the independently scoped owner-block candidate. D4.3F's 42 Rules + 4 helper cases per policy are prior representative evidence, not comprehensive finance certification or tests rerun here.

## 8. Architecture alternatives

| Dimension | A — Targeted validation | B — Server-authoritative lifecycle |
| --- | --- | --- |
| Scope | Tighten Rules schemas/allowlists/transitions; harden existing callables | Intent-based commands for sensitive changes, server-owned canonical state and evidence; strict client write denial |
| Initial effort | Lower; several ordinary-client fixes already exist locally | Medium/high overall; implement in small stages using existing transactions |
| Compatibility | Preserves direct clients, but tightened Rules can reject legacy commands | Requires adapter changes and a controlled client/backend/Rules rollout; old clients fail closed |
| Authorization | Split between Rules, direct UI writes and server functions | One backend lifecycle policy plus Rules read policy; backend still needs explicit auth on every path |
| Consistency | Hard to couple direct creation/cancellation to receipts, quota and ledger provenance | Canonical transaction can bind actor, state, quota, receipt and accounting evidence |
| Maintenance | Duplicated state logic and privileged exceptions remain easy to drift | More command code/operations, less duplicated financial policy; can share validators/settlement core |
| Scale | Direct reads/writes simple, but broad scans and racing schedules persist | Supports bounded queries, transactional week buckets, deterministic jobs; hot documents and transaction size still need monitoring |
| Historical state | Neither stricter Rules nor new callables establish old consent | Explicit legacy quarantine/provenance boundary can be part of command routing |
| Suitability | Good interim containment, insufficient alone for durable economics | Best eventual fit; does not require a wholesale Calendar V2 rewrite or new features |

## 9. Recommended approach

Choose **B incrementally**, using A-style narrow validation as containment and preserving the MVP decision. Do not implement Calendar V2 booking, escrow, recurring lessons or payments merely to harden legacy data.

Use a shared settlement contract with `sourceType`, canonical source ID, schema version, immutable participants/amount, deterministic settlement key and server timestamp. Normal/admin swap completion must converge on the same key; legacy calendar has its own namespace. If a future canonical booking replaces both systems, route it to exactly one settlement source. Never infer that completed means paid, or that any existing ledger document is valid evidence.

For new trusted records, backend commands should own the complete sensitive lifecycle. For historical records, stop at a needs-review/provenance boundary without automatic charging, minting confirmations, zeroing balances or backfilling fabricated ledger evidence. Keep any future migration separately approved and auditable.

## 10. Prioritized implementation roadmap

All paths below are **proposed**, not edits made. New filenames are explicitly marked. Complexity is relative engineering effort, not a delivery promise. Each stage requires separately authorized implementation/testing; no emulator/build/deployment authorization is implied by this plan.

### P0 — Required before enabling affected functionality

**Stage 0 — Agree policy and preserve a reproducible baseline (Small).**

- Objective: specify disabled/allowed financial operations, support handling, quota-on-request/cancellation semantics, accepted calendar states and settlement timing. Preserve chat-first flags.
- Likely files: this report only if updated under approval; `docs/D4_3G_RELEASE_PREPARATION_SECURITY_REVIEW.md` as a read-only dependency. Proposed new `docs/D4_3H2_LIFECYCLE_CONTRACT.md` for the approved contract.
- Expected behavior: a reviewed transition/ownership matrix and legacy eligibility criteria; no behavior change.
- Compatibility: enumerate old direct-writing clients and historical records before selecting cutover behavior.
- Regression/acceptance: source trace for every transition/writer and explicit sign-off on time/quota/refund decisions; no implementation accepted without the matrix.
- Dependencies: product and support policy; deployed metadata inspection requires separate authorization.

**Stage 1 — Contain sensitive direct writes and define server availability (Medium).**

- Likely files: `firestore.rules`, `functions/src/index.ts`, `functions/src/calendar.ts`; proposed new `functions/src/session-policy.ts`; `test/firestore-rules.test.mjs`; proposed new `functions/test/session-policy.test.mjs`. A separately named future Rules candidate must be reviewed rather than modifying D4 candidates/evidence.
- Objective/behavior: server gate sensitive calls before mutation; stop direct lifecycle, balance and ledger writes including admin clients; preserve bounded authorized reads and the agreed support exception. Treat legacy message containment as a coordinated separate chat work item, not an incidental change.
- Compatibility: old financial clients receive explicit unavailable errors; backend/admin SDK authorization remains mandatory. Do not publish local main Rules wholesale. Never roll back by restoring permissive financial writes.
- Regression/acceptance: anonymous/participant/admin-client direct-write matrix denied, disabled commands produce zero writes, personal availability/support exceptions exactly match Stage 0, no new chat grants. Verify product flags remain unchanged.
- Dependencies: Stage 0; coordinate with command adapters before any enabled rollout. The disabled configuration is independently testable.

**Stage 2 — Repair settlement evidence and balance invariants (Medium/high).**

- Likely files: `functions/src/index.ts`, `functions/src/calendar.ts`; proposed new `functions/src/settlement.ts`; `functions/test/stabilization.test.mjs`, `test/firestore-rules.test.mjs`; proposed new `functions/test/settlement-integrity.test.mjs`.
- Objective/behavior: authorize inside transaction before replay; common integer balance validator; deterministic source-aware settlement evidence; consistent completed/settled/evidence checks; atomic balances/status/ledger. Preserve inverted roles and admin dispute handling.
- Compatibility: do not assume existing random entries can be replaced/deterministically backfilled. Classify old records and refuse ambiguous ones; new schema routing only for trusted new records. No retroactive debit or resetting existing balances.
- Regression/acceptance: simultaneous normal/admin/calendar completion, retries, insufficient/malformed/fractional balances, wrong/missing marker content, forged flags/completed records and outsider replays; exactly one valid debit/credit/evidence tuple or zero writes, never partial success.
- Dependencies: Stages 0–1 and legacy fail-closed policy. Enabled release waits for Stage 5 provenance criteria.

**Stage 3 — Make swap intent and idempotency server-owned (Medium).**

- Likely files: `functions/src/index.ts`, proposed `functions/src/session-policy.ts`, `src/lib/functions.ts`, `src/routes/sessions.tsx`, `src/components/MatchCard.tsx`, `firestore.rules`, `test/qa-idempotency.test.mjs`; proposed new `functions/test/session-lifecycle.test.mjs`.
- Objective/behavior: trusted create/accept/cancel/edit commands, actor-bound confirmations, closed input validation and immutable roles; require caller-scoped request key with payload fingerprint in separate receipt; cancellation preserves canonical evidence. Apply agreed eligibility/block policy without removing ability to resolve an existing booking safely.
- Compatibility: keep read models/response fields where safe; specify a versioned legacy-client rejection rather than silently generating unstable keys server-side. Reuse MatchCard's existing action key; define key reset for intentional new actions. Distinct new requests remain allowed.
- Regression/acceptance: requester cannot accept for invitee, participant cannot confirm peer, concurrent accept/cancel/complete serialize, repeated same payload consumes quota once, changed payload same key rejects, pending deletion cannot erase receipt, new key creates deliberate new request. Hidden sessions stay hidden.
- Dependencies: Stages 1–2; quota week-bucket portion also depends on Stage 6 before finance exposure across a week boundary.

**Stage 4 — Move booked calendar lifecycle behind commands (Medium).**

- Likely files: `functions/src/calendar.ts`, `functions/src/index.ts`, `src/lib/calendar.ts`, `src/lib/functions.ts`, `src/routes/calendar.tsx`, `firestore.rules`, `functions/test/stabilization.test.mjs`, `test/firestore-rules.test.mjs`; proposed new `functions/test/calendar-lifecycle.test.mjs`.
- Objective/behavior: atomic capacity-one booking; explicit acceptance; caller-attributed attendance; approved time/interval checks; immutable booked roles/cost/schedule revision; cancellation cannot race past settlement. Permit only agreed unbooked metadata edits directly.
- Compatibility: retain legacy collection adapter initially; no V2 production export or mock-to-financial bridge. No implied conversion of calendar slots into swap sessions. Return explicit unavailability/stale/conflict errors while mock preview remains unchanged.
- Regression/acceptance: two bookers yield one partner, self/personal join denied, requested/early confirmation follows approved policy, booked schedule/role/price forgery denied, cancellation versus final confirmation has one outcome, legacy marker checks remain safe.
- Dependencies: Stages 0–2; no need to implement V2 to complete this stage.

**Stage 5 — Establish historical provenance and reconciliation gates (Medium; data-dependent).**

- Likely files: `scripts/audit-calendar-records.mjs`, `docs/HISTORICAL_CALENDAR_AUDIT_RUNBOOK.md`, `docs/HISTORICAL_CALENDAR_MIGRATION_PROPOSAL.md`, `test/historical-calendar.unit.test.mjs`; proposed new `docs/D4_3H_LEGACY_RECONCILIATION_PLAN.md`; settlement routing in Stage 2 files only if approved.
- Objective/behavior: offline synthetic classification of trustworthy new records versus unknown legacy completion/flags/evidence; discrepancy report; ambiguous cases remain nonfinancial review items.
- Compatibility: preserve original documents/ledgers; missing provenance never becomes evidence of payment or debt. Remote audit, migration and corrections each require their own scope approval.
- Regression/acceptance: historical completed/no-marker and forged marker/flags trigger review with zero financial writes; canonical source collisions and duplicate entries reported; classifications reproducible on synthetic fixtures. No repair execution in the audit stage.
- Dependencies: Stages 0–2. Any actual data repair depends on separately approved read evidence and reviewed correction policy.

### P1 — Required before public beta

**Stage 6 — Remove scheduler races and stabilize weekly quota (Medium).**

- Likely files: `functions/src/index.ts`, `src/lib/weekly-points.ts`, `test/weekly-points.test.mjs`, `test/qa-idempotency.test.mjs`; proposed new `functions/test/session-schedules.test.mjs`.
- Objective/behavior: transactional stale-state recheck plus deterministic report; per-week server quota buckets rather than destructive global resets. Paginate/bound remaining maintenance scans.
- Compatibility: preserve legacy usage display and consume existing counters under an explicit cutover rule; never reset current-week usage on client login or scheduler retry. If affected finance is enabled before beta, promote quota integrity work to its P0 gate.
- Regression/acceptance: query→concurrent settle/cancel→job cannot overwrite final state; crash/retry cannot separate report/status; Sunday/Monday Tashkent boundaries, missed/delayed/repeated reset and concurrent new requests preserve exact usage.
- Dependencies: Stage 0 policy and Stage 3 quota command; no enabled scheduler release without policy verification.

**Stage 7 — Coordinated release evidence and chat-first regression (Medium).**

- Likely files: `functions/scripts/prepare-deploy.cjs`, `functions/test/deploy_preparation.test.mjs`, `scripts/release-preflight.mjs`, `scripts/verify-deploy-preparation.mjs`, `src/lib/calendar.ts`, `src/lib/peerswap.ts`, `src/lib/functions.ts`, `test/firestore-rules.test.mjs`, `e2e/chat-workspace-mvp.browser.mjs`, `e2e/calendar-preview.browser.mjs`; proposed new `docs/D4_3H_RELEASE_ACCEPTANCE.md`. Generated `functions/lib/*` only in a separately authorized build stage.
- Objective/behavior: verified source/build manifest, reviewed exact named-database Rules/backend compatibility, bounded reads and distinguishable errors, rollback/cutover plan; confirm discovery/chat/profile and financial hiding remain intact.
- Compatibility: backend commands and readers prepared before any feature enablement; Rules close old mutation paths under approved maintenance/cutover. Revalidate remote metadata immediately before any separately approved release. Keep disabled while reconciling mixed versions.
- Regression/acceptance: Node 22 Functions build/preparation and manifest verification, appropriate root checks/production build, approved emulator integration and browser smoke; authenticated chat request/consent/block/report coverage remains a separate release gate. No broader-beta claim while D4 G4/G5/G8 remain unresolved.
- Dependencies: applicable stages above; explicit permission for test execution/build and remote metadata/release actions. A chat-only beta may defer disabled finance implementation, but must prove containment and address shared chat/security/release blockers.

### P2 — Can follow the initial MVP

**Stage 8 — Optional reversals, reconciliation tooling and V2 adoption (Medium/high; separate proposals).**

- Likely files, only if approved: proposed new `functions/src/point-adjustments.ts`, `functions/test/point-adjustments.test.mjs`, `docs/PEERPOINTS_CORRECTIONS_POLICY.md`; `functions/src/index.ts`, `src/routes/admin.tsx`, `firestore.rules`. Any later V2 workflow would separately modify `functions/src/calendar-v2/contracts.ts`, `transactions.ts`, `reservations.ts`, `notifications.ts` and their foundation tests.
- Objective/behavior: append-only compensating entries and operational reconciliation if post-settlement correction is needed; V2 lifecycle adoption only as a separate product decision. No escrow/top-up/new commerce requirement is introduced.
- Compatibility: retain old ledger history; namespaced source identities prevent duplicate settlement across models; V2 confirmations do not automatically imply payment.
- Regression/acceptance: duplicate reversal, over-refund, unauthorized correction, insufficient teacher balance and interrupted transaction all fail safely; originals remain immutable; mock/foundation remain closed until their own acceptance gates pass.
- Dependencies: validated economics, approved administrative policy, Stages 1–2/5/7; scale/usage evidence before optional expansion. If corrections are offered at financial launch, their minimal safe implementation moves to P0 rather than remaining deferred.

## 11. Regression test plan

No tests were executed in this phase. Existing tests are inspected definitions, not newly verified results. `functions/test/stabilization.test.mjs` imports compiled `functions/lib`, so even mock tests require confirmed source/build parity. `functions/package.json` has a build-writing pretest; root `npm test`, Rules scripts and emulator scripts are not read-only audit commands.

| Coverage | Existing paths / future extension | Required assertion |
| --- | --- | --- |
| Settlement unit/integration | `functions/test/stabilization.test.mjs`, `functions/test/security_hardening.test.mjs`; Stage 2 tests | Normal/inverted direction, malformed roles, integer/finite/overflow checks, missing profiles, insufficient funds and zero partial writes |
| Concurrency | Stabilization mock interleaving plus `test/firestore-rules.test.mjs` actual demo emulator | Simultaneous confirmations/admin completion/cancellation, repeated retry and concurrent different lessons sharing a balance preserve one committed outcome |
| Idempotency | `test/qa-idempotency.test.mjs`; separate receipt tests | Same caller/key/payload once; other caller isolation; changed payload rejects; no-key policy explicit; deletion cannot remove replay protection |
| Rules | `test/firestore-rules.test.mjs`, `test/onboarding-rules.test.mjs`, separately scoped future candidate suite | Ordinary/admin-client cannot write sensitive fields, ledger or balances; participants read their records, outsiders denied; exact schemas and forbidden create-time fields verified |
| Provenance | `test/historical-calendar.unit.test.mjs`; Stage 2/5 tests | Completed/no evidence, evidence/no debit claim, wrong-source/amount/participant marker, preforged flags and duplicate source records cannot trigger payment |
| Quota/jobs | `test/weekly-points.test.mjs`; Stage 6 tests | Request-only consumption policy, cancellation policy, Tashkent boundary, concurrent retries and missed/delayed job; final statuses never overwritten |
| Admin | Stabilization and proposed correction tests | Existing correct transactional dispute settlement retained; ordinary/anonymous denied; reports resolve consistently; no direct financial admin-client writes |
| V2 isolation | `functions/test/calendar-v2-foundation.test.mjs`, `test/calendar-v2-foundation.emulator.mjs`, `test/calendar-lifecycle.unit.test.mjs`, `test/calendar-notifications.unit.test.mjs` | Foundation gate fails closed; receipts/revisions/access/reservations/outbox remain safe; mock lifecycle tests do not count as backend settlement evidence |
| Chat-first UI | `e2e/chat-workspace-mvp.browser.mjs`, `e2e/calendar-preview.browser.mjs`; existing product-mode tests | Financial UI/sessions remain hidden; calendar remains mock; no financial network calls; discovery/profile and separately authorized chat flow retain loading/error/disabled/empty behavior |
| Release | Deploy preparation test, exact candidate compatibility, frontend/E2E type checks and production build after approval | Fresh artifacts match reviewed source; named database explicit; expected read/write outcomes; responsive/keyboard/reduced-motion checks if UI adapters change |

Rules and callable tests must be combined with synthetic users under a separately authorized guarded demo emulator. Mock tests alone cannot prove Rules enforcement; D4.3F legacy parity cases deliberately preserve known financial behavior and must not be relabeled as hardening certification. Preserve those historical artifacts; add new scoped expectations/evidence instead. No live transactions are needed for the proposed regression plan.

## 12. Remaining uncertainties

1. Current deployed Functions source/version, IAM invocation policy, scheduler enabled state, runtime configuration and writer inventory are unknown. D4.3G Rules capture is point-in-time evidence, not current verification in this phase.
2. Historical consent/flags, completed-versus-paid state, valid balances and ledger provenance have not been inspected. Existing records cannot be assumed malicious or trustworthy.
3. Local compiled Functions parity remains uncertified; D4.3G's manifest failure is historical evidence retained as an unresolved gate, not a fresh failure produced here.
4. Product decisions needed: explicit calendar acceptance versus dual-attendance implication; timing contract; quota consumption/refund rules; post-settlement correction rights; treatment of legacy records during disabled mode.
5. Multi-account starter-reward policy, admin membership/revocation and service-account permissions remain unverified. Verified UID/custom claims must not be described as user-forgeable.
6. Legacy calendar and swap sessions have no inspected canonical equivalence key; cross-model duplicate lessons are a possible consistency risk, not observed duplicate payment.
7. Calendar V2 foundation supplies reusable contracts, not complete production booking, lifecycle or financial integration. Local mock test coverage does not close this gap.
8. Public chat availability/consent/block correctness and broad release readiness remain subject to the separate D4.3G blockers. This architecture report does not certify public beta or authorize the owner-block patch.

## 13. Next action requiring approval

Approve **Stage 0's lifecycle/availability contract and a narrowly scoped Stage 1 local containment implementation**, including the exact proposed files and permitted offline/emulator checks. Keep chat-first UI flags and existing D4 candidates/evidence unchanged. Explicitly decide support handling for legacy sessions before introducing a server gate.

Remote deployment/scheduler metadata inspection, historical data access, migrations, financial corrections, any release and any feature enablement each require separate authorization. No such step was started. Stop here; this report is the only deliverable of D4.3H-1.
