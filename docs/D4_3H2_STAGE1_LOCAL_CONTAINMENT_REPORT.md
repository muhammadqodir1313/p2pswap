# PeerSwap — D4.3H-2 Stage 1: Local Containment Report

Date: 2026-11-17 (Asia/Tashkent)

## 1. Executive summary

**Stage 1 verdict: PASS — local containment and approved unbooked-availability foundation verified.** This is not deployed containment, chat production readiness or financial feature activation. Stage 2 was not started.

Eight existing financial/session callable exports now reject authenticated requests with `failed-precondition`, message `Session and financial operations are unavailable in MVP-1.`, and `details.reason = MVP1_FINANCIAL_SESSION_DISABLED`. Anonymous requests receive `unauthenticated`. Gates precede database acquisition, administrative bootstrap and domain access. Three lower-level mutation entry points are independently gated. Both scheduled writers return a successful no-op before obtaining the database.

Local Rules deny direct session, legacy calendar, ledger, subscription and financial profile mutations, including admin clients. Fixed-default profile provisioning and nonfinancial editing remain available. The approved calendar exception uses a new **never-bookable namespace**, `calendar_mvp_availability`, rather than a client assertion about historical booking state. Owner create/metadata update/delete were verified; historical/ambiguous slots stay closed. Existing chat gates, Rules message blocks, product flags, mock UI, Calendar V2 foundation and D4 owner-block candidate remain unchanged.

Final successful checks: **233 root unit tests**, **37 backend containment tests**, **177 Rules/integration cases**, three no-emit TypeScript checks, scoped ESLint and whitespace check. The 13 new client-wrapper tests are included in 233, not added again. Two earlier emulator harness failures are retained and explained below; they are not counted as passes.

## 2. Approved E7/E8 decisions

- **E7:** owners can create, edit permitted metadata and delete only their own never-booked open availability. No booking/join/acceptance/attendance/completion or financial transition. No legacy record is promoted based on missing partner or a client marker. Real management UI remains hidden; calendar mock unchanged.
- **E8:** upgrade requests, downgrade/cancellation entitlement commands, administrative plan changes and direct subscription-request writes are disabled. The client upgrade fallback is removed. Existing Premium/Pro entitlements and subscription history are preserved, not converted or deleted.

The current user authorization supersedes Stage 0's proposed remote-availability closure and resolves E7/E8 for this stage only. Other future lifecycle/financial decisions remain deferred.

## 3. Exact files changed

Six pre-existing files modified relative to the initial dirty working tree:

1. `functions/src/index.ts` — callable/internal/scheduler gates.
2. `functions/src/calendar.ts` — internal attendance gate.
3. `firestore.rules` — financial/session containment and distinct availability primitive.
4. `src/lib/functions.ts` — no subscription fallback; preserve financial Firebase errors.
5. `src/lib/calendar.ts` — unbooked CRUD adapter to new namespace; timestamp serialization and metadata allowlist.
6. `src/lib/peerswap.ts` — unused `spendPeerPoint()` placeholder now rejects rather than falsely succeeding.

New implementation/test/tool files:

- `functions/src/session-availability.ts`
- `functions/test/session-availability.test.mjs`
- `test/stage1-client.unit.test.mjs`
- `test/stage1-containment.emulator.mjs`
- `test/helpers/stage1-source.mjs`
- `test/helpers/stage1-transport.mjs`
- `scripts/d43h2-stage1-checks.mjs`
- `scripts/d43h2-stage1-emulator.mjs`

New documentation: this report. New evidence is confined to `docs/evidence/d43h2-stage1/`. No existing tests, D4 evidence, launchers, candidates, Stage 0/architecture reports, package files, Firebase configuration or generated `functions/lib/*` were changed. SHA-256 comparison of the initial 650-file repository inventory found exactly the six modifications above; the other 644 existing files were unchanged and none removed. Existing user modifications/deletions were retained.

## 4. Backend callable inventory

Inventory based on the actual exports and writer paths in `functions/src/index.ts`, `functions/src/calendar.ts`, other `functions/src/*` modules and related client helpers.

