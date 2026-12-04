# Calendar 2.0 — B2.1 Secure Backend Foundation

Date: 2026-11-15. Scope: local implementation and disposable emulator verification.

## 1. Executive summary

Implemented isolated, typed Calendar V2 contracts, authorization/validation helpers, transaction primitives, reservations, operation receipts, limits, private notifications and an outbox processor. Added client-deny mutation Rules and narrowly scoped read permissions. No Calendar callable, trigger or scheduler was registered. The existing frontend still uses its local adapter.

Final applicable runs: **357 passing tests, 2 failing existing tests** across five suites/runs. The two failures reproduce against the exact pre-B2.1 Rules; neither is a new V2 regression. All **56 new tests** pass (31 unit, 25 emulator). Full-repository lint is not green; scoped lint is green. Production remains **NO-GO**.

## 2. Initial Git and Firebase environment state

- Branch: `fix/stage-3-2-stabilization`; HEAD: `f3c49b2`. No commit created.
- Initial status contained 243 entries; 543 files were inventoried and hashed before implementation. Existing Stage 3.x, landing and Calendar F1–F6 work was preserved.
- B1 decisions were supplied in the conversation; no standalone B1 report was found. Existing frontend audit: `docs/CALENDAR_2_0_F6_QA_REPORT.md`.
- Checked-in Firebase configuration explicitly selects the named database in `firebase-applet-config.json`; `firebase.json` and `.firebaserc` agree. Local CLI configuration resolution was verified without a deployment or Firebase API call.
- Actual database hosting, production IAM, deployed Rules/indexes and live records were not inspected or certified.
- Node 22.23.4 was used for backend compilation/tests and offline predeploy verification; Node 24.22.2 for frontend tooling, root units and emulator CLI. Java 25 and cached Firestore Emulator 1.22.0 were available. No dependencies were added.
- Tests/builds needing generated output ran in `C:/Users/farho/AppData/Local/Temp/peerswap-b21-ljhtzq7b`, using existing dependency directories. No `.env` file was copied. Existing workspace `functions/lib` artifacts were preserved.
- Emulator writes used synthetic records in disposable `demo-*` projects on loopback only. No production/staging access, migration, deployment, reset of existing demo data, commit or push occurred.

## 3. Exact files created or modified

Created:

1. `functions/src/calendar-v2/contracts.ts`
2. `functions/src/calendar-v2/validation.ts`
3. `functions/src/calendar-v2/access.ts`
4. `functions/src/calendar-v2/transactions.ts`
5. `functions/src/calendar-v2/reservations.ts`
6. `functions/src/calendar-v2/notifications.ts`
7. `functions/src/calendar-v2/policy.ts`
8. `functions/test/calendar-v2-foundation.test.mjs`
9. `test/calendar-v2-foundation.emulator.mjs`
10. `docs/CALENDAR_2_0_B2_1_REPORT.md`

Modified:

- `firestore.rules`: additive V2 Rules/helpers only.
- `firestore.indexes.json`: four collection-scoped participant query indexes; previous two Chat indexes retained. Formatting normalized.

Hash comparison against the initial 543-file inventory found changes only in those two existing files. Removing the V2 Rules additions reproduces the initial Rules file byte-for-byte. Frontend, backend entrypoint, financial logic, Chat implementation, manifests, Firebase configuration and workspace compiled backend artifacts were unchanged.

## 4. Final Firestore schema and collection paths

All authoritative identities are server supplied. Times use Firestore `Timestamp` in UTC; display remains the existing Asia/Tashkent frontend behavior. No V2 data is derived from legacy Calendar records.

