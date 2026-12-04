# Phase 1B — updated implementation roadmap

Date: 2026-11-06. **Audit-only roadmap; stop and await approval.**

The original [Phase 1 audit](CHAT_MVP_ARCHITECTURE_AUDIT.md) and [implementation plan](CHAT_MVP_IMPLEMENTATION_PLAN.md) remain unchanged historical baselines. This roadmap conceptually extends/reorders future implementation for the new one-way learning brief. Read the [learning audit](PHASE_1B_ONE_WAY_LEARNING_AUDIT.md), [economy audit](PHASE_1B_PEERPOINTS_ECONOMY_AUDIT.md) and [target architecture](PHASE_1B_TARGET_ARCHITECTURE.md).

## Executive decision

Keep chat **Option C**, add learning **Option B**: new independent lesson documents referencing persistent accepted Firebase DMs. Use server-only private available/reserved wallets, per-session holds and append-only balanced ledger entries. Preserve legacy records and code. Do not convert weekly quotas into wallet units or route free chat through `createSwapRequest`.

Actual anchors: `src/lib/peerswap.ts:matchScore/rankMatches`, `src/lib/ai-match.functions.ts:calculateMatch`, `MatchCard.tsx`, `RealtimeSessionChat.tsx`, `functions/src/index.ts:createSwapRequest/executeSessionSettlementTransaction/resolveAdminSession/weeklyReset/autoResolveStaleSessions`, `functions/src/calendar.ts:confirmCalendarAttendance`, `firestore.rules`, `src/lib/profile-provisioning.ts`, `src/lib/weekly-points.ts`, `scripts/release-preflight.mjs` and existing unit/rules/browser tests. Proposed functionality below does not currently exist merely because it appears in this plan.

## Approval prerequisites

Before Phase 2: approve chat consent/limits/block/report policy from Phase 1 and the expanded data boundaries. Before funded lessons: additionally approve start handshake, post-start cancellation, no-show/one-sided/abandoned/disputed resolution deadlines, earned-credit expiry, signup/other issuance, legacy liabilities and the single-wallet cutover. The 1-point cost, zero commission, free ordinary chat and mandatory dual completion are already requirements; do not reopen them implicitly through an admin override.

No automatic Phase 2 execution follows this report. No production access, dependency installation, code/rules edit, database write/reset, migration, deployment, commit or push is authorized by the audit.

## Phase 2 — Secure Chat Requests

Implement only after explicit approval. Add server-derived request actors, normalized introductions, canonical pair generation/uniqueness, atomic accept/intro creation, reject/cancel, stable retry IDs, bounded anti-spam and two-way block enforcement. Add strict participant rules/projections and scoped reporting. Keep new write flags off during preparation.

Acceptance gate: direct Firestore writes/guessed IDs/legacy helper paths cannot bypass consent; simultaneous opposite requests resolve one pending request; recipient-only acceptance and exactly one intro; no quotas/balances/sessions touched. Existing pending-session and separate broadcast permission gaps from Phase 1 must have an approved closure/compatibility path before rollout.

## Phase 3 — Private Messaging

Implement Firebase message persistence and bounded listeners/pagination, Unicode plain text, stable retries, truthful sent/read states, incoming-ordinal unread counts and idempotent notification projections. No typing/presence/video/upload features. Account/route cleanup and visibility-aware read behavior are mandatory.

Acceptance gate: two emulator users communicate only after acceptance; outsider and admin-bypass probes fail; background reads do not mark read; no duplicate sends/notifications; ordinary chat remains free and independent of funds/lesson state. Retain historical chat separately, without automatic consent migration or data merging.

## Phase 4 — One-Way Matching and Learning Sessions

Update explainable discovery around offered skill → learner topic, removing reciprocal preference as the core dependency. Reuse current skills/languages, clearly limit claimed availability/reputation/AI. Preserve profile/onboarding lists and real content.

Implement proposal schemas, immutable single-topic/role agreement, participant-scoped session queries and sequential-session coordination referencing accepted DM. **Funded acceptance/activation remains off until Phase 5**: do not launch unpaid lesson promises or placeholder balance handling. No mock wallets or client-controlled financial flags.

Acceptance gate: no reverse teaching requirement; teacher/learner exactly match conversation members; proposal ≠ chat acceptance; version/topic/role tampering rejected; multiple sequential proposals preserve history; old session/video/calendar source and deep links remain compatible under approved strategy.

## Phase 5 — PeerPoints Reservation and Settlement

Implement private wallet partitions, session holds and deterministic reserve/settle/release events. Acceptance atomically reserves 1, both start acknowledgments activate by proposed policy, both completion confirmations settle, and pre-start cancellation releases in full. Implement bounded review/expiry operations only after policies are approved. Do not reuse legacy admin force-payment or stale nontransactional status writes.

Before enabling: approved read-only inventory/reconciliation and one-authority cutover must account for `profiles.peercoins`, legacy swap/calendar/admin debit paths, profile signup issuance, existing ledger provenance and active obligations. No implicit quota conversion, duplicate opening grants, subscription confiscation or historical back-charge.

Acceptance gate: conservation and nonnegative integer balances; one learner point cannot fund two lessons; settled hold cannot refund and released hold cannot settle; teacher receives exactly 1 only after both confirmations; no commission; every economic mutation has its matching ledger/hold state atomically. Migration and deployment require separate authorization even after implementation tests.

## Phase 6 — Chat-Based Learning UI