| Entry | Potential retained writer | Stage 1 containment |
| --- | --- | --- |
| `createSwapRequest` | Session creation and both weekly counters | Gate first; no profile lookup, replay read or transaction |
| `confirmSessionAttendance` | Own confirmation, no-show dispute/report, settlement | Gate first, including negative attendance and duplicate requests |
| `completeSession` | Settlement and admin authorization/bootstrap | Gate before `getDb()` / `isCallerAdmin()` |
| `confirmCalendarSessionAttendance` | Calls calendar attendance/settlement | Wrapper gate before argument evaluation can acquire `getDb()` |
| `adminResolveSession` | Admin settlement/cancellation/review state | Wrapper gate before DB acquisition |
| `requestSubscriptionUpgrade` | Pending subscription-request creation | Gate first; no pending-success response |
| `cancelSubscription` | Plan downgrade | Gate first; current plan retained |
| `adminSetUserPlan` | Admin entitlement mutation | Gate before DB/admin bootstrap |
| `executeSessionSettlementTransaction` (internal/exported helper) | Balances/session/ledger | Independent gate before collection/transaction access; no system/absent-caller bypass |
| `resolveAdminSession` (internal/exported helper) | Admin transaction and authorization | Independent gate before authorization helper |
| `confirmCalendarAttendance` (module helper) | Slot flags/balances/ledger | Independent gate before reading passed DB object |
| `weeklyReset` | Profile quota reset/week timestamp | Successful early no-op |
| `autoResolveStaleSessions` | Session review status and deterministic report | Successful early no-op |

No separate existing accept/cancel callable was found; retained session UI writes and calendar `joinSlot`/`setSlotStatus` are contained by Rules. No general refund/top-up callable exists; none was added.

Independent operations retained:

- `createChatRequest`, `acceptChatRequest`, `rejectChatRequest`, `cancelChatRequest`, `sendPrivateMessage`, `markConversationRead`, `initializeConversationReads`, `blockChatUser`, `unblockChatUser`, `acknowledgeChatNotification`, `reportChatRequest`: existing `chatCallable()` auth/emulator availability/consent policy untouched.
- `reportUser`: generic abuse reporting remains available under its existing validation. A report may refer to a session; it does not authorize a session/financial transition. Its callable and client moderation fallback are preserved. Financial no-show/report side effects inside disabled attendance handlers cannot execute.
- `exchangeSessionSignal`: existing room/emulator/identity gate unchanged; no financial writer.
- `getDb`/`getChatDb`: selectors are retained for independent operations, not globally disabled. `isCallerAdmin` is retained but disabled financial paths cannot invoke it. Pure role validators remain intact.
- Calendar V2 transaction/notification foundations remain explicitly emulator-only and are not production callable/scheduled exports; their gates and source are untouched.
- Legacy demo seeding helpers are not executed; their direct session/legacy-slot/financial writes receive the same Rules denials. They gain no administrative financial exception.

## 5. Availability policy implementation

`functions/src/session-availability.ts` is deliberately small: a stable reason/message, authenticated rejection helper and always-false scheduler write predicate. **There is no environment/admin/client enable switch in Stage 1.** Missing, false, true or unknown runtime/client flags cannot enable a mutation; future activation requires reviewed code and separate authorization. No general feature-flag framework was added.

The gate itself authenticates before rejecting; retained existing auth checks and transactional code remain behind it. Admin callers receive the same disabled error. Completed sessions, existing request IDs, prior settlement markers, no-show intent and invalid payloads cannot skip the gate. Disabled requests do not create application receipts, reports, ledger entries, quota changes or audit records.

The preserved settlement bodies are dormant, not certified for future enablement. Stage 1 does not fix provenance/idempotency/balance validation defects reserved for later stages.

## 6. Scheduler containment

`weeklyReset` and `autoResolveStaleSessions` retain their schedule definitions and future bodies. Before any DB acquisition they log only `disabled_by_policy` with the stable reason and return successfully. No quota reset, status/review/report write, job document, settlement or domain audit record occurs. Repeated scheduler invocations also no-op.

No other production session/financial scheduled writer was found. No deployed job was paused/deleted/reconfigured. **Older deployed revisions are unverified and are not proved contained by this local change.**

## 7. Firestore Rules changes

