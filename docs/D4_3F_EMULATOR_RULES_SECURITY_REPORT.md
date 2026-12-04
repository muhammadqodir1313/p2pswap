# D4.3F — Controlled Emulator Listener Exception & Firestore Rules Security Report

Date: 2026-11-17 (Asia/Tashkent)

**D4.3F PASSED — LOCAL SECURITY TESTS VERIFIED**

## 1. Executive summary

The approved single internal gRPC listener exception is implemented exclusively in a new D4.3F launcher and policy module. Both sequential emulator launches independently passed process/JAR verification, two stable pre-fixture listener snapshots and a third post-test snapshot. Cleanup was verified before starting the next variant.

The archived baseline and unchanged minimal candidate each passed **42 Rules cases and four real application-helper/data integration cases**. Expected baseline owner-block denials were verified as `permission-denied`, not counted as failures. The candidate allows the intended bounded owner reads while retaining outsider/admin-other-owner denial and direct-write denial.

The actual `ownBlockedPeers()` helper returned an empty owner result and the expected 41 blocked UIDs from 121 documents. Its cross-user request propagated `permission-denied`. Partner/Discovery data dependencies settled against the candidate and the existing filter excluded a blocked synthetic profile. This is SDK-level integration evidence, not browser or public-beta certification.

No remote Firebase operations, deployment, live writes/accounts, IAM changes, chat enablement, Cloud Functions changes, commits, pushes or Sandbox operations occurred. Public Beta remains NO-GO pending separate release requirements and approvals.

## 2. Scope and preserved boundaries

Authorization is the user's D4.3F attachment: one dynamically discovered internal listener, directly owned by the verified emulator Java PID, bound exactly to `127.0.0.1`, plus local synthetic baseline/candidate Rules tests. It is not a range allowance or a change to other D4 workflows.

The main rules, candidate rules, Firebase configuration, live application initialization, existing D4 guards, D4.3D/E launchers and all prior evidence were preserved. The archived policy was not re-read remotely and is not presented as proof of today's active release.

## 3. Files changed

Existing file modified:

- `test/d43d-rules.emulator.mjs`: added populated `limit(1)` and three chat parity cases, per-case expected/actual SDK evidence, project/database assertions, a blocked synthetic directory profile, and verification through the existing Discovery filter. No application behavior changed.

New source/test files:

- `scripts/d43f-emulator.mjs`: separate F-only orchestration, preflight, sequential launches, guarded SDK execution and cleanup.
- `scripts/d43f-listener-policy.mjs`: strict four-listener policy, process/invocation inspection and verified owned-descendant cleanup.
- `test/d43f-listeners.unit.test.mjs`: 20 focused listener acceptance/rejection cases.
- `docs/D4_3F_EMULATOR_RULES_SECURITY_REPORT.md`: this report.

New evidence is confined to `docs/evidence/d43f/2026-11-17T04-33-36-703Z-365795/`; the evidence files are listed below. No dependencies were installed, removed or upgraded.

Final SHA-256 comparison covered 606 pre-existing repository inventory files: the authorized test-harness file changed, the other 605 were unchanged, and none was removed. Prior-stage evidence and unrelated working-tree changes were preserved.

## 4. Emulator environment and preflight

| Item | Verified value |
| --- | --- |
| Firestore emulator | Cached JAR `1.22.0` |
| JAR SHA-256 | `9b6498b7f62714d67f48f59b3818883cd682dbcd46b9f59511de81c97bb5166c` |
| Java executable SHA-256 | `b92c103456881317af7ac5a87acaa4f90cb8278380dc6ec6b7af15c91c664ea3` |
| Node | Existing local Node 24.22.2 executable used in D4.3D/E |
| Java | Existing OpenJDK 25.0.4 runtime |
| Database | Emulator `(default)` only |
| API / WebChannel / WebSocket | `127.0.0.1:8487`, `127.0.0.1:8488`, `127.0.0.1:9487` |
| Baseline project | `demo-peerswap-d43d-b-1681165b` |
| Candidate project | `demo-peerswap-d43d-c-1681165b` |
| Disposable workspace | `C:\Users\farho\AppData\Local\Temp\peerswap-d43f-C0Pge1` |

The prepared suite's demo-only project naming contract was preserved. The distinct b/c projects ran sequentially under the dedicated F launcher. No real project ID or named database was passed to Java or SDK clients.

Exact executable paths and sanitized arguments are recorded in `environment.json`. Java was read/executed from the existing prepared tool directory used in D4.3E; no Sandbox was started or changed. The launcher resolves both explicit runtime paths, pins the JAR, records/pins Java's hash, and compares the executing process's executable and full argument vector against the expected invocation.

