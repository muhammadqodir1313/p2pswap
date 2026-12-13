# Stage 3.5 — Release Readiness and Historical Data Assessment

Date: 2026-11-02, Asia/Tashkent. **No-Go for production release. Local verification passes; hosting and historical-data gates remain open.** No production service was accessed, no deployment/migration/backup/restore was run, and no commit, push or merge was created.

## Git change review

Read the Stage 3.2, 3.3 and 3.4 reports and historical migration proposal, inspected the tracked diff and untracked inventory, and saved a 61-file stage-start byte/hash snapshot outside Git. Branch remains `fix/stage-3-2-stabilization`; HEAD remains `f3c49b20f7f16ddbf924b56d64287141f7b6ce7e`. Earlier reports and application/backend/rules source are preserved. No reset, deletion of existing source, published history rewrite or automatic staging occurred.

| Existing change group | Review finding |
| --- | --- |
| Firebase UID mapping | Already correct; no repeated historical fix. |
| Stage 3.2 quota and settlement | Persisted quota, authoritative calendar callable, deterministic ledger and transaction tests remain intact. UI completion uses the callable. |
| Stage 3.3 consent/chat/auth | Partner-only acceptance, cancellation audit retention, participant chat queries and hydration readiness changes correspond to documented defects and passing browser tests. |
| Emulator isolation | Demo project and loopback guards remain in frontend/backend/test helpers. Normal participant transactions use enforced rules; trusted fixtures are confined to the emulator. |
| Stage 3.4 dependencies/config/build | Approved Zod/CLI majors, patched graph, explicit named database and predeploy hash verification preserved. No new dependency changes here. |
| Formatting | Native line-ending setting and documented formatting-only edits explain ancillary source differences. Generated route tree has unchanged content. |
| Generated artifacts | `functions/lib` JS/maps and build manifest are intentional reviewable backend output; regenerated, not manually formatted. Root `dist`, `.output`, `.wrangler`, node_modules, emulator logs and browser artifacts remain ignored and are not commit candidates. |
| Sensitive files | Strong private-key/service-account/secret-token signature scan found no matches in tracked/untracked commit candidates. This heuristic is not a proof of absence. `.env` is already tracked and currently contains public Supabase configuration only; `.env.example` has an empty service-role placeholder. Never add service-role/ADC/private credentials there. A future cleanup should move local settings out of tracked `.env` after owner review. No credential values are reproduced in this report. |
| Inherited hosting files | `scripts/prepare-dist.mjs` is unchanged from HEAD and has concrete adapter problems described below. They were not introduced by Stages 3.2–3.4. `public/supabase-schema.sql` is also inherited and intentionally lands in public output; confirm that publishing the schema is desired. |

No unexplained application/UI change was identified. The large root lockfile diff includes prior missing i18n reconciliation, test tooling and approved updates; the Stage 3.4 audit receipt enumerates version changes. Lockfile line count alone should not be mistaken for a framework rewrite.

Recommended user-approved commit structure:

1. Stage 3.2 runtime stabilization with callable/rules/client integration, tests, generated backend and matching manifest/lock changes.
2. Stage 3.3 isolated test environment and browser journeys, consent/chat/auth regressions, runtime pins and report.
3. Stage 3.4 scoped security dependency changes with both manifest/lock pairs and advisory receipt.
4. Stage 3.4 explicit deployment targeting/build safeguards and historical auditor/proposal, with corresponding tests and freshly verified backend manifest.
5. Stage 3.5 audit refinements, generated-output lint exclusion, diagnostic probe and assessment documents.

These stages overlap in files. Reconstruct intermediate hunks from saved snapshots only with review; do not copy final manifests into an earlier stage without their locks or tests. An alternative is one reviewed coherent stabilization commit followed by assessment docs. Every chosen boundary must build/test; do not commit generated browser results, raw exports or installed/build tooling. Preserve Lovable history and do not rebase/amend already published commits. Nothing is committed by this plan.

## Historical assessment and recovery

No historical production dataset is available or authorized. Actual affected record IDs/counts, balances and deployed attendance provenance are **unknown**. Synthetic fixture results remain four slots with three review candidates; they do not describe production.