| Path                                                  | Contract / ownership                                                                             | Client access                             |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ----------------------------------------- |
| `calendar_v2_slots/{slotId}`                          | Teacher, skill, interval, capacity 1, current booking pointer                                    | Teacher read only                         |
| `calendar_v2_discovery/{slotId}`                      | Explicit sanitized open-slot projection                                                          | Authenticated, unblocked GET; LIST closed |
| `calendar_v2_bookings/{bookingId}`                    | Teacher/learner, sorted participant IDs, slot, interval, confirmations/reports, proposal pointer | Participants read only                    |
| `calendar_v2_proposals/{proposalId}`                  | Booking/participants, proposer/recipient, original/proposed interval, expiry                     | Participants read only                    |
| `calendar_v2_confirmations/{confirmationId}`          | Booking/generation/schedule revision, confirming participant/time                                | Participants read only                    |
| `calendar_v2_no_show_reports/{reportId}`              | Booking/generation/schedule revision, reporter/reported/time                                     | Participants read only                    |
| `calendar_v2_reservations/{hash(uid, UTC-day)}`       | Versioned per-user day document containing interval reservations                                 | Denied                                    |
| `calendar_v2_outbox/{eventKey}`                       | Stable event identity, derived recipients, processing state                                      | Denied                                    |
| `calendar_v2_reminder_jobs/{jobId}`                   | Future due time, booking generation/schedule, processing state                                   | Denied                                    |
| `profiles/{uid}/calendar_v2_notifications/{noticeId}` | Owner Calendar notice, event reference, independent `readAt`                                     | Owner read only                           |
| `profiles/{uid}/calendar_v2_operations/{receiptKey}`  | Owner/operation/request identity, payload hash, original result                                  | Denied                                    |
| `profiles/{uid}/calendar_v2_limits/{limitId}`         | Authoritative open-slot index or rolling mutation timestamps                                     | Denied                                    |

`schemaVersion: 2` identifies V2. Mutable domain records carry `generation`, `revision`, and `scheduleRevision` separately: generation distinguishes replacement lifecycles, revision changes on mutation, schedule revision identifies the agreed interval. Immutable confirmations/reports identify the exact generation/schedule instead of carrying an unrelated mutable revision.

State vocabulary:

- Slot: `open`, `booked`, `archived`.
- Booking: `booked`, `completed`, `cancelled`.
- Proposal: `pending`, `accepted`, `rejected`, `expired`.
- Outbox/reminder: `pending`, `processed`, `suppressed`.

These are contracts, not implemented lifecycle endpoints. Future wrappers must enforce valid transitions and atomically update canonical records, projections, reservations, pointers, limits, receipts and outbox. There is no generic client-supplied status mutation.

## 5. Cloud Functions foundation implemented

The new directory is not imported by `functions/src/index.ts`; no unfinished endpoint is exposed.

- `context`: derives UID from trusted callable authentication and time from the server clock. Future production wrappers must use Firebase's verified callable context; tests use synthetic contexts, not live token verification.
- `eligibleProfile` / `teachableSkill`: active, non-demo profile; completed onboarding for creation/booking; exact membership in the actual profile's `teach` skills. Email verification is deliberately not required.
- `requireContact`: reads the canonical Chat pair and both owner block projections in the transaction. Either direction blocks discovery/new booking; existing bookings are not canceled or hidden by this helper.
- `participant` / `recipient`: role and generation/schedule checks; no implicit admin bypass.
- `requestInput`: exact per-operation field whitelist, canonical UTC timestamps, bounded strings, positive revisions, ASCII IDs and request IDs. Actor, recipient, server time and financial fields cannot be submitted as extra input.
- `runFoundationTransaction`: gated trusted emulator harness, not a booking workflow. Owner-scoped receipt key and canonical validated payload hash return the original result on a matching retry; conflicting reuse fails. Eligibility is rechecked on replay. Receipt/domain writes/limits commit atomically. Results must be bounded plain JSON.
- `prepareRateLimit`: shared authoritative per-user bucket for book/cancel/propose/accept/reject; maximum 10 accepted mutations in `(now − 60 seconds, now]`. Exact expiry frees capacity. Replays and failed transactions do not charge it.
- `prepareOpenSlots`: authoritative per-owner index prevents concurrent count races; max20 future open slots. Creation/rescheduling validates the whole interval inside `(serverNow, serverNow + 7 days]`.
- `beforeCutoff`: exactly 15 minutes before start is allowed; one millisecond later is rejected. Future booking/cancellation wrappers must call it against the canonical interval inside their transaction.
- `requireNoActiveProposal`: validates the booking's pointed proposal. Future mutations must read and update the parent pointer in the same transaction. A standalone helper call is not a lock.
- Structured `HttpsError` codes and safe reason identifiers; no credentials or private document dumps.

Existing frontend duration/description/buffer conventions are retained: integer15–120 minute lessons, 280-character description, five-minute separation. Proposal expiry helper preserves min(now + six hours, original start).

The harness and outbox processor require an explicit enable flag, a dedicated `demo-peerswap-calendar-v2-*` project, loopback emulator host, and matching actual Firestore project/database. Supplying a production configuration fails closed. Production wrapper design/activation remains future work.

## 6. Reservation concurrency guarantees

Each reservation occupies **[start, end + five minutes)**. Exactly five minutes between lessons is allowed. The five-minute buffer is added once per occupied interval; it is not doubled.