Integrate request composer, Chats/Requests/Notifications and one-way learning cards within the approved design system. In accepted chat, show a separate topic/role/cost proposal and explicit acceptance/reservation/start/completion states. Provide available versus reserved amounts without exposing peer wallet totals. Explain funding failure, pending confirmation, cancellation/refund, dispute/review and blocked-session recovery in natural Uzbek.

Keep mobile list/room navigation, keyboard submit/focus/error behavior, stable history scroll and accessible dialog dismissal. Hide new MVP video/session affordances through centralized flags only with approved history/active-session compatibility. No continuous ambient motion behind working chat/forms. Optional feedback is independent from committed financial success.

Acceptance gate: UI derives actions from authoritative state; rapid clicks/retries cannot double debit; financial outcome is not misreported when feedback saving fails; blocking stops chat while leaving secure refund/review paths available; no fake metrics or unauthorized capability claims.

## Phase 7 — Security, Regression and E2E Verification

Use isolated loopback emulators and unique per-run fixtures; do not reset Firestore or invoke existing wipe-based suites unchanged. Review test harness side effects first. No real emails/payments/bookings or production financial tests.

Required new coverage:

- Chat request consent, atomic intro, unordered-pair race, stale generation, duplicate retries, rates, block/report privacy and legacy transport isolation.
- Accepted free chat independent of learning acceptance, wallet balance and subscription quota; read/unread races and background visibility behavior.
- One-way matching without reciprocal offer; immutable participant/topic/cost agreement and sequential sessions in one conversation.
- Concurrent one-point reservations across different teachers; reservation retries after lost response; failed transaction leaves no partial agreement/hold.
- Repeated and simultaneous completion, no payout after one confirmation, refund/settlement mutual exclusion, start/cancel and dispute/complete races, invalid/expired proposal states and forged confirmations.
- Insufficient/malformed/fractional/NaN/unsafe balances, unauthorized wallet/ledger/profile writes, earned-credit reuse across peers and no commission.
- Weekly reset/downgrade/cancel with active holds; duplicate opening issuance; legacy/calendar/admin writer cutover; ledger/hold/wallet reconciliation.
- Block/no-show/abandonment/review recovery under approved policy; no automatic admin payout without dual confirmation or unexplained stranded funds.
- Historical session/calendar/message privacy; settlement idempotency, auth/recovery, onboarding, profile persistence and earlier QA fixes.
- Desktop/mobile, keyboard/focus/dialogs, long Uzbek/emoji text, direct refresh/history, logout/account switching, reduced motion, console/request failures and no private cache leakage.

Run applicable root/Functions unit/type/lint checks, production build, emulator rules/callable tests and Playwright/Workers regressions only after safe harness review. Source paths include `functions/test/security_hardening.test.mjs`, `functions/test/stabilization.test.mjs`, `test/weekly-points.test.mjs`, `test/qa-idempotency.test.mjs`, `test/firestore-rules.test.mjs`, `e2e/qa.audit.ts` and existing auth/onboarding/recovery/Workers suites. Add focused tests rather than weakening old assertions. Confirm named database selection, compiled Functions freshness and all existing `release-preflight.mjs` gates. Emulator passes alone are not production verification or deployment approval.

## Migration, release and rollback gates

Preserve the current unrelated working tree and undeployed security fixes. Inventory/export and any backfill are separate authorized operations. Freeze/drain legacy obligations or adapt **all** retained spend writers to the same wallet authority before enabling new reservations. Frontend, Functions, rules and indexes are not atomic deployments; stage feature gates and a reviewed cutover/rollback window accordingly. Keep legacy schedulers restricted to old collections; future wallet jobs must re-read state transactionally.

Rollback may stop new proposals/holds and hide new entry points; it must preserve accepted chat/history and secure settlement/release/review for existing holds. Never delete new data, silently merge histories, restore permissive rules or reactivate an independent legacy balance writer. A financial rollback needs reconciliation, not copying displayed balances. No rollback action is needed for this audit beyond removing its four new documentation files if desired.

## Verification performed in Phase 1B

Executed: read-only source searches/reads of code, rules, tests and configuration; read both historical Phase 1 documents; consulted primary Firebase transaction/isolation/scheduling documentation. All four new reports passed local-link, UTF-8 and trailing-whitespace checks. SHA-256 comparison confirmed both original Phase 1 reports plus `firestore.rules`, `functions/src/index.ts`, `src/lib/peerswap.ts` and `src/lib/weekly-points.ts` were unchanged from the Phase 1B baseline.

Not executed: unit/rules/emulator/browser tests, financial concurrency probes, typecheck, lint, build, production inventory or cloud access. Existing suites contain destructive reset patterns (e.g. `test/firestore-rules.test.mjs` and `test/qa-privacy.test.mjs`), so they were not run. No claim is made that the proposed architecture has passed runtime tests. A documentation-only audit cannot verify live permissions, wallet provenance, index coverage, deployment versions or operational abuse rates.

## Deliverables and stop point

Created only:

1. `docs/PHASE_1B_ONE_WAY_LEARNING_AUDIT.md`
2. `docs/PHASE_1B_PEERPOINTS_ECONOMY_AUDIT.md`
3. `docs/PHASE_1B_TARGET_ARCHITECTURE.md`
4. `docs/PHASE_1B_UPDATED_ROADMAP.md`

The original Phase 1 reports are untouched. **Await explicit approval before Phase 2.** This roadmap is neither a migration execution order to run immediately nor permission to deploy.