The [read-only audit runbook](HISTORICAL_CALENDAR_AUDIT_RUNBOOK.md) now specifies approval boundaries, named-database confirmation, least-privilege owner acquisition, consistent capture, metadata-derived IDs, hashes, offline normalization/classification, completeness checks, privacy, backup and recovery. It complements the preserved [migration proposal](HISTORICAL_CALENDAR_MIGRATION_PROPOSAL.md). Managed export writes backup objects and also requires approval; no export/backup command was executed here.

Concrete audit gaps fixed locally:

- Grouping only by ledger `session_id` missed a document with canonical ID `calendar_<slotId>` but a payload naming another slot. The runtime tests marker existence first, so such a record can suppress settlement. The offline auditor now flags `canonical_ledger_session_mismatch` on the affected slot independently of payload grouping.
- Truthy strings/numbers or absent attendance flags could pass a consistency review. The auditor now requires actual booleans and flags `invalid_attendance_flags`. It does not coerce or repair records.

Two focused tests cover these gaps. No application settlement behavior, fields, security policy or financial transfer was changed. Other classes remain completed-without-ledger, active legacy attendance, noncanonical/duplicate ledgers, wrong roles/type/amount, orphan history and invalid booking state. All require evidence-based review; syntactic consistency cannot certify historical money movement. Automatic migration always remains disabled.

Recovery strategy: approve and restore-test a backup of the exact named database and relevant Auth/admin configuration; retain immutable frontend/backend artifacts, rules/index definitions and secured secret versions. Set explicit recovery objectives and account for scheduler writes. For failure, hold traffic/settlement through an approved operational mechanism, preserve strict rules and compatible callables, and roll forward or return to a compatible frontend. Never restore old balances/ledgers over later financial activity or restore permissive rules to support old clients. Any compensation, import, restore or marker repair needs separate authorization and reconciliation.

## Dependency risk review

Fresh installed audits reproduce **33 moderate root findings and 8 moderate Functions findings**, zero high/critical. Root production-only audit is clean; Functions production audit retains the same eight. See the [risk matrix](STAGE_3_5_DEPENDENCY_RISKS.md) and [complete four-scope inventory](STAGE_3_5_DEPENDENCY_RISKS.json).

The root findings are development graph risks in OTel baggage, old esbuild serve, glob cancellation, minimatch pattern amplification and uuid. Build/CI exposure remains meaningful even though these are excluded by omit-dev. Functions production findings are uuid and propagated Admin/Firestore/Storage/transport parents. Inspected consumers use v4 without caller buffers; no affected caller-buffer path was identified, but no blanket non-exploitability or risk acceptance is claimed.

Compatible-range audit dry runs do not resolve these findings: root still reports 33 after proposed tooling/graph changes; the final Node 22 Functions dry run proposes a gaxios downgrade and reports nine, so it was not applied. No fixed uuid 9 patch or newer wanted Functions SDK release was identified. Narrowly scoped uuid/backport options could avoid a framework major upgrade, but crossing transitive parent ranges still requires isolated compatibility validation. Global OTel/glob/minimatch/esbuild overrides are not proven safe. Explicit owner/security acceptance or tested remediation remains a release gate; no automatic audit mutation or major upgrade was applied.

## Hosting and release configuration

The user confirmed **Cloudflare Workers** as the frontend release target after the initial assessment. No provider login, account query or live inspection was performed. The installed Lovable Vite wrapper already supplies TanStack/Nitro plugins; adding duplicate plugins to follow a generic guide would risk breaking the existing architecture.

| Evidence | Readiness assessment |
| --- | --- |
| Fresh build metadata | Nitro `cloudflare-module`, worker `.output/server/index.mjs`, generated Wrangler config with `ASSETS` bound to `.output/public` and `nodejs_compat`. Generated config is not a reviewed persistent production deployment definition. |
| Node-style output | `prepare-dist` copies SSR/server bundles and the full `.output` under `dist`, then writes `dist/server/server.js`. The shim exports a fetch handler; it is not by itself a Node HTTP listener/Cloud Run entry point. |
| Package start | `npm start` uses `vite preview`; it is not evidence of a production Node server contract, port listener, health check or edge worker bindings. |
| Firebase config | Rules/Functions are configured; there is **no Firebase Hosting section**, SSR rewrite or hosting runtime definition. A Firebase backend configuration does not deploy the TanStack frontend. |
| Local SSR | Production build and prerender pass (4345-byte index). This does not prove selected provider behavior, authenticated hydration, bindings, streaming/error semantics or CDN access boundaries. |