Both invocations use `--host 127.0.0.1 --port 8487 --webchannel_port 8488 --websocket_port 9487`, their own demo project, single-project mode with errors enabled, and an integrity-checked disposable policy copy. No Functions endpoint, import/export option, Java agent or live credential argument is included.

The parent rejects unexpected Firebase/Firestore/Google/CloudSDK/D4/chat environment overrides by name. Child environments are rebuilt from minimal Windows necessities, explicit runtime paths and disposable home/config/temp directories, plus loopback emulator settings. Host credential environment values are not inherited or recorded. SDK transport guards retain the existing API-only loopback allowlist; they were not widened to the internal port. No live Admin SDK is initialized.

Preflight rechecks protected file hashes before each launch and before fixture execution. It includes the existing D4 QA scripts, main Firebase configuration/initialization and D4.3D/E guards. All original three policy hashes matched:

| Policy | SHA-256 |
| --- | --- |
| Archived deployed baseline | `9dc33a89c183f579411e7059d37d3d2dfe803f6818d27e4e438d84a9d206f5a5` |
| Minimal candidate | `3770c23c8d265d48c9dc099791999278bb6893f7515ab02061488512a6103fa9` |
| Main `firestore.rules` | `bc6ba75b541ff906b4da73b601b2d1e6437678bd8dd0799fd353aaf7c32192e6` |

`prepareCandidate()` reconstructed the existing candidate only in memory and verified exact equality and inverse byte preservation. Neither candidate nor baseline was regenerated on disk. The only candidate difference remains the five-line nested owner-only bounded read rule; unrelated policy bytes remain identical.

## 5. Listener exception implementation and evidence

The F-only policy requires exactly four `Listen` sockets: one each on 8487, 8488 and 9487, plus exactly one distinct dynamically discovered port. Every socket must bind exactly `127.0.0.1` and belong directly to the spawned Java PID. Descendant sockets, IPv6 loopback, wildcard binds, foreign owners, duplicate/missing ports and extra sockets are rejected.

Process checks require the spawned PID, expected Node parent PID, `java.exe`, matching executable path/hash and full startup arguments, a creation time within the spawn window (one-second measurement tolerance), same-user ownership for the process subtree and valid descendant lineage. The root creation time and accepted port set must remain identical across snapshots.

Each sanitized process/socket snapshot is persisted **before** assertions. A first-snapshot failure prevents further testing. A stable pair is required before fixtures, and a third snapshot verifies the same set after tests. No additional port is accepted merely because it falls in an ephemeral range.

| Variant | Java PID | Parent PID | Descendant (no sockets) | Internal port | Three successful snapshots, UTC |
| --- | --- | --- | --- | --- | --- |
| Baseline | 4656 | 21476 | `conhost.exe` 14224 | **58421** | 04:33:41.0654213 / 04:33:43.9500802 / 04:33:50.0310015 |
| Candidate | 24344 | 21476 | `conhost.exe` 7836 | **58437** | 04:33:56.5420255 / 04:33:59.4018848 / 04:34:05.2992765 |

Every observed listener in all six snapshots was `127.0.0.1`, `Listen`, directly owned by the corresponding verified Java PID. Both fixed listener sets were complete. Both Java executable/argument checks and all ownership checks passed. Both JAR hashes matched at all checkpoints. The internal port was discovered independently per launch, not reused or hard-coded.

Correlation is based on the pinned implementation inspected in D4.3E (`GrpcServer.start()` binds its internal gRPC server to port zero and its proxy to the configured port), exact JVM invocation, process identity and the strict four-socket shape. It is not protocol-level attestation of that socket and does not prove process-wide network isolation. No request to the internal port was needed or made by SDK tests. Snapshots prove the observed checkpoints, not continuous absence of transient sockets or outbound traffic.

On failure, the launcher records the condition, stops its owned Java child through the ChildProcess handle, stops only recorded same-owner descendants whose PID/parent/creation timestamp still match, verifies no owned processes/listeners remain, and exits nonzero. It never retries under a wider policy. Both actual runs succeeded; synthetic policy rejection cases were tested separately.

## 6. Guard regression results

**20/20 focused unit tests passed**, included in the 220-test root total. These exercise the pure admission policy with constructed process/socket snapshots; actual Windows inspection is separately evidenced by the two emulator launches.

- Accepted: complete verified stable three-fixed-plus-one-internal contract.
- Rejected: missing fixed socket, two extra sockets, IPv4/IPv6 wildcard, IPv6 loopback, non-loopback address, wrong Java PID, wrong parent, wrong executable, wrong invocation, stale creation time, unknown owner, wrong JAR hash, changed Java hash, descendant listener, foreign listener, wrong socket state, changing internal port between individually valid snapshots, and missing stability snapshot.

