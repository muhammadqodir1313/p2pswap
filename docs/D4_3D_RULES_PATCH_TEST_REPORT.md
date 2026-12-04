# D4.3D — Scoped Firestore Rules Patch & Security Regression

Date: 2026-11-16

**D4.3D BLOCKED — SAFE EMULATOR TESTING UNAVAILABLE**

The separate candidate and reproducible diffs are prepared. Static verification passed. The first baseline emulator startup failed the pre-fixture listener allowlist check. Execution stopped without weakening the guard or retrying. No security-case or application-contract result is claimed. This candidate is not approved for deployment review yet.

## Target and baseline

The approved development target remains project `beaming-multiplexer-qsmzh`, named database `ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1`. Local configuration and the D4.3C evidence identify this target. No remote inspection or remote mutation was performed in D4.3D.

The baseline is `docs/evidence/d43c/deployed-policy.txt`, not the newer main rules file. D4.3C captured the Console's starred October 16, 2026, 3:29 PM policy; its timezone and ruleset UUID were not independently established. This archive does not prove the live policy is unchanged today.

| File | SHA-256 |
| --- | --- |
| Archived baseline | `9dc33a89c183f579411e7059d37d3d2dfe803f6818d27e4e438d84a9d206f5a5` |
| `rules-candidates/d43d-chat-blocks.rules` | `3770c23c8d265d48c9dc099791999278bb6893f7515ab02061488512a6103fa9` |
| Main `firestore.rules`, preserved | `bc6ba75b541ff906b4da73b601b2d1e6437678bd8dd0799fd353aaf7c32192e6` |

The baseline already defines `isOwner(userId)` as `isSignedIn() && request.auth.uid == userId`. Candidate generation verifies those compatible semantics and refuses an altered baseline.

## Exact candidate diff

```diff
     match /profiles/{userId} {
+      match /chat_blocks/{peerUid} {
+        allow get: if isOwner(userId);
+        allow list: if isOwner(userId) && request.query.limit <= 50;
+        allow write: if false;
+      }
       allow read: if isSignedIn();
```

The machine patch in `docs/evidence/d43d/patch.json` inserts these UTF-8 bytes at offset 1189. Its inverse reconstructs the baseline byte-for-byte. `candidate.diff` records the human-readable diff. There are no unrelated policy byte changes. This proves textual scope, not runtime authorization parity.

`src/lib/directory-data.ts:ownBlockedPeers()` queries `profiles/{uid}/chat_blocks`, orders by document ID, uses `limit(50)` and `startAfter`, and returns IDs whose `blocked` field is true. It caps traversal at twenty pages and throws `directory-block-limit` beyond that bound. The proposed list rule matches this bounded owner query; actual rule evaluation remains unverified.

## Disposable emulator attempt and safety stop

The selected workflow is a new, explicitly authorized Firestore-only workflow, separate from the paused D4/Sandbox launcher. Existing D4 guards were not modified. It does not certify process-wide offline containment.

- Project pattern: `demo-peerswap-d43d-b-<8 hex digits>` for baseline and `demo-peerswap-d43d-c-<same suffix>` for candidate. Database: emulator `(default)` only; no real named database is imported or contacted.
- Intended loopback listeners: `127.0.0.1:8487` API, `:8488` WebChannel, `:9487` WebSocket. Explicit single-project mode and single-project errors are enabled.
- Child environment contains OS necessities, explicit runtime paths and disposable home/config directories; live credential/project/chat/D4 environment conflicts are rejected. No Firebase CLI login or Admin SDK is used.
- Existing Node `24.22.2`, Java `25.0.4` and cached Firestore emulator `1.22.0` were used without installation or downloads. Java came from an existing prepared local tool directory; no Sandbox was launched or reconfigured.
- Cached JAR SHA-256: `9b6498b7f62714d67f48f59b3818883cd682dbcd46b9f59511de81c97bb5166c`.
- Workspace: `C:\Users\farho\AppData\Local\Temp\peerswap-d43d-NVkjF2`.

The baseline Java process reached API startup. Read-only PID-specific socket inspection passed the loopback-address assertion, then failed `Unexpected listener; stop before fixtures` at `scripts/d43d-emulator.mjs:141`. At least one observed listener was outside the approved three-port set. All observed listener addresses were loopback. This is a workflow safety failure, not evidence that external connectivity succeeded.

**Evidence limitation:** phase metadata is appended after the guards, so the actual unexpected port, PID and random project suffix were not retained in `environment.json`. The cause of the extra port is unknown; an internal ephemeral listener is only a hypothesis. No claim of a specific offending port is made.

The launcher stopped its owned Java child in `finally`. The approved ports had no listeners after cleanup. Candidate startup, fixture seeding and the SDK test process were never reached. No retry or expanded port allowance was attempted. Disposable workspace/logs were retained; no unrelated files were deleted.

Durable evidence: `docs/evidence/d43d/environment.json`, `startup-run.log` and `baseline-emulator.log`. The environment record has an empty `phases` array because the first pre-fixture check failed.

## Verification results

