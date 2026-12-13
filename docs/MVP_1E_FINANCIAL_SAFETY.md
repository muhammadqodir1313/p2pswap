# MVP-1E financial entry-point inventory

Source inventory only. No staging/production infrastructure or data was inspected. Frontend unavailability is not server-side disablement. Every existing financial callable below retains its previous authorization and is a public-beta release blocker until an explicitly approved backend availability policy is implemented and verified.

| Exact export, functions/src/index.ts | Effect | Frontend path and current classification |
|---|---|---|
| createSwapRequest | Creates legacy request/session, consumes weekly quota | MatchCard → callCreateSwapRequest in src/lib/functions.ts. Legacy dashboard/matching components retained, inactive under productMode.chatFirst. Reachable through direct frontend wrapper/callable under previous authorization. |
| confirmSessionAttendance | Own attendance and dual-confirmation transfer | SessionReviewModal → callConfirmSessionAttendance. /sessions and related legacy entry routes return MvpUnavailable. Callable remains authorized under old contract. |
| completeSession | Legacy session completion/settlement | callCompleteSession in functions.ts. Excluded session workflow; wrapper and callable remain. |
| confirmCalendarSessionAttendance | Calendar attendance and eventual transfer through calendar.ts | SessionReviewModal → callConfirmCalendarSessionAttendance; /calendar unavailable. Callable remains. Prior timing/provenance findings remain open. |
| adminResolveSession | Administrative settlement or cancellation through resolveAdminSession | /admin retained source → callAdminResolveSession. Route guard unavailable and admin navigation hidden in MVP. Existing privileged callable remains. |
| requestSubscriptionUpgrade | Writes upgrade/pending-payment intent | peerswap.ts → callRequestPlanUpgrade; /subscription unavailable. Existing callable remains; no new payment integration was introduced. |
| cancelSubscription | Changes subscription/plan state | peerswap.ts → callCancelSubscription; excluded subscription route. Callable remains. |
| adminSetUserPlan | Privileged plan override | callAdminSetUserPlan and retained admin management code. Existing admin server authorization remains. |
| weeklyReset | Resets weekly usage counters and week boundary | Scheduler, Monday 00:00 Asia/Tashkent. No active UI route required. Scheduled backend code remains; actual deployed schedule/IAM unknown. |
| autoResolveStaleSessions | Moves stale single-sided sessions into review/reports | Scheduler every two hours. No direct transfer in this path, but affects financial session lifecycle. Actual deployed job unknown. |

Related callable reportUser records complaints/no-show context; it is not a refund or transfer API and must not be blocked indiscriminately with financial actions. resolveAdminSession and executeSessionSettlementTransaction are exported implementation helpers behind the callables, not independent onCall exports. No standalone refund/compensating-transfer callable was found in functions/src. Historical refund data or external operators are UNKNOWN. No remote inventory was authorized.

Legacy src/lib/calendar.ts create/update/book/cancel methods and direct calendar/profile writes retain their Rules. MVP route guards prevent mounting their workflow controls. Rules still govern requests from an independently written client. Existing protected profile fields cannot be written by ordinary clients, as exercised by the dedicated Rules suite. The approved initial 10-point provisioning transaction remains unchanged and is outside the proposed transfer gate.

## Proposed future server-side MVP gate — NOT IMPLEMENTED

1. Obtain product, finance and security approval for which existing sessions and privileged operations may continue. Decide the historical attendance/time/version policy from Phase 3G. Treat scheduler behavior separately from user RPCs.
2. At each of the eight financial onCall exports above, authenticate the caller, then check a server-controlled financial-availability policy before obtaining mutable state or starting a transaction. Never trust a frontend flag, payload field or caller-provided role. Keep existing authorization, ledger identity and idempotency checks inside the original transaction. Do not place a global gate in getDb, which also serves chat/read operations.
3. Disabled policy should fail closed with an Uzbek failed-precondition response, no profile, quota, receipt, ledger or session mutation. Keep history reads and accepted chat independent. Preserve account provisioning and its initial allocation exactly.
4. Scheduler handlers need an independently reviewed skip/continue policy and aggregate operational counters. Do not silently reset quotas during an MVP freeze. No private message bodies or financial secrets belong in logs.
5. Coordinate a maintenance/drain boundary for in-flight transactions and old function instances. A flag read only before a transaction cannot guarantee that an already-running transaction stops at cutover. An immediate transactional kill switch would require a separately approved authoritative control document and transaction design. No such mechanism was added here.
6. Keep historical records, receipts and ledger IDs intact. No backfill, refund, balance rewrite or reclassification. Rollback must preserve authorization and idempotency, use a reviewed previous configuration, and require approval before reopening transfers. A UI-only rollback cannot establish server denial.

Required future emulator tests include missing credentials, ordinary and admin callers while disabled, forged frontend overrides, all eight exports, both schedulers, concurrent gate/transaction changes, in-flight drain, unchanged financial snapshots, retained historical reads, chat still usable, existing provisioning unchanged, and legacy enabled-mode transaction regressions. Approval, implementation and remote verification belong to a subsequent explicitly authorized task.

## Local non-interference evidence

The browser guard records and aborts an attempted call to any of the eight financial exports before execution; successful scenarios require an empty attempt list. Synthetic profile snapshots compare balances, weekly usage and plans across discovery, request creation, acceptance, messaging/read updates and terminal request actions. Per-actor learner/teacher ledger queries remain empty. New network-guard unit coverage does not execute any network request. Existing account provisioning and all financial source files were not edited.

Actual staging/production callable availability, scheduler state, IAM and deployed Rules are UNKNOWN. Public beta remains NO-GO for excluded financial operations until server enforcement is approved and verified. This inventory does not authorize that work.