TanStack documents host-specific adapters for [Cloudflare and Node hosting](https://tanstack.com/start/latest/docs/framework/react/guide/hosting). That guide is contextual evidence; installed wrapper/source and actual artifacts remain authoritative here. No host/adaptor upgrade or rewrite was made.

### Concrete hosting probe

Run after a fresh build:

```sh
node scripts/probe-hosting-shim.mjs
```

This copies only the actual generated shim into a guarded temporary directory, supplies a synthetic SSR module/assets/internal files, invokes its fetch method in-process and deletes the validated scratch directory. It imports no app/SDK, starts no server and makes no network calls. Result: **BLOCKED, expected exit 1**.

- Public synthetic asset returns 200 as expected.
- `/server/internal.mjs` and `/.output/server/internal.mjs` return synthetic internal file contents with 200. The shim serves arbitrary existing files under the complete dist root rather than a dedicated public allowlist.
- A synthetic SSR 500 response becomes fallback HTML with status 200, masking server failures from status-based monitoring.

These reproduce Node adapter behavior, not a confirmed Cloudflare Worker exploit. The selected Workers path uses `.output/server/index.mjs` and the dedicated `.output/public` assets directory, rather than `dist/server/server.js`. Local inspection confirms the generated worker dispatches public assets through `env.ASSETS`. Do not publish all of dist or route Workers through the Node shim. Its findings remain relevant to an alternate/fallback deployment path; they are not evidence that the Cloudflare entry has the same defects. The original adapter is preserved for review; production release must not rely on build success alone.

### Cloudflare Workers certification plan

The target decision is closed; runtime certification remains open. Preserve the existing Nitro Cloudflare build and certify the generated worker entry, module files, `ASSETS` binding and dedicated public directory. Review the worker name, account/environment selection, compatibility date/flags, domains and provider variable mapping before any live operation. Generated Wrangler files alone are not an approved production deployment definition.

Next, run an isolated local Workers runtime smoke test with remote bindings/network disabled and synthetic data or local Firebase Emulators only. Verify SSR/deep links and hydration, public assets, denial of `/server/*` and `/.output/*`, error status preservation, binding behavior and absence of server-only secrets in client assets. Test the actual generated worker, not only Vite dev or the Node-shim fixture. Do not assume browser Node engine requirements establish edge compatibility. A provider deployment or live account/configuration inspection still requires separate explicit approval.

### Environment and prerequisites

No variable values or credentials are included below. Runtime provider mapping is unverified.

| Setting | Required review |
| --- | --- |
| Root Node | Build/tooling Node 24.22.2 (`>=24.12` engine); do not assume this proves Cloudflare's compatibility implementation. |
| Functions Node | Node 22.23.4 locally, Node 22 engine in Functions. Deployment hook requires Node 22 on its execution PATH. `PEERSWAP_FUNCTIONS_NODE` selects it for the local verification/E2E launcher, not a cloud runtime setting. |
| Firebase browser configuration | Public `firebase-applet-config.json` is imported at build/runtime. Confirm project/auth domain/app and named database; runtime environment variables do not automatically replace that JSON. Public API configuration is not an Admin credential. |
| `VITE_FIREBASE_EMULATORS` | Absent/false in release environment and production env files; production build guard rejects true. No emulator hosts, demo project overrides or test accounts in production artifacts. |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` | Public build-time signaling configuration; fallbacks exist. Verify intended project and client key restrictions without introducing a service-role key. Client localStorage custom overrides also exist and need host smoke-test awareness. |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | Referenced by fallback/server helper code. Confirm provider runtime mapping if such helpers are enabled; non-VITE values are not automatically public build constants. |
| `SUPABASE_SERVICE_ROLE_KEY` | Not required by the tested Firebase user journeys; unused admin helper supports it. Keep secret/server-only; never set a VITE-prefixed equivalent or include in public files. No current route/server-function import of that helper was found. |
| `VITE_SUPABASE_PROJECT_ID`, `SUPABASE_PROJECT_ID` | Present as public metadata; no current application consumption found. Do not mistake them for Firebase target selection. |
| `FIRESTORE_DATABASE_ID` | Backend may override the named database with this setting. Must match the explicit rules/frontend target. Source still contains a broad catch/default-database fallback; review fail-closed behavior before release rather than assuming the explicit CLI target controls every SDK access. No fallback was exercised on production. |
| `ADMIN_UIDS` / admin claims/documents | Server-controlled role configuration, verified-email bootstrap and broad admin writes are inherited. Confirm least-privilege ownership and revocation; no live role listing or bootstrap ran. |
| `GCLOUD_PROJECT`, ADC | Managed Functions identity/project must be the intended environment with named-DB permissions. No local service-account key is required for emulator verification. |
| `LOVABLE_DB_MIGRATION_URL` | Drizzle migration-tool input only, not required for Firebase application checks. Do not populate/use it as part of this stage. |

Frontend `getFunctions(app)` uses the installed SDK's default region; backend callables/schedules have no explicit region setting. Local emulation resolves endpoints to `us-central1`, so current local client/server alignment is verified there, not live. [Firebase recommends explicit region configuration](https://firebase.google.com/docs/functions/locations); any change must preserve endpoint compatibility and consider the named database's actual location, which is unknown here. Do not silently relocate functions.

Before any approved deployment, an owner must confirm billing/plan, required Cloud Build/Artifact Registry/Cloud Run/Functions APIs and deploy/runtime IAM, Scheduler/PubSub prerequisites, authenticated callable transport/invoker policy, Auth providers/authorized domains and required indexes. There is no checked-in Firestore indexes manifest; emulator success does not prove production query/index availability. `weeklyReset` runs Monday 00:00 Asia/Tashkent; stale-session scheduling runs every two hours. Delivery, retries, overlapping writers and financial races remain unverified by this suite. No API enablement or IAM changes ran.

The configured candidate project is `beaming-multiplexer-qsmzh`; database is `ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1`. `.firebaserc` has explicit production/emulator aliases and no default. Local installed-CLI resolution and named demo rules tests pass. The explicit project must still be supplied in a future authorized operation; cached CLI state and cloud environment settings are not certified by local config.

## Coordinated rollout checklist, not execution authorization

1. Certify the selected Cloudflare Workers runtime, dedicated asset boundary and routing; exclude the Node shim from the release path. Review moderate risk decisions, admin scope, scheduler risks and historical inventory. Resolve any data policy/migration in a separate approved plan.
2. Obtain explicit approval for staging/live inspection and then deployment, naming project, **named database**, region, immutable artifact hashes, operators, maintenance controls and recovery criteria. Do not run live checks merely because they are read-only.
3. Confirm a restore-tested backup, secret/environment versions, indexes and the maintenance window. Pause/drain relevant user and scheduled writers through approved controls. An unimplemented maintenance mechanism is a prerequisite, not something already available or active.
4. Rebuild and verify backend with the mandatory predeploy hook. Review exports, region and target; do not deploy stale lib or change the database through environment mismatch.
5. During approved maintenance, deploy the compatible backend first, verify settlement callable availability; deploy strict rules to the explicit named database next; deploy the compatible frontend last. Old browser clients can remain cached, so require refresh/version gating or keep maintenance in effect. Backend/rules/frontend operations are not atomic.
6. Run approved two-account staging/provider smoke tests: deep links, hydration/login, participant consent/chat, dual attendance, exactly one transfer, calendar settlement, unauthorized requests, denied direct writes, upgrade pending state, admin resolution, SSR failures and internal-file denials. Confirm named-database target and balance/ledger conservation. Production smoke tests need separate approval and defined cleanup; do not seed demo users automatically.
7. Reopen only after owner sign-off and monitor auth failures, permission denials, callable errors, settlement duplicates/balance deltas and scheduler behavior. On failure, retain strict rules and compatible callables, hold writes, preserve evidence and use the reviewed recovery/roll-forward plan.

## Verification results

| Check | Result |
| --- | --- |
| Frontend/application + E2E strict typecheck | PASS, zero diagnostics |
| Functions typecheck and automatic compilation before tests | PASS, zero diagnostics |
| Root ESLint | PASS, 0 errors, 13 inherited warnings |
| Separate Functions lint | PASS, 0 errors/warnings after generated-only exclusion |
| Frontend production build | PASS under Node 24; client/SSR/Nitro/prerender/dist |
| Backend unit/security/build-safety suite | 47 passed, 0 failed |
| Root unit suite | 24 passed, 0 failed (22 baseline + 2 focused audit tests) |
| Firestore Emulator rules/callable suite | 18 passed, 0 failed, including named demo database |
| Chromium browser E2E | 7 passed, 0 failed, 0 retries, 1.3 minutes |
| CLI predeploy preparation | PASS; fresh 4 backend artifacts with TypeScript 5.9.3, manifest verified |
| Historical synthetic audit | PASS classification; 4 slots, 3 manual-review candidates; no writes |
| Static release preflight | Expected BLOCKED/exit 1; named target, project alias, backend manifest and settlement exports all verified |
| Offline hosting probe | Expected BLOCKED/exit 1; internal file exposure and SSR error masking reproduced |
| npm audits | Root production exit 0; root full and Functions exit 1 for documented moderates |

Total: **96 passing tests, zero failed/skipped**, preserving all 94 baseline tests. Negative security probes intentionally produce permission-denied logs; build-safety fixture intentionally fails its own invalid TypeScript and asserts prior-artifact preservation. The hosting diagnostic is a separate failing readiness gate, not a passing production-host test.

The separate inherited Functions lint command initially produced 808 errors because its explicit JS extension included TypeScript-emitted formatting. Root ESLint now explicitly ignores only `functions/lib/**`; handwritten backend TypeScript still runs under the same rules. Generated output was not hand-edited, TypeScript strictness was not weakened, and fresh compilation/hash verification remains mandatory.

Logs are outside Git at `%TEMP%/peerswap-stage35-*.log`; browser JSON remains ignored at `e2e/artifacts/results.json`. Production/provider smoke tests, live rules/IAM/index checks, real historical review, managed backup restore tests, Google OAuth, scheduler delivery/concurrency, external signaling/WebRTC and payments were not run. These are documented limits, not silently skipped tests. Existing suites retain zero skipped tests.

## Stage 3.5 files and remaining blockers

Changed existing files: `eslint.config.js` (exclude generated backend only), `scripts/audit-calendar-records.mjs` (two classification gaps), `test/historical-calendar.unit.test.mjs` (two regressions).

New files: `scripts/probe-hosting-shim.mjs`, `docs/HISTORICAL_CALENDAR_AUDIT_RUNBOOK.md`, `docs/STAGE_3_5_DEPENDENCY_RISKS.md`, `docs/STAGE_3_5_DEPENDENCY_RISKS.json`, and this report. Earlier source, rules, manifests/locks, compiled artifacts and reports remain byte-preserved from the stage-start snapshot after final verification.

Final Git/snapshot verification confirms exactly eight Stage 3.5 changed/new files, all 61 baseline files still present, 58 baseline files byte-unchanged and only the three listed existing files intentionally extended. `git diff --check` passes. Build-only route-tree line-ending churn was normalized after confirming its content matches HEAD. HEAD/branch are unchanged.

Production blockers are: unverified Cloudflare Workers runtime/provider contract and exclusion of the unsafe alternate Node shim; absent approved historical inventory/consent reconciliation; residual moderate dependency acceptance/remediation; unverified live named target/environment/region/IAM/indexes; and an unapproved, unrehearsed coordinated rollout/backup/recovery/maintenance plan. Inherited broad admin policy and scheduler/report-state races need explicit review or targeted remediation before release.

**Recommendation: Go for local Cloudflare Workers certification and scoped security remediation; No-Go for production deployment.** The hosting target is confirmed. The next step is to test the actual worker locally with its public asset boundary, then obtain a separately approved offline historical dataset and close the risk/operational gates. No deployment or live-environment action is authorized by this assessment.