| Surface | Final local policy |
| --- | --- |
| `swap_sessions/{id}` | All direct create/update/delete denied, including admins. Existing participant/admin get/list predicates unchanged. Nested legacy message Rules unchanged. |
| `calendar_slots/{id}` | Legacy direct create/update/delete denied for all clients. Existing reads and nested message Rules unchanged. Missing partner/false flags/open status do not prove never booked. |
| `profiles/{uid}` creation | Existing owner UID, closed schema, onboarding/skills validation and fixed free/ten-point/zero-counter provisioning apply to admins too; removed admin financial creation escape. |
| Existing profiles | Owner/nonfinancial admin updates remain allowlisted; financial fields cannot change, including balance, plan, counters and week marker. Admin nonfinancial activation/demo moderation edits remain possible. Profile deletion denied to prevent erasing financial state. |
| `point_transactions` | Existing authorized reads retained; all direct writes denied, including admins. |
| `subscription_requests` | Existing own/admin reads retained; all direct create/update/delete denied. |
| New quota/operation/unknown paths | No new grants; default deny remains. |
| Chat/block/report/V2 | No source edits to their Rules blocks; representative runtime parity checked. |

No broad read grant, new recursive grant, chat feature activation or modification to `rules-candidates/d43d-chat-blocks.rules` occurred. Main local Rules remain materially different from captured deployed Rules and are **not** an approved publication candidate.

## 8. Unbooked Calendar exception and invariants

### Why a separate namespace is necessary

Legacy status/partner/attendance fields were client-writable under historical policy. A freely supplied `never_booked` marker cannot repair that history. Therefore old `calendar_slots` records never qualify for the exception, even if they look empty or are copied with a new marker.

New `calendar_mvp_availability` is an availability-only primitive: its entire legal state space is open/unbooked. No booking transition, participant reassignment, attendance write, completion, cancellation, chat subcollection or settlement reader/writer is granted in that namespace. No existing backend writer uses it. Its ownership/closed schema/immutable fields are validated by Firestore on each operation; trust derives from that write invariant, not a claimed historical flag. Existing captured/main policy had no grant for this new namespace. Admin SDK/IAM remains outside client Rules and requires future operational verification.

A copied legacy description creates only a distinct new nonpayable availability record; it does not promote, reopen or delete the original booked record. Do not import legacy records or introduce a future booking writer into this namespace without a separately reviewed design.

### Enforced schema

- Exactly the existing slot-model field names: `id`, `owner_id`, `partner_id`, `kind`, `skill`, `description`, `is_online`, `starts_at`, `ends_at`, `status`, `peerpoint_cost`, `created_at`, `owner_done`, `partner_done`. All required; extra booking/acceptance/settlement/marker fields rejected.
- Owner must be authenticated UID; ID matches document ID; supported teach/learn/personal kind; null partner; open status; false attendance flags.
- Fixed nonpayable availability cost placeholder: teach/learn 1, personal 0. No booking/transfer can consume it; cost and kind immutable on updates.
- Canonical Firestore timestamps for start/end and creation. Creation uses `created_at == request.time`; client wrapper sends `serverTimestamp()`. Start must be in future on create/update; ordered interval between 1 minute and 24 hours. These are availability validation bounds, not a future session-completion policy.
- Skill string at most 80 characters (nonempty for teach/learn), description at most 2,000, boolean online flag.
- Update requires both existing and proposed documents satisfy the invariant; only skill/description/online/start/end may change. Owner, ID, cost, kind, created time, flags, partner and status cannot change.
- Delete requires owner and a valid open never-bookable record; ambiguous, malformed, requested/cancelled/booked data seeded outside the legal invariant fails closed. Admin has no ownership bypass.
- Reads are owner-only; lists require owner filter and limit at most 50. No discovery or broader calendar read exposure was added.

`src/lib/calendar.ts:createSlot/updateSlot/deleteSlot` now target this namespace; create converts ISO input to Timestamp and server creation time, update rejects keys outside the metadata allowlist, delete never targets legacy history. Existing `fetchSlots`/`fetchUpcomingSlots`, joining/status helpers and route/mock remain legacy/unchanged. A future real availability UI/read adapter must explicitly consume the new bounded owner read path; Stage 1 does not expose it through product mode or merge it into historical queries.

## 9. Subscription containment

All three exported subscription/plan mutation handlers are gated, including downgrade. Rules deny new subscription-request documents and historical request changes/deletion. Removing the upgrade fallback prevents a disabled/unavailable callable from writing a pending request or returning fake success. Existing entitlements stay as stored. `updateMyPlan()` still delegates to gated wrappers; it gains no alternate writer.

## 10. Client-wrapper changes

`callCompleteSession`, `callCreateSwapRequest` and `callConfirmSessionAttendance` now rethrow the original Firebase error, preserving `code/details`. Calendar/admin/subscription wrappers already propagate the original callable failure; upgrade no longer catches it to write directly. Tests assert original error identity for all eight financial wrappers.

