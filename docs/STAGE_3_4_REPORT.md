# Stage 3.4 — Release Blocker Remediation

Date: 2026-11-02. Local remediation is complete; production release remains blocked by the external gates below. No production Firebase access, deployment, migration, commit, push or history rewrite was performed.

## Preserved baseline and scope

Branch: `fix/stage-3-2-stabilization`. HEAD remains `f3c49b20f7f16ddbf924b56d64287141f7b6ce7e`. The working tree was already dirty from Stages 3.2/3.3. A 51-file byte/hash snapshot was captured outside the repository before this stage. Both previous stage reports, Firestore rules and backend application TypeScript remain unchanged from that snapshot. Existing source remains authoritative; Firebase UID handling and settlement logic were not rewritten.

The user explicitly approved Zod 3.25.76 → 4.6.7 and development-only Firebase CLI 14.27.0 → 15.34.2. No other direct major upgrade, framework rewrite, UI change, payment integration or WebRTC upgrade was made. No `npm audit fix --force` was used.

## Dependency security

Counts below are npm affected-package entries, including propagated parent findings; they are not counts of distinct exploitable defects.

| Audit scope | Before | After |
| --- | --- | --- |
| Root, full graph | 35 moderate, 14 high, 1 critical | 33 moderate, **0 high/critical** |
| Root, `--omit=dev` | Not captured separately before changes | **0 findings** |
| Functions, full graph | 9 moderate, 1 high | 8 moderate, **0 high/critical** |

Full audits still exit 1 because moderate advisories remain. The root production-only audit exits 0. The checked-in [dependency audit receipt](STAGE_3_4_DEPENDENCY_AUDIT.json) records every high/critical package, direct/transitive classification, advisory URL, affected node, remaining finding and locked version change. npm's suggested major downgrades were not blindly applied.

Direct affected root dependencies were `firebase` and `zod`; affected development dependencies were `firebase-tools`, `vite` and `@firebase/rules-unit-testing`. Other root high/critical entries were transitive: `@firebase/firestore`, `@firebase/firestore-compat`, `@grpc/grpc-js`, `basic-ftp`, `get-uri`, `pac-proxy-agent`, `proxy-agent`, `re2js`, `tar`, and `undici`. The Functions high finding, `body-parser`, was transitive through Express.

Applied changes:

- Approved Zod 4.6.7 and CLI 15.34.2; Vite 8.1.6 patch update. Zod fixes oversized constrained-collection memory exhaustion; application source has no direct Zod imports, and current resolver/AI peers accept Zod 4. [Zod advisory](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5).
- CLI dependency refresh removes the critical tar input-exhaustion chain and its other high transitive findings. CLI is development tooling but processes archives and network inputs, so it warrants remediation. [tar advisory](https://github.com/advisories/GHSA-23hp-3jrh-7fpw).
- Same-major scoped `@firebase/firestore` → `@grpc/grpc-js` override to 1.13.7, because the installed client SDK's old range retained vulnerable gRPC. Firebase SDK major versions are preserved; real emulator transactions and browser flows exercise the updated graph. [gRPC advisory](https://github.com/advisories/GHSA-m9gg-hp2v-232j).
- Compatible lockfile updates include re2js 2.9.1, undici 7.30.1 and seroval 1.7.6. Functions body-parser 1.20.9 addresses compressed-body trailing-byte resource exhaustion while retaining Express 4.22.3. [body-parser advisory](https://github.com/advisories/GHSA-27r3-jxmh-p828).

Remaining moderate risks require explicit review, not a claim of universal non-exploitability:

| Advisory family | Observed reachability and remaining risk |
| --- | --- |
| [OpenTelemetry baggage allocation](https://github.com/advisories/GHSA-8988-4f7v-96qf) | Root development CLI dependency; no application baggage propagator entry point found. Avoid exposing development tooling to untrusted inputs. |
| [Old esbuild development server](https://github.com/advisories/GHSA-67mh-4wv8-2f99) | Old copy remains under Drizzle tooling; application does not invoke its serve API. Do not expose that server; Vite's patched build path passed. |
| [glob cancellation](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4), [minimatch amplification](https://github.com/advisories/GHSA-g3hv-75wg-m249) | Root development tools process repository paths/patterns, with no observed HTTP-controlled application glob API. Malicious tooling inputs remain a conditional risk. |
| [uuid buffer handling](https://github.com/advisories/GHSA-w5hq-g745-h8pq) | Present in CLI and Functions Admin/transport chains. Inspected gaxios/teeny-request call sites use `uuid.v4()` without caller-supplied buffers or offsets. No application-controlled buffer path found. Local uuid 9 accepted undersized buffers, so absence of the observed entry point is not proof that the library rejects unsafe calls. |

All eight Functions findings trace to uuid and propagated SDK parents. Removing remaining parent-chain advisories may require separately reviewed major SDK/tooling updates; none was silently introduced. Root production audit is clean, but Functions production dependencies retain moderate findings and need owner risk acceptance or further remediation before release.

## Firestore deployment configuration

The explicitly configured candidate pair is:

- Project: `beaming-multiplexer-qsmzh`, alias `production`.
- Database: `ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1`.
- Rules: `firestore.rules`.

`firebase.json` now uses an explicit database entry; `.firebaserc` contains explicit production and emulator aliases with no default alias. A future authorized release must still supply the project explicitly and confirm live project/database/IAM/indexes/runtime settings; cached CLI state and deployed environment overrides are not certified by local files. No live environment was queried.

The installed CLI's actual local Firestore configuration resolver selects exactly the intended named database. Emulator startup uses the explicit default database in `demo-peerswap`. CLI multi-database startup failed to install named rules correctly during investigation; a new regression caught an allowed write that should have been denied. The corrected suite installs the unchanged strict rules through the loopback emulator's database-specific rules endpoint, then tests legitimate participant operations and denies direct completion, forged attendance and outsider chat in that named demo database. All 18 integration tests pass. This verifies rules behavior and local target resolution, not an actual deployment.

## Backend build safety

`firebase.json` requires `npm --prefix "$RESOURCE_DIR" run prepare:deploy` before Functions deployment. The Node 22 helper compiles current TypeScript into a fresh staging directory, promotes only successful output, removes obsolete generated artifacts, and preserves prior output on compiler failure. Filesystem operations are restricted to generated directories under Functions. A manifest hashes source/config/lockfile/helper inputs and all emitted files; verification rejects modified, missing or extra artifacts.

`npm run verify:deploy` re-executes under `PEERSWAP_FUNCTIONS_NODE`, invokes the installed CLI's actual predeploy lifecycle hook locally, and verifies its manifest. It never invokes the deployment pipeline or Firebase APIs. Three new tests prove stale-output removal, failure preservation and subsequent input/output tamper detection. Normal backend tests still compile before importing generated code. Both settlement callables remain present.

Use frontend Node 24.22.2 and Functions Node 22.23.4 as pinned by their `.nvmrc` files. Root tooling requires Node >=24.12; Functions deployment preparation deliberately rejects non-22 runtimes. Firebase client Node engine requirements and Functions runtime are handled separately, as in Stage 3.3. The browser runner uses Node 24 for frontend/browser tooling and Node 22 for emulated Functions. The CLI warns that firebase-functions 6.6.0 is outdated; a breaking SDK upgrade was not authorized or required for these passing checks.

## Historical calendar assessment

The offline auditor now detects noncanonical/missing ledger document IDs, unknown ledger types, orphan ledgers, duplicate slot IDs, invalid IDs and impossible booking participants, alongside existing legacy attendance/status/amount checks. Runtime idempotency recognizes `calendar_<slotId>`; a random historical ledger ID cannot establish that a later transfer will be prevented.

The synthetic fixture contains four slots, three requiring review. These are not production statistics. Actual affected counts and any balance correction remain unknown. No export or migration was executed. The [migration proposal](HISTORICAL_CALENDAR_MIGRATION_PROPOSAL.md) requires an owner-approved offline snapshot, provenance and balance reconciliation, a reviewed per-record plan, emulator rehearsal, backup and separately approved execution. It forbids automatic retroactive charges or duplicate financial markers without evidence and policy approval. The tool always reports `automaticMigrationSafe: false`.

## Verification results

| Check | Result |
| --- | --- |
| Frontend/application and E2E strict TypeScript | PASS, zero diagnostics |
| Functions TypeScript | PASS, zero diagnostics |
| ESLint | PASS, 0 errors; 13 pre-existing warnings |
| Frontend production build | PASS, Vite 8.1.6, SSR/prerender and dist preparation |
| Functions compilation | PASS under Node 22 |
| Backend unit/security/build-safety tests | 47 passed, 0 failed |
| Root unit tests | 22 passed, 0 failed |
| Firestore rules/callable emulator integration | 18 passed, 0 failed |
| Chromium browser E2E | 7 passed, 0 failed, no retries (1.2 minutes) |
| Actual CLI predeploy hook and build manifest | PASS; fresh final 4 artifacts, TypeScript 5.9.3 |
| Static release preflight | Expected BLOCKED pending external release gates |
| Historical fixture audit | PASS; 4 slots, 3 review candidates; no writes |

Total: **94 tests passed, 0 failed, 0 skipped** in the final runs (47 + 22 + 18 + 7). The preserved Stage 3.3 baseline had 86; this stage adds three build-safety tests, four historical-audit tests and one named-database integration test. Browser JSON results are in ignored `e2e/artifacts/results.json`; local command logs are outside Git at `%TEMP%/peerswap-stage34-*.log`.

The first concurrent frontend build hit a Windows EPERM rename on generated `routeTree.gen.ts`; a subsequent serial build passed. No source reset or workaround was introduced. The initial multi-database emulator test failure was investigated and fixed as described above. Denied security probes intentionally log PERMISSION_DENIED; the invalid-TypeScript build-safety fixture intentionally emits a compiler error and asserts preservation. These are not unexplained failures.

Browser coverage includes registration/login, profile/skills/matching, swap creation and partner acceptance, realtime chat, attendance/PeerPoint conservation and duplicate prevention, calendar booking/settlement, pending subscription upgrades, admin authorization/disputes, decline and quota limits. Scheduler/PubSub automatic delivery, WebRTC media, external Supabase networking, real payments, other browser engines and deployed production browser smoke tests remain outside this suite. No tests connect to production or disable rules for legitimate user transactions.

## Exact Stage 3.4 files

Relative to the preserved Stage 3.2/3.3 working-tree snapshot, rather than HEAD:

Exactly 21 files changed or were added in this stage. Final snapshot verification found all 51 baseline files still present; files outside this stage's list retain their baseline bytes. `git diff --check` passes. The generated route tree's content matches HEAD; build-only line-ending churn was normalized without changing its content.

| Files | Change |
| --- | --- |
| `package.json`, `package-lock.json` | Scoped dependency/lock updates, installed CLI runner, deployment verification script. |
| `functions/package.json`, `functions/package-lock.json` | Typecheck/predeploy scripts and compatible body-parser update. |
| `.firebaserc`, `firebase.json`, `firebase.test.json` | Explicit project/database targeting and mandatory build hook; isolated test target. |
| `.gitignore` | Ignore guarded intermediate generated build directories. |
| `functions/scripts/prepare-deploy.cjs` | Fresh compilation, guarded promotion and hash verification. |
| `functions/lib/build-manifest.json` | Generated final backend input/output receipt. |
| `functions/test/deploy_preparation.test.mjs` | Three build safety regressions. |
| `scripts/verify-deploy-preparation.mjs`, `scripts/release-preflight.mjs` | Actual local CLI hook verification and stronger release gates. |
| `scripts/audit-calendar-records.mjs` | Read-only historical classification improvements. |
| `test/historical-calendar.unit.test.mjs`, `e2e/fixtures/historical-calendar.json` | Four new audit regressions and canonical synthetic ledger metadata. |
| `test/firestore-rules.test.mjs` | Named demo database rule enforcement regression. |
| `e2e/README.md` | Updated runtime, integration count and predeploy reproduction instructions. |
| `docs/STAGE_3_4_DEPENDENCY_AUDIT.json` | Sanitized before/after advisory and lockfile receipt. |
| `docs/HISTORICAL_CALENDAR_MIGRATION_PROPOSAL.md` | Read-only audit requirements and conditional migration plan. |
| `docs/STAGE_3_4_REPORT.md` | This report. |

Compiled application JS/maps are regenerated from preserved TypeScript and have the same bytes as the stage-start snapshot; they are already dirty relative to HEAD from earlier stages. No earlier uncommitted source was discarded.

## Release gates and recommended next step

- [x] Eliminate high/critical advisories with scoped, approved changes and lockfiles.
- [x] Explicit named database rules target and local named-database enforcement.
- [x] Mandatory fresh Functions predeploy build and verified settlement exports.
- [ ] Accept or remediate remaining moderate SDK/tooling risks.
- [ ] Review approved historical export and resolve attendance/idempotency uncertainty before reopening legacy calendar flows.
- [ ] Confirm live project/database, callable region, IAM, indexes and production runtime/environment through a separately approved release process.
- [ ] Confirm frontend hosting target and runtime; the current Nitro/hosting arrangement is not certified for deployment by a local build.
- [ ] Approve maintenance, coordinated rollout, staging smoke tests and rollback/roll-forward. Rules, Functions and separately hosted frontend are not atomic. Keep strict rules during recovery.
- [ ] Review inherited trusted-admin scope and report-closure policy; scheduler concurrency/delivery still requires targeted verification.

Verdict: **local remediation ready for review; production release not approved/ready**. Next stage should close these release gates and rehearse an explicitly approved staging rollout, before payment or WebRTC feature work.

Final static preflight confirms `namedDatabaseRulesTargeted`, `explicitProductionProjectAlias`, `backendBuildVerified` and `compiledSettlementCallablesPresent` are all true. It exits 1 intentionally for the historical-inventory and hosting/rollout gates; advisory risk acceptance and the other release checklist items remain additional review requirements.

Recommended commit strategy, for user review only: review the preserved Stage 3.2 and 3.3 changes first and commit coherent tested stages without rewriting published history; then separate Stage 3.4 dependency/lock changes, deployment/build safeguards, and historical-audit/tests/docs if each boundary remains buildable. Keep corresponding manifests and lockfiles together, regenerate backend artifacts/manifest after any backend change, and rerun the complete final checks before release. No commits, pushes or deployments were made automatically.