No skipped case is counted as passed.

## 7. Baseline versus candidate Rules results

**42/42 Rules assertions passed per variant**. Both exact policies compiled/loaded through `initializeTestEnvironment()` against the local emulator before synthetic seeding. Fixtures were identical for both projects. Only fixture setup used the emulator test library's rules-disabled context; all tested authorization reads/writes used normal rule-enforced clients.

The [full per-case matrix](evidence/d43f/2026-11-17T04-33-36-703Z-365795/comparison.md) contains all 46 case IDs with baseline expected/actual SDK outcomes, candidate expected/actual SDK outcomes and pass/fail status. `comparison.json` retains the complete corresponding records and details. Every expected denial required the actual SDK code `permission-denied`; arbitrary transport errors were not accepted as denials.

| Case group | Baseline actual | Candidate actual |
| --- | --- | --- |
| Owner empty `limit(50)` | Denied | Allowed |
| Owner populated `limit(1)` / `limit(50)` | Denied / denied | Allowed, sizes 1 / 50 |
| Owner document-ID pagination | First query denied | Pages of 50; second starts at `peer_050` |
| Owner individual document get | Denied | Allowed |
| Owner no-limit / `limit(51)` | Denied / denied | Denied / denied |
| Anonymous get/list | Denied / denied | Denied / denied |
| Other authenticated UID get/list | Denied / denied | Denied / denied |
| Admin claim with different owner UID get/list | Denied / denied | Denied / denied |
| Owner / other / admin create, update and delete blocks (9 cases) | All denied | All denied |
| Collection-group scan | Denied | Denied |
| Unexpected nested get/list | Denied / denied | Denied / denied |
| Unrelated representative permissions (17 cases) | Expected allow/deny outcomes | Identical runtime outcomes |

Expected baseline denials are successful negative controls. There were zero failed assertions and no fabricated successful reads.

## 8. Real application helper and Partner/Discovery integration

**Four integration cases passed per variant**, separate from the 42 Rules cases. The actual `src/lib/directory-data.ts` code was bundled with only its `./firebase` binding replaced by the local rule-enforced test client. A build-input check excluded the application's live Firebase initializer/configuration. Successful SDK results were never mocked.

Each client was constructed through the installed Rules test library's authenticated/unauthenticated context API. Its app project and SDK database ID were asserted. Owner contexts used `qa_owner` or `qa_empty`; cross-owner denial used `qa_other`. The candidate's owner-only positive reads also verify that the requesting UID satisfies the real `isOwner` predicate. These are synthetic emulator identities, not live Auth accounts.

| Integration case | Baseline | Candidate |
| --- | --- | --- |
| `ownBlockedPeers(qa_empty)` | Propagates permission-denied | Empty Set, size 0 |
| `ownBlockedPeers(qa_owner)` | Propagates permission-denied | Exact expected 41 blocked IDs from 121 records; three pages required |
| Foreign context calls owner's helper | Propagates permission-denied | Propagates permission-denied |
| Partner + directory + owner blocks + existing filter | Public reads succeed; blocks deny as expected | All dependencies settle; blocked profile excluded and unblocked partner retained |

The projection fixture marks every third ID from `peer_000` through `peer_120` as `blocked: true`, yielding 41 IDs. Other documents have `blocked: false` and are omitted by the real helper. A matching synthetic directory profile for `peer_000` confirms the existing `filterDirectory()` exclusion using the returned Set; six directory rows were read. Production filtering, React Query behavior and owner-block checks were not changed or bypassed.

No React rendering, browser navigation, hydration, reload, logout/login, live authenticated replay or end-to-end browser certification is claimed.

## 9. Unrelated runtime parity and remaining legacy behavior

All 17 unrelated cases had matching baseline/candidate runtime outcomes:

- Profiles: signed-in read allowed, anonymous read denied, owner name edit allowed, outsider name edit denied, normal owner balance edit denied.
- Private chat: direct write and participant read denied under this archived policy.
- Legacy swap chat: participant send/read allowed; outsider send/read denied.
- Calendar: legacy owner completion-flag update allowed; outsider update denied.
- Ledger: participant read allowed, outsider read denied, normal-client write denied, admin-claim write allowed.

The nested unexpected path and collection-group denials also verify that the narrow addition did not create a recursive subcollection grant. This is representative runtime parity, not exhaustive certification of every legacy policy path.

**Legacy permissions were deliberately preserved**, including client calendar completion flags and administrative ledger writes. A parity pass is not approval of those permissions for public beta. Broader deployed/local policy drift and coordinated backend/rules compatibility remain separate release risks; no financial or calendar policy was modified here.