Generic `callReportUser` fallback remains untouched and tested independently. No localStorage/mock fallback was introduced for finance. The unused `spendPeerPoint()` returning 1 was misleading success; it now throws the same stable disabled reason with Firebase-style failed-precondition code and performs no IO.

## 11. Tests executed and exact results

Before executing checks, inspected package scripts/pretest hooks, emulator configuration and existing D4 launch/listener/transport guards. Avoided `npm test`/Functions pretest because they rebuild existing generated outputs and exercise prior enabled-finance assumptions.

| Check | Final result / evidence |
| --- | --- |
| Backend source callback/helper tests | **37 passed; 0 failed/skipped** — `checks-2026-11-17T12-28-02-082Z/backend-availability.txt` |
| Root unit suite, including new client-wrapper tests | **233 passed; 0 failed/skipped** — same checks directory `root-unit.txt`. Includes 13 new wrapper/calendar-adapter/placeholder tests; not counted separately. |
| Current local Rules compilation + synthetic SDK matrix | **177 passed; 0 failed** — `2026-11-17T12-31-17-626Z-5d573e/containment-results.json` and test output |
| Functions no-emit TypeScript | PASS, exit 0 — checks `functions-types.txt` |
| Frontend no-emit TypeScript | PASS, exit 0 — checks `frontend-types.txt` |
| E2E no-emit TypeScript | PASS, exit 0 — checks `e2e-types.txt` |
| Scoped ESLint | PASS, exit 0; repeated after final diagnostic/integration-harness edits, also exit 0 |
| `git diff --check` | PASS, exit 0; existing LF/CRLF notices only |

Backend tests transpile complete selected declarations from **current source**, with real installed `HttpsError`, inert trigger factories, a poisoned database and acquisition/admin-bootstrap spies. They do not import stale `functions/lib`, initialize an Admin app or register endpoints. They cover all eight callable callbacks for anonymous/owner/admin, internal helpers, replay-shaped/no-show payloads, runtime/client override attempts, scheduler retries and independent moderation behavior. No DB/transaction/admin/ledger/quota/report/receipt access occurs for disabled handlers. This is callback/helper evidence, not network Functions-emulator or deployed invocation certification.

Rules tests use real SDK rule-enforced synthetic clients for owner/peer/other/admin/anonymous. They cover session/financial denial, fixed provisioning including admin-default enforcement, nonfinancial profile edits, participant reads, legacy slot states and forged markers, availability CRUD/invalid schemas/ownership, and representative chat/request/block/report/discovery behavior. The actual `provisionProfile()` is bundled with only its Firebase DB binding replaced by the rule-enforced emulator client; it creates initial defaults and preserves a synthetic existing Premium plan/23-point balance on repeat invocation. No live initializer is bundled.

### Isolated environment and launcher correction

Local Node runtime: **v26.13.0**; Functions deploy runtime remains configured as Node 22 and was not changed. Type checks use existing compilers; no install or build emission. Generated artifacts remain unchanged; runtime parity with Node 22 remains a future release check.

Successful run: synthetic project `demo-peerswap-stage1-b-…`, emulator `(default)` database, API `127.0.0.1:8487`, WebChannel 8488, WebSocket 9487. Existing pinned Firestore JAR 1.22.0/hash and existing cached host Java were reused; Windows Sandbox was not started. Child environment is rebuilt without host credentials, with disposable home/config/temp and no application initializer. SDK transport guard permits only the loopback emulator HTTP endpoint; **external-attempt records are empty**.

The new Stage 1 launcher reuses the unchanged strict D4.3F listener policy: verified Java PID/parent/executable/invocation/hash, exact loopback fixed listeners plus one owned internal port, stable pre-fixture snapshots and post-test snapshot. Three snapshots and owned-process cleanup passed for the successful run. At `2026-11-17T12:31:38.5972407Z`, remaining owned processes and matching listeners were both empty. Disposable artifacts retained; no unrelated cleanup.

Two earlier runs remain in evidence:

- `2026-11-17T12-23-56-815Z-d2cd7d`: SDK process hit 120-second launcher timeout; no complete result artifact. Not a Rules pass.
- `2026-11-17T12-27-14-929Z-cd3600`: per-case timeout diagnostics retained; only the verified owned SDK test child was stopped after identifying the harness stall. Launcher recorded nonzero termination and cleaned its owned emulator. Not a pass.