Every occupied UTC day, including a day touched only by the trailing buffer, maps to one deterministic per-user document. The primitive reads all old/new day documents, including nonexistent ones, before returning staged writes. Teacher and learner reservations must be submitted together in one transaction. Competing requests sharing either person's time necessarily read/write at least one identical day document. Firestore detects that contention; retries see the winner's reservation and reject overlap. No range-query absence or count query is used as a concurrency lock.

`prepareReservations` checks existing interval consistency, duplicates, ownership/day identity and revision bounds. Releases require the exact resource/generation/revision/schedule/interval. Same-identity replacement must increase revision and cannot rewind schedule revision. Cross-day moves read old and destination days before writing; conflicts roll back both sides.

Published availability reserves its teacher. A future booking transaction must replace that teacher slot hold with its booking hold and acquire the learner hold atomically. Cancellation and rescheduling must apply their corresponding release/acquire plans atomically. Tests cover these primitives with synthetic records; no full domain workflow was implemented.

Guarantee boundaries: **all writers must use this protocol**, no bypassing Admin writers, and legacy commitments are not included automatically. Different participants/keys do not accidentally share reservations. The per-day128-entry bound fails closed. Load/contention cost and long-term pruning require later operational testing; there is no pruning job in B2.1.

## 7. Security Rules changes

- All V2 authoritative writes denied to clients, including clients with admin claims.
- Canonical slots are teacher-only; bookings/proposals/confirmations/reports participant-only. Bounded LIST requires limit <=50 and provable matching filters.
- Discovery is an explicit allowlist with schema, types, sizes, interval/revision constraints and canonical/projection bidirectional block checks. Extra private fields make the document unreadable.
- Direct discovery LIST is deliberately denied: Rules cannot filter blocked teachers out of arbitrary results. B2.2 needs an authenticated server pagination/filtering adapter before discovery can become operational.
- Owner notification reads require version2, source `calendar-v2` and matching recipient. Writes remain server-only.
- Reservations, receipts, limits, outbox and reminder records are inaccessible. No recursive collection-group grant was added; unscoped group queries are tested denied.
- Four COLLECTION indexes support `schemaVersion == 2` plus `participantIds array-contains uid`. Participant LIST must also supply limit<=50. Owner notice queries must constrain schema/source/recipient; slot queries constrain schema/teacher. Ordered feeds may need additional reviewed indexes once implemented.
- Emulator success does not prove deployed index readiness, IAM or production Rules installation. Existing Chat/Profile/economy/legacy permissions were not broadened.

## 8. Notification/outbox architecture

`outboxIntent` derives recipients from the authoritative booking and actor. Event keys include booking, generation, schedule revision, event type, proposal/actor and reminder schedule identity. `prepareOutbox` stages event creation in the domain transaction.

`processOutbox` is an explicitly invoked emulator worker. One transaction validates event/canonical booking, checks proposal authority where applicable, suppresses obsolete generation/schedule/reminder events, creates missing owner notices and marks the event processed. Concurrent deliveries converge; existing notice/read state is preserved. This is idempotent materialization, not a claim of exactly-once transport.

`prepareNoticeRead` operates only on the caller's Calendar path and preserves the first `readAt`. Existing Chat notifications/cursors are untouched. Reminder contracts and stale-window checks exist; the five-minute polling scheduler is **not registered**. History classification is a pure helper: visible under90 days, archived thereafter, deletion-eligible after12 calendar months unless held; leap-day dates are clamped. No archive/delete job or automatic deletion exists.

## 9. Legacy Calendar isolation findings

Legacy `calendar_slots`, swap/session callables and PeerPoint ledger paths remain unchanged. In particular, legacy attendance/admin completion can still invoke financial settlement. V2 neither imports those settlement helpers nor routes data through them; only the existing pure hash/key utility is reused.

The current legacy regression suite explicitly captures existing policy gaps: future/requested sessions can settle, and a contradictory preexisting ledger can be treated as already settled. Passing those characterization tests is not a claim that those behaviors are safe for public release. B2.1 does not remediate unrelated financial logic or activate it.

Later retirement checklist, before any V2 activation:

1. Inventory legacy frontend writers, callable availability, scheduled jobs and session/realtime dependencies; do not assume hidden UI disables a backend.
2. Decide whether outstanding legacy commitments are drained or otherwise isolated before V2 booking. Fresh V2 data alone cannot prevent a cross-system schedule conflict. No migration is approved here.
3. Approve an explicit legacy write/financial availability policy; gate old mutation paths before switching users. Preserve authorized history/support reads and ledger evidence.
4. Integrate/test one V2 writer protocol for every operation and the filtered discovery adapter. Verify no direct/Admin bypass and no implicit legacy fallback.
5. Certify coordinated Rules/indexes/backend/frontend rollout and rollback against an isolated release environment. Install required indexes and await readiness before enabling dependent queries.
6. Keep schedulers/real-time adapters disabled until separately tested and approved. Retain backups and retention holds before any later deletion decision.

## 10. Tests executed and results

Commands below ran with the Node versions in section2. Output-producing build/test commands used the isolated copy; typechecks/scoped lint also ran against the working tree without emitted files. Paths in commands are relative to the applicable repository copy.

| Check / exact command                                                                                                                                                                                            | Final result                                                                                                         |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Node24 `node node_modules/typescript/bin/tsc --noEmit --incremental false`                                                                                                                                       | PASS, zero errors                                                                                                    |
| Node24 `node node_modules/typescript/bin/tsc --noEmit --incremental false -p e2e/tsconfig.json`                                                                                                                  | PASS, zero errors                                                                                                    |
| Node22 `node functions/node_modules/typescript/bin/tsc --noEmit -p functions/tsconfig.json`                                                                                                                      | PASS, zero errors                                                                                                    |
| Node22 `npm --prefix functions test` (existing pretest compiles source); final fresh-output rerun `node --test test/*.test.mjs` from functions                                                                   | 79 passed, 0 failed; includes31 new tests                                                                            |
| Node24 `node --experimental-strip-types --test test/weekly-points.test.mjs test/*.unit.test.mjs`                                                                                                                 | 174 passed, 0 failed                                                                                                 |
| Node24 `node --test test/calendar-v2-foundation.emulator.mjs` under Firestore Emulator                                                                                                                           | 25 passed, 0 failed                                                                                                  |
| Node24 `node --test test/chat-consent.emulator.mjs` under Firestore Emulator, final Rules                                                                                                                        | 54 passed, 0 failed                                                                                                  |
| Node24 `node --experimental-strip-types --test --test-concurrency=1 test/firestore-rules.test.mjs test/onboarding-rules.test.mjs test/qa-privacy.test.mjs test/qa-idempotency.test.mjs` under Firestore Emulator | 25 passed, 2 failed; same failures against initial Rules                                                             |
| `node node_modules/eslint/bin/eslint.js functions/src/calendar-v2 functions/test/calendar-v2-foundation.test.mjs test/calendar-v2-foundation.emulator.mjs`                                                       | PASS, zero findings                                                                                                  |
| `node node_modules/prettier/bin/prettier.cjs --check functions/src/calendar-v2 functions/test/calendar-v2-foundation.test.mjs test/calendar-v2-foundation.emulator.mjs firestore.indexes.json`                   | PASS                                                                                                                 |
| `node node_modules/eslint/bin/eslint.js . --format json` on actual workspace                                                                                                                                     | FAIL:253 errors,12 warnings in preexisting files; no new-module findings                                             |
| Node24 `npm run build` with `PEERSWAP_WORKERS_CERTIFICATION=local`                                                                                                                                               | PASS; SSR prerender and Workers artifacts produced locally                                                           |
| Node22 `node scripts/verify-deploy-preparation.mjs`                                                                                                                                                              | PASS; actual predeploy hook compiled/verified32 backend artifacts; named target resolved offline; no deploy/API call |

Emulator launch commands, each against a fresh disposable runtime, no import/export/persistent data:

```text
node node_modules/firebase-tools/lib/bin/firebase.js emulators:exec --config firebase.chat-test.json --project demo-peerswap-calendar-v2-final-<unique> --only firestore "node b21-emulator-verification.mjs"
node node_modules/firebase-tools/lib/bin/firebase.js emulators:exec --config firebase.chat-test.json --project demo-peerswap-chat-b21-final --only firestore "node --test test/chat-consent.emulator.mjs"
node node_modules/firebase-tools/lib/bin/firebase.js emulators:exec --config firebase.test.json --project demo-peerswap --only firestore "node --experimental-strip-types --test --test-concurrency=1 test/firestore-rules.test.mjs test/onboarding-rules.test.mjs test/qa-privacy.test.mjs test/qa-idempotency.test.mjs"
```