| Check | Actual result |
| --- | --- |
| Candidate hash, insertion/inverse and altered-baseline rejection | PASS — two focused unit tests |
| Root unit suite, including those two new tests | PASS — 200 passed, zero failed/skipped |
| Focused D4.3B policy/filter plus candidate tests | PASS — 6 passed; subset of the 200, not additional tests |
| Frontend `tsc --noEmit --incremental false` | PASS, exit 0 |
| E2E `tsc --noEmit -p e2e/tsconfig.json --incremental false` | PASS, exit 0 |
| Scoped ESLint on the four new script/test files | PASS, exit 0; no fix flag |
| Candidate Firestore syntax/compiler validation | NOT EXECUTED — candidate emulator never started |
| Baseline security-case execution | NOT EXECUTED — pre-fixture safety failure |
| Candidate security-case execution | NOT EXECUTED |
| Actual `ownBlockedPeers()` emulator contract | NOT EXECUTED |
| Partner/Discovery data readiness and browser replay | NOT EXECUTED |
| Live authenticated QA | NOT EXECUTED; no usable reusable end-user session |

The prepared, unexecuted emulator suite covers owner empty/populated lists, pagination, no-limit/51 denial, own get, anonymous/other-user/admin-other reads, direct create/update/delete denial, collection-group and unexpected nested access denial. It compares unrelated profile/chat/calendar/financial permissions with the archived baseline and exercises the real `ownBlockedPeers()` code using a normal rule-enforced emulator client. Only the Firebase binding is replaced; no successful SDK responses are mocked. Fixtures are synthetic and emulator-only.

The application-contract cases include empty blocks, 121 documents across three pages with 41 blocked UIDs, cross-user denial, and Partner/Discovery read composition. None has passed yet. Unauthorized-access and unrelated-permission runtime regressions therefore remain unverified.

## No-signup QA reuse design

Design only; no existing runner or account inventory was changed. The D4.3B creation allowance is exhausted and its creation-cap guard remains authoritative. Do not rerun its signup path.

1. Use a separate explicit reuse entrypoint that refuses signup, account deletion, password reset, out-of-band email actions, profile bootstrap and account updates. Require an owner-controlled, already-existing synthetic account. There is currently no usable session for this task.
2. Accept credentials through owner-controlled manual login or ephemeral memory input only. Never save passwords, ID/refresh tokens or auth storage into repository files, traces or reports. The Console administrative session is not an application end-user session.
3. Verify the exact project and named database before authentication/data requests; enforce the project-specific token audience and issuer and reject emulator/live mode confusion. Retain endpoint allowlists and deny mutation requests, including encoded Firestore Write/Commit traffic. Do not rely on UI hiding alone.
4. Separate authentication, read-only data readiness and UI assertions. Use a dedicated read-only bootstrap that cannot trigger AuthProvider profile provisioning. Record dependent tests as blocked when readiness fails rather than cascading false UI failures.
5. For logout/login and reload persistence, require owner-controlled credentials/session handling in the same authorized run. Do not reset passwords, create replacements or reuse an administrative token. Clean up only owned local session material afterward.

Required future tests: fail-closed target/token checks, all prohibited identity operations rejected, zero provisioning/mutation calls, missing-session refusal, independent readiness outcomes, sanitized artifacts and session cleanup. Reuse mode is not implemented or live-certified.

## Remaining risks and publication prerequisites

The archived policy has broader drift, including legacy calendar completion flags and administrative financial writes. This narrow candidate intentionally preserves that behavior; it is not a comprehensive security certification. Do not publish the entire checked-in rules file as a substitute.

Next local work requires a separately scoped, bounded startup-listener diagnosis: retain PID, intended demo identity and complete sanitized socket table before assertions, establish why the extra listener exists, and review whether the unchanged boundary can be met. Do not silently widen guards or rerun tests after this failure.

Before any remote publication: obtain separate explicit approval; reread the active release/source for the exact named database; record its immutable release/ruleset identity and hash; refuse if it differs from this baseline; successfully compile and run both isolated suites and the actual application contract; review known unrelated policy risks. No publication is authorized by this report.

Rollback proposal: retain the freshly verified pre-publication source and release/ruleset identity, prepare the exact named-database restoration command/configuration for review, and require separate approval before any remote action. After an approved future rollout, verify owner success and anonymous/foreign/admin-other denial using existing authorized synthetic sessions. Roll back the scoped rules release if those checks fail; do not alter data or disable owner-block checks. No data migration or data rollback is part of this patch.

## Files added in this phase

- `rules-candidates/d43d-chat-blocks.rules`
- `scripts/d43d-candidate.mjs`
- `scripts/d43d-emulator.mjs`
- `test/d43d-candidate.unit.test.mjs`
- `test/d43d-rules.emulator.mjs`
- `docs/evidence/d43d/patch.json`
- `docs/evidence/d43d/candidate.diff`
- `docs/evidence/d43d/environment.json`
- `docs/evidence/d43d/startup-run.log`
- `docs/evidence/d43d/baseline-emulator.log`
- `docs/D4_3D_RULES_PATCH_TEST_REPORT.md`

The final SHA-256 comparison of all 587 pre-existing inventory files found zero changed files and zero removed files. The two new `.log` evidence files are ignored by Git and must be retained separately if evidence is archived. No main rules, backend, business logic, account inventory, IAM, live chat gates or production/development data were changed. No deployment, commit, push, authenticated replay or Sandbox operation was performed.