The copied launcher originally used synchronous child-test waiting, preventing its event loop from draining Java's verbose expected-denial output. With many denial cases the pipe stalled the emulator. Replaced only the new launcher's test wait with asynchronous spawn/stream draining; listener/transport policies were not widened. The final 177-case run completed normally. Both earlier cleanup records also show no remaining owned processes/listeners. No historical D4 artifact was rewritten to hide the attempts.

## 12. Tests skipped and reasons

- Remote Firebase/Functions/Rules/Scheduler/IAM checks, live data, live auth/accounts and financial probes: prohibited; not attempted.
- Existing full Functions settlement suite and old enabled-lifecycle emulator suite: not run against stale generated code or their now-inapplicable enabled-finance expectations. Current-source containment coverage substitutes for Stage 1 behavior; underlying financial algorithms are retained for later separately approved testing.
- Functions/Admin app/network trigger initialization and real Functions emulator transport: avoided; exact source callbacks/internal entries were tested without credentials/DB acquisition. No network-callable certification claimed.
- Production build/backend prepare-deploy: not required for these hidden backend/adapter changes and would rewrite generated artifacts or exercise release preparation. No-emit checks passed; fresh Node 22 preparation remains a release gate.
- Browser/responsive/keyboard/reduced-motion QA: no UI, styling, navigation, product flags or mock component changed. Existing mock/lifecycle/product-mode unit regressions passed; real-browser/chat production certification remains separate.
- Future enabled settlement, quota-restoration lifecycle, historical reconciliation, Calendar V2 activation and financial correction tests: outside Stage 1; not implemented or claimed passed.

## 13. Known compatibility limitations

1. Old financial/direct-writing clients intentionally receive denial, including admin clients and pending-session deletion. Existing readers retain their policy; disabled operations do not silently succeed.
2. Legacy open/null-partner slots remain read-only because history cannot be established. Only the new availability namespace supports CRUD. This is the safe new-schema foundation allowed by E7, not a migration or permission broadening for historical data.
3. New availability stores timestamps while legacy readers expect ISO strings; create/update adapter handles writes, but an eventual visible real-management feature needs its own bounded read adapter. Kind/cost changes are not metadata updates; future UX must not assume they are editable.
4. Existing plan/quota/balance values are preserved. No automatic reset/restoration, origin-week backfill, historical attestation or marker replacement.
5. Generic moderation retains current support/admin permissions; financial/session commands have no support/admin exception. Existing administrative auth helper and Calendar V2 emulator foundations are unchanged.
6. Current compiled `functions/lib` remains the original prepared artifact and does **not** represent these source edits. Do not run/deploy it as if containment were compiled. Node 22 runtime, release manifests and deployment compatibility remain unverified.

## 14. Remaining deployment verification requirements

Before any separately authorized release: prepare fresh backend outputs under the intended Node 22 toolchain, verify source/output manifest and exact inventory, test supported runtime, revalidate exact named-database release and reviewed Rules candidate, inspect deployed Functions revisions/availability policy and all financial scheduler targets/retries/old instances, and plan drain/rollback/read-back. No remote configuration was inspected or changed here.

Main local Rules must not be published incidentally or substituted for the five-line owner-block candidate. Financial containment and the new availability namespace require their own coordinated review/publication decision. Existing G4/G5 chat consent/block/read-policy blockers remain unresolved; local PASS does not enable chat or public beta.

## 15. Stage 1 verdict

**PASS (LOCAL ONLY).** All identified application backend financial/session mutation entry points are contained locally; schedulers no-op; direct sensitive/admin writes are denied; E7 new availability CRUD is validated and tested; E8 subscription writes/fallback are closed; provisioning, representative chat-first permissions and product/mock sources are preserved. Final checks have zero failures. Earlier harness failures remain explicitly retained, not relabeled.

Production/deployed containment and chat production readiness are **UNVERIFIED**. No remote operations, live writes, deploy, IAM/accounts, production changes, dependency installs, commits or pushes occurred.

## 16. Next action requiring approval

Review this local change and the distinct availability namespace/adapter boundary. Any fresh backend build/release preparation or remote read-only deployment/scheduler verification needs explicit scoped authorization. Stage 2 settlement/ledger implementation requires its own approval and is not started. No deployment, historical migration, financial correction or feature activation is implied by Stage 1 PASS.