The first temporary harness invoked the25-test V2 suite, then an existing Chat runner. That runner changed `GCLOUD_PROJECT` without updating inherited `FIREBASE_CONFIG`, causing backend/client project divergence (43/54 Chat tests passed). This was a test-launch error, not fixed by weakening Rules: the final dedicated Chat run above sets matching `GCLOUD_PROJECT`, `GOOGLE_CLOUD_PROJECT`, and `FIREBASE_CONFIG` and passes54/54. The pre-B2.1 Rules comparison also passes54/54. The temporary harness is not a repository file; run V2 standalone using `"node --test test/calendar-v2-foundation.emulator.mjs"` for reproducibility.

Other emulator variables: Firestore host `127.0.0.1:8187` for V2/Chat or `127.0.0.1:8080` for general Rules; database `(default)` except the explicitly isolated named-database test; blank credential-file environment, `CI=true`, local Java path. V2 test additionally requires its dedicated demo project prefix and enables its emulator-only foundation flag. Named-database tests apply Rules to a synthetic named instance under the demo project, never to the configured live project.

The two independently reproduced existing failures are `test/firestore-rules.test.mjs:269` (legacy Calendar realtime messages) and `:295` (named-database legacy message test). Fixtures expect message creation in `requested` state; current legacy Rules require `confirmed`/`in_progress` and valid contact profiles. Expectations/fixtures need separate maintenance; the access restriction was preserved. Baseline comparison:27 tests,25 pass,2 fail; final Rules: identical counts and failures.

Full-lint errors are in existing `e2e/recovery.browser.cjs`, `redact-auth-links.cjs`, `scroll-recording.cjs`, `scroll-reveals.browser.cjs` and five scripts in `e2e/artifacts/modernization` / `e2e/artifacts/scroll`. Their hashes are unchanged. No unrelated lint cleanup was performed.

New coverage includes auth/onboarding/skill, unverified email eligibility, both block directions, malformed inputs, exact cutoffs/horizons, concurrent slot/rate limits, concurrent idempotency, shared-teacher and shared-learner collisions across different counterparties, UTC midnight/buffer boundaries, failed-commit rollback, stale release/move conflicts, proposal contention, private Rules/group queries, notification/read isolation, stale reminders, named database/project gates and unchanged synthetic financial/legacy/Chat records.

Not executed: browser E2E, live Auth token/callable HTTP verification, Functions trigger delivery, real scheduler execution, production index/IAM validation, or sustained load testing. No new browser behavior/endpoints exist in B2.1. These checks remain required when the real backend adapter and endpoints are implemented.

## 11. Remaining risks and blockers

1. No complete lifecycle endpoints or production adapter; helpers must be composed correctly in future transactions. Low-level preparation functions are trusted server interfaces, not independently safe public APIs.
2. Discovery LIST is closed until a block-aware authenticated server read adapter exists. No public discovery promise is made.
3. No registered outbox delivery/retry or reminder/retention scheduler. Operational retries, observability, pruning, retention exceptions and incident procedures remain to be designed/certified.
4. V2 reservations exclude legacy commitments. Activation requires a reviewed cutover/legacy availability policy; do not claim cross-system conflict prevention.
5. Local Rules mocks verify authorization logic, not real token verification, deployed IAM/indexes or production readiness. Future onCall wrappers must preserve SDK auth verification and server-selected named database routing.
6. Existing broad Rules suite and repository lint are not fully green. Existing legacy financial policy gaps remain out of scope and unresolved.
7. Reservation contention/day capacity, hot-owner limits and outbox volume need load testing. No unapproved production policy or retention job was invented.

## 12. B2.2 readiness assessment

The foundation is ready for a narrowly scoped next implementation phase with these gates retained. B2.2 should implement authenticated discovery plus the first reviewed lifecycle transaction(s), adding callable/emulator tests that prove all required authorization, cutoff, revision, reservation, slot-count, rate, receipt and outbox plans compose atomically. Define the legacy cutover policy before any real backend adapter activation. Maintain the existing UI/local adapter until the new integration is explicitly authorized.

Do not simply remove the emulator gate or export the generic transaction harness as a callable. Production entrypoints need purpose-specific verified wrappers, correct project/database routing, integration tests and a separate release decision.

## 13. Explicit verdict

**CONDITIONAL GO for B2.2 local backend implementation. NO-GO for production/public activation.**

The isolated B2.1 foundation and all new tests pass. Existing failures and production evidence gaps are documented; no legacy permissions were weakened to obtain green results. No deployment, migration, frontend integration, financial change, commit or push was performed.