## 10. Checks and counts

| Category | Actual result |
| --- | --- |
| JavaScript syntax (new F scripts and changed emulator suite) | PASS |
| Scoped ESLint (new F scripts, listener tests, changed suite) | PASS |
| Root unit suite | **220 passed**, zero failed/skipped |
| Listener unit subset | **20 passed**, already included in 220 |
| Frontend `tsc --noEmit --incremental false` | PASS, exit 0 |
| E2E `tsc --noEmit -p e2e/tsconfig.json --incremental false` | PASS, exit 0 |
| Baseline Rules compilation/loading | PASS |
| Candidate Rules compilation/loading | PASS |
| Baseline Rules cases | **42 passed**, zero failed |
| Candidate Rules cases | **42 passed**, zero failed |
| Baseline application/helper data cases | **4 passed**, zero failed |
| Candidate application/helper data cases | **4 passed**, zero failed |
| SDK transport guard external-attempt records | Empty for both variants |
| Browser tests | NOT RUN, outside this SDK-only phase |
| Remote Firebase operations/deployment | NOT RUN, unauthorized |

Rules and helper checks total 46 per variant, 92 across both; the compilation results are not additional test cases. The unit subset is not added again. Existing backend/Functions suites and production builds were not run because this phase changes only the dedicated local test workflow; no backend or application source was modified.

## 11. Cleanup, evidence and hashes

Baseline cleanup at `2026-11-17T04:33:52.5708115Z` found no owned processes or matching listeners. Candidate cleanup at `2026-11-17T04:34:07.807869Z` likewise found none. The original F run exited 0. There were exactly two emulator starts, one per variant, with no retries. Disposable workspace and sanitized artifacts were retained; no unrelated files were deleted.

Evidence directory: `docs/evidence/d43f/2026-11-17T04-33-36-703Z-365795/`:

- `environment.json`: preflight, protected-file hashes, exact demo identities, invocation/process evidence, all six socket snapshots, admitted dynamic ports, stages and cleanup records.
- `baseline-results.json`, `candidate-results.json`: compiled status and per-case expected/actual SDK results.
- `baseline-startup-output.txt`, `candidate-startup-output.txt`: sanitized emulator output, including expected-denial diagnostics.
- `baseline-test-output.txt`, `candidate-test-output.txt`: suite exit summaries.
- `comparison.json`, `comparison.md`: complete paired case matrix.
- `unit-results.txt`: 220-unit output including the 20 listener cases.
- `verification.json`: static check results and credential-pattern scan result.
- `sha256-manifest.json`: hashes of the evidence files above.

No JWT, unredacted bearer token or private-key pattern was found in the evidence scan. This heuristic is supplementary to minimal environments and sanitized capture, not a general secret-detection guarantee. No passwords, live auth storage or authenticated live request payloads were collected.

## 12. Remaining risks, deployment prerequisites and rollback

1. Local emulator success does not prove current remote policy parity, named-database deployment selection, IAM, real index readiness, Functions compatibility or live browser behavior.
2. Socket shape plus pinned-JAR/process correlation is bounded evidence, not complete host offline containment. No firewall, routing, Sandbox or process-wide egress certification was performed. The F-only exception must not be applied to other D4 workflows.
3. The archived policy retains known broader drift and permissive legacy behavior. Its unrelated grants have not been remediated by this patch. Do not deploy the whole newer checked-in rules file as an incidental owner-block correction.
4. A separate authorized read-only release-preparation phase must retrieve the exact named-database active release/source and immutable identity, compare its hash to the archived base, stop on drift, and review the scoped candidate and broader release risks. The live project/database remain `beaming-multiplexer-qsmzh` / `ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1`; neither was contacted here.
5. Any remote publication still requires separate explicit approval. A future normal-client replay needs an authorized reusable synthetic session and a no-signup/no-profile-repair workflow. The exhausted live account allowance remains unchanged.

Rollback requirements for a separately approved future publication: archive the freshly verified pre-publication rules source/hash and exact named-database release/ruleset identity; review the exact restoration configuration; preserve data; require approval before restoring remotely; then verify owner denial returns and outsider denial remains. Do not restore another database's policy or migrate data. Local F rollback is simply to stop the launcher and remove its dedicated workflow in a separately reviewed change; no main application/rules configuration was changed.

## 13. Next action requiring explicit approval

Request approval for **read-only named-database release preparation and scoped deployment review**, including a fresh source/release comparison and a decision on the broader legacy-policy risks. This report does not authorize publication, live authenticated replay, chat activation, another D4 phase or public beta.
