# Phase 2 — security verification

Date: 2026-11-06. Local verification only. [Implementation](PHASE_2_IMPLEMENTATION_REPORT.md) and [Phase 3 handoff](PHASE_2_PHASE_3_HANDOFF.md).

## Isolation and execution

New configuration: `firebase.chat-test.json`. Firestore uses loopback 8187, Auth 9197 and Functions 5187, separate from the existing application's 8080/9099 services. Firestore started with `demo-peerswap-chat-local`; each test runner selected a new `demo-peerswap-chat-*` namespace. No `clearFirestore`, database reset, collection deletion or import/export ran. Fixtures use random IDs. Only disposable test profile balances were seeded; real profiles/balances were never read or changed.

The additional HTTP smoke used `demo-peerswap-chat-http`, actual local Auth signup tokens and the Node 22 Functions emulator. Generated disposable passwords/tokens remained in memory and were not printed. It exercised the callable HTTP boundary, not only injected auth contexts. Legacy schedulers were not executed (no Pub/Sub emulator).

## Final results

| Check | Pass | Fail | Skipped | Evidence/meaning |
| --- | ---: | ---: | ---: | --- |
| `test/chat-consent.emulator.mjs` via runner, Node 22 | 22 | 0 | 0 | Real Firestore transactions/rules, exported callable handlers, unique project; final output `test-results/phase2-emulator-final-node22.txt` |
| Existing `functions/test/*.test.mjs`, Node 22 | 47 | 0 | 0 | Actual legacy role/settlement/admin/calendar helper regression and deployment-preparation tests; `phase2-functions-node22.txt` |
| `npm run test:unit` | 28 | 0 | 0 | Auth-error, emulator-guard, onboarding/skill, historical-calendar and weekly quota pure regressions; `phase2-unit.txt` |
| Local Auth + callable HTTP smoke | 7 groups | 0 | 0 | Signup fixtures, unauthenticated denial, request creation, outsider/sender denial, recipient acceptance, retry/exact-one intro, unchanged balances; `phase2-http.txt` |
| Root `npm run typecheck` | pass | 0 | 0 | App and existing E2E TypeScript projects |
| Functions compile/typecheck | pass | 0 | 0 | `tsc -p functions/tsconfig.json`; Node 22 preparation rebuild |
| Focused ESLint / Prettier | pass | 0 | 0 | Changed TypeScript plus new test/config/runner formatting; not whole-repo lint |
| Production `npm run build` | pass | 0 | 0 | Production env guard, Vite/Nitro SSR and prepared frontend artifacts; `phase2-build.txt` |
| Local `verify:deploy` preparation | pass | 0 | 0 | Actual predeploy compilation hook, output hash manifest and Firebase CLI named-database resolution; no deploy/API call |
| Release preflight | **BLOCKED as expected** | — | — | Existing calendar provenance and deployment/maintenance/rollback approval gates preserved; not a failed unit assertion or readiness pass |

Initial 19-test run passed; three further atomicity/report/target checks increased the final suite to 22, which passed again under Node 22. An initial HTTP harness import-resolution error was corrected by resolving the already installed Admin SDK from the Functions package; no dependency was installed. Do not add repeated runs to the test count. Browser tests/whole-repo lint/production verification were not executed and are **not** included as skipped tests in the runner counts.

## Assertions covered

- Unauthenticated, self, missing/demo/inactive target/actor, forged-field, invalid ID/text attempts fail. Shared normalization preserves Unicode emoji/internal whitespace and rejects malformed UTF-16/overlength/blank input.
- Canonical identity is symmetric and unambiguous. Opposite-direction concurrent requests create one pending record, not automatic consent. Same action/payload retry is stable; changed payload fails.
- Sender cannot accept/reject; recipient cannot sender-cancel; outsider cannot mutate. Cancelled old generation cannot accept a new request. Concurrent accept/reject/cancel produces one terminal winner.
- Repeated/concurrent acceptance yields one conversation and one sequence-1 intro with original sender/submission time. A deliberately thrown intro write aborts all acceptance writes; no partial accepted request/conversation exists afterward.
- Five new requests pass, sixth fails, seven simultaneous different-target attempts allow only five, cancellation does not restore quota. Rejection cooldown applies both ways and expires after server-clock 24h; old timestamps fall out of rolling window.
- Block in either direction cancels pending, prevents create/accept, own unblock cannot clear peer block, no pending resurrection, accepted history remains readable. Block/accept race ends blocked regardless of winning prior consent. After full unblock the same accepted conversation resolves.
- Request introduction privacy, pending-conversation denial, accepted participant-only reads, outsider/admin-denied private reads, direct authoritative create/update/delete denial, server-only controls/limiters/receipts, private owner projections, bounded queries and global/group-query denials.
- Notification acknowledgment is self-only/retry-safe and does not accept a request. Request report membership/idempotency/private reads are enforced; direct legacy reporting cannot forge the new trusted evidence fields. Report timestamp remains compatible with existing admin rendering.
- Chat create/accept leaves profile balances and both weekly counters unchanged, with no swap/learning/calendar/ledger records created. Existing profile-economy mutation, outsider session and personal-calendar denials remain intact.

Expected permission-denied SDK diagnostics appear during negative rules assertions; they are not application console regressions. Some pre-existing profile-rule denial diagnostics include missing admin claims/expression-budget evaluation; those tests assert denial and no profile rules were rewritten in this phase.

## Database target and gate

Production rules configuration remains the existing explicit named target. `getChatDb` rejects any non-emulator configured target other than the expected named database and has no catch-to-default fallback. The disposable emulator intentionally uses its default demo database. Tests check the resolver against `firebase-applet-config.json`; offline deployment preparation additionally verifies actual CLI named-target resolution. No production database call was made to prove deployment state.

Every new callable denies before obtaining a database handle unless all emulator-only gate conditions hold. There is no production-enable environment option. Tests also verify a flag alone or remote emulator host cannot enable writes. No client feature state grants authority. Phase 3 must preserve this gate until a separately approved compatibility/security rollout.

## Known gaps / release blockers

1. Legacy pending session/calendar message permissions and independent Supabase channels can bypass **global** consent/block policy. No global-block claim is made. Trusted legacy pair mapping and channel/old-client cutover remain necessary before rollout.
2. General private message sending, read/unread receipts, pagination, conversation reporting and rendered Chats UI are not implemented by design. Phase 3 must check pair blocks transactionally on every new ordinary message write; direct client writes must remain denied.
3. Receipt retention, total API/cost abuse controls and operational alerting need production review. Limiter state is bounded, but operation receipts persist without TTL. App Check, quotas and retention are not silently activated here.
4. Production rules/Functions/index/channel deployment versions, historical records and financial reconciliation remain unverified. Existing release-preflight blockers remain.
5. Browser auth/recovery/onboarding and live third-party services were not retested end to end. Existing pure/helper regressions passed; local Auth token verification is not proof of production authentication or full UI behavior.

No deployment, migration, remote access, real recovery email, real financial transaction, commit or push occurred. No production readiness claim follows from these emulator results.

Final delivery checks also passed under the installed Node 24 frontend runtime (production env guard, Vite/Nitro build and dist preparation). Documentation UTF-8/local-link checks and changed-file whitespace checks passed. Original Phase 1 report fingerprints matched their baseline. The task-owned 8187/9197/5187 emulator processes were stopped after verification; the application's pre-existing 8080/9099 listeners remained running.
