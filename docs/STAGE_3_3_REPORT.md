# PeerSwap Stage 3.3 â€” Browser E2E and release preflight

Date: 2026-11-02, Asia/Tashkent.

Verdict: **local verification passed; production release remains blocked.** No production Firebase data was accessed or changed. No deployment, migration, commit, push, WebRTC upgrade, or payment integration was performed.

## Preserved baseline

The Stage 3.2 report and working tree were inspected before editing. Work remains on `fix/stage-3-2-stabilization`, HEAD `f3c49b20f7f16ddbf924b56d64287141f7b6ce7e`.

All 25 Stage 3.2 changed files were copied into a hash-checked temporary snapshot before Stage 3.3. All remain present: 16 are byte-for-byte unchanged, including `docs/STAGE_3_2_REPORT.md`; nine were extended for this stage. No existing source file was deleted or reset. The existing UID mapping, quota calculation, calendar settlement, backend pretest compilation, and Stage 3.2 regression suites remain intact. No previously locked package version changed; browser/emulator development dependencies were added.

## Isolated environment

The runner starts only local Auth, Firestore, and Functions emulators, with demo project `demo-peerswap`. The emulator database is `(default)`; the production named database is never selected for tests.

| Component          | Endpoint/runtime                                       |
| ------------------ | ------------------------------------------------------ |
| Frontend           | `http://127.0.0.1:3000`, Node 24.22.2                  |
| Authentication     | `127.0.0.1:9099`                                       |
| Firestore          | `127.0.0.1:8080`, Java 21.0.13                         |
| Callable Functions | `127.0.0.1:5001`, actual Node 22.23.4 worker           |
| Firebase CLI       | 14.27.0                                                |
| Browser            | Playwright Chromium, separate Alice/Bob/admin contexts |

Frontend emulator mode is explicit, development-only, and restricted to loopback browser hosts. It replaces project/key/database settings rather than inheriting production settings. Auth, Firestore, and Functions SDKs connect to their emulator endpoints. Backend emulator database selection also fails closed unless the project is a demo project and the host is loopback.

The production build also rejects an enabled emulator flag before Vite builds assets, using Vite's actual production environment-file precedence. The negative guard check exits 1 as intended; the normal production build passes.

Browser HTTP and WebSocket routing blocks non-local traffic. Service workers are disabled. Persistent messages use actual Firestore listeners and rules; the existing local Supabase mock handles ephemeral typing broadcasts. This does not validate hosted Supabase signaling or WebRTC calls.

Admin claims and synthetic fixtures are provisioned through emulator-only clients after hard host/project checks. Legitimate browser writes use enforced Firestore rules, and callable requests travel over HTTP with Auth Emulator tokens. Logs confirm callable authentication `VALID`; the unauthenticated probe receives HTTP 401. The frontend and emulators were stopped after the tests. Test artifacts are ignored by Git.

## E2E results

Final run: **7 passed, 0 failed, 0 skipped, 0 flaky, 0 retries**, 200.2 seconds.

| Journey                                                  | Result and evidence                                                                                                                                                                                                                            |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Registration, login, profile and skill editing           | Alice and Bob register independently through the UI, receive persisted free profiles and 10 PeerPoints each, edit names/bios/skills, and retain edits after logout/login.                                                                      |
| Matching, request and acceptance                         | UI matching finds Bob; the authenticated callable creates a real pending request and increments persisted quota. A requester acceptance probe is HTTP 403; Bob accepts through the UI.                                                         |
| Realtime chat and swap settlement                        | Alice and Bob exchange messages through separate browser contexts and Firestore listeners. First attendance confirmation leaves balances unchanged; the second transfers one point: Alice 9, Bob 11, with exactly one ledger entry.            |
| Calendar booking and settlement                          | Alice creates a slot through the UI; Bob joins. Direct completion and forged attendance are denied. Both confirm through the review modal; balances become 10/10, with one calendar ledger entry.                                              |
| Subscription request and ordinary-user authorization     | UI submits a pending premium request without activating a paid plan. An ordinary user is denied by the admin callable and redirected away from `/admin`.                                                                                       |
| Admin dispute resolution                                 | A second real request is accepted by Bob; Alice records a no-show through the UI. A separately authenticated admin resolves the dispute, producing one settlement and balances 9/11.                                                           |
| Duplicates, decline, quota and unauthenticated transport | Repeat swap/calendar calls conserve balances and ledger count. Bob declines a third request through the dashboard, preserving the cancelled record. A fourth request is rejected by the free quota. Missing-auth callable request is HTTP 401. |

The final evidence attachment records three settlement ledger entries, Alice's weekly usage of three, free-plan status, zero uncaught browser errors, and no attempted remote Firebase/Firestore/Auth/Supabase connections. `e2e/artifacts/results.json` is the local machine-readable report. Traces/screenshots are retained on failure only. The historical Python test now delegates to the isolated runner and refuses `BASE_URL` overrides.

## Bugs reproduced and fixed

1. **Pre-hydration auth form submission.** The first browser run submitted the native form to `/signup?` before React attached its handler. Signup/login inputs and actions now wait for auth initialization, preventing premature submission and lost input.
2. **Requester could impersonate partner consent.** An authenticated browser REST probe changed its own pending request to accepted with HTTP 200. Rules now require the invited partner for that transition. The requester-only demo acceptance action was removed; cancellation transitions are constrained so cancelled sessions cannot be reopened.
3. **Empty chat query was denied.** The listener received a rules `Null value` error because a collection list query evaluated individual message-ID validation. List authorization now checks parent-session membership; individual document operations still validate IDs. Both session and calendar message queries have outsider/spoofing regressions.
4. **Partner decline attempted a forbidden delete.** The dashboard used `deleteDoc`, but deletion was only permitted to the requester of a pending request. Decline now updates the existing status to cancelled. The browser journey verifies this path. The sessions cancellation handler also now writes cancelled rather than reopening pending.
5. **Emulator transport was absent.** Explicit SDK connections and a demo-only backend database branch allow real Auth/callable/rules testing without production credentials or database selection. Normal production configuration is unchanged.

Test harness corrections included current Uzbek labels, port 3000, the one-point learner-to-teacher economy, explicit hydration readiness, a correct report path, and ignoring generated browser artifacts in the Vite watcher.

## Verification matrix

| Check                          | Runtime                                     | Result                                                                       |
| ------------------------------ | ------------------------------------------- | ---------------------------------------------------------------------------- |
| `npm run typecheck`            | Node 24.22.2                                | PASS; strict app and E2E TypeScript checks, 0 diagnostics.                   |
| `npm run lint`                 | Node 24.22.2                                | PASS; 0 errors, 13 unchanged warnings.                                       |
| `npm run build`                | Node 24.22.2                                | PASS; client, SSR, Nitro and dist preparation; prerendered index 4345 bytes. |
| `npm test --prefix functions`  | Node 22.23.4                                | PASS; fresh backend compilation and 44 backend/security tests.               |
| `npm run test:unit`            | Node 24.22.2                                | PASS; 18 quota, emulator-guard, and historical-classification tests.         |
| `npm run test:emulator`        | Node 24.22.2 + Java 21                      | PASS; 17 Firestore integration/security tests, including all prior 13.       |
| `npm run test:e2e`             | Node 24 frontend/browser, Node 22 Functions | PASS; 7 browser journeys.                                                    |
| `git diff --check`             | Git                                         | PASS.                                                                        |
| Offline calendar fixture audit | Node 24.22.2                                | PASS; four synthetic records classified, three require review.               |
| Read-only release preflight    | Node 24.22.2                                | BLOCKED, expected exit 1; no deployment attempted.                           |
| Production dependency audits   | npm registry only                           | Findings remain; see below.                                                  |

**86 tests passed in total, none failed in final verification.** The original 65 tests remain included. Negative security probes intentionally produce permission-denied logs; their required outcomes are asserted by tests.

## Node compatibility assessment

Installed `@firebase/app` 0.16.3 and `@firebase/rules-unit-testing` 6.0.0 declare Node `>=24.12.0`. Functions declare Node 22, and the installed server SDKs support it. Firebase's [Functions runtime documentation](https://firebase.google.com/docs/functions/manage-functions#set_nodejs_version) lists Node 22 as supported.

The compatible split is implemented: root `engines.node >=24.12.0` and `.nvmrc` 24.22.2 for frontend/SSR tooling, with `functions/.nvmrc` 22.23.4 and the existing Functions Node 22 engine. The E2E runner verifies `PEERSWAP_FUNCTIONS_NODE` is genuinely Node 22 and starts the Functions worker with that executable. It runs Vite and Playwright using the root runtime. There is no reason to downgrade Firebase or change Functions to an unsupported runtime merely to use one Node version everywhere.

The frontend's actual hosting platform still needs confirmation: the build emits a Cloudflare Nitro target and a Node-oriented dist shim. A successful local Node build does not prove production edge-host compatibility or hosting configuration.

## Historical calendar review and migration requirements

No production records were read. The repository contains no historical production calendar export to inspect. Actual production counts, balances, existing rule versions and attendance provenance are therefore **unknown**, not verified clean.

An offline-only audit tool was added. It imports no Firebase SDK, accepts only an explicit local JSON file, classifies records, and never writes input records or database data. It identifies completed sessions without ledgers, active legacy attendance flags, old/unknown statuses such as joined, invalid participants/costs, duplicated ledgers, and ledger/state/role conflicts. The four-record synthetic fixture produces three manual-review candidates and one consistent settled record. Those numbers describe test data only.

Before rollout, an owner-approved offline export must be reviewed. Completed legacy sessions must not be retroactively charged automatically. Active slots with client-written confirmation flags require provenance review and an explicitly approved re-confirmation/reset policy. Status conversion, ledger reconciliation or any backfill must be designed separately, backed up, reviewed and approved. No migration script or automatic historical repair was implemented.

## Remaining security and release risks

- `npm audit --omit=dev --json` for the root reports nine affected dependency entries: eight high and one moderate. High-severity entries include Firebase/Firestore's gRPC dependency chain, re2js, undici, Vite and Zod. Advisory examples: [gRPC auth context](https://github.com/advisories/GHSA-m9gg-hp2v-232j), [undici TLS options](https://github.com/advisories/GHSA-2m5v-pch6-74hx), [Vite Windows editor path](https://github.com/advisories/GHSA-587h-7wmj-h5pm), [Zod resource exhaustion](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5).
- The functions production dependency audit reports ten affected entries: one high and nine moderate. The high finding is [body-parser compressed-body denial of service](https://github.com/advisories/GHSA-27r3-jxmh-p828); moderate findings include the uuid chain. Counts are per dependency graph and are not summed as unique advisories. Exploitability was not established in this stage. They require triage/remediation before release. Some suggested fixes are major or even incompatible downgrades; no blind `audit fix --force` or broad SDK upgrade was performed.
- `firebase.json` does not explicitly target the application's named Firestore database. Deploying its rules without correcting the target could protect the wrong database. The production firebase.json and deployed configuration were left unchanged; the local rule-source changes are listed above.
- Production Functions deployment has no mandatory predeploy build hook. `npm test` protects its own fresh output, but an independent deployment command can still use stale `functions/lib` artifacts.
- Legacy calendar attendance and settlement provenance are unverified. Calendar bookings still do not consume the swap-request weekly quota; that policy remains unchanged.
- Session resolution still leaves related report documents for a separate admin action, and retained no-show flags can keep resolved sessions visible in the admin list. The browser test verifies session/economy resolution, not automatic report closure.
- Admins retain broad trusted writes under the existing rules, including economy/ledger administration. Least-privilege restructuring was outside this stage.
- Scheduled stale-session handling still performs separate non-transactional session/report writes; its overlap with settlement and cloud scheduler delivery was not tested. No scheduler upgrade was made.
- Thirteen existing lint warnings remain: twelve Fast Refresh export warnings and one matches-page hook dependency warning.

## Tests not run / limits

- Production Firebase, deployed rules, IAM, billing, indexes and actual hosting were not queried. The emulator does not prove production IAM/index deployment correctness.
- No real historical production inventory was available under the safety constraints.
- Google OAuth and third-party identity/network flows were not tested; email/password Auth Emulator flows were tested.
- Cloud Scheduler/PubSub delivery is not started by this suite; the CLI explicitly ignores the two scheduled endpoints. Their real scheduled execution is unverified.
- WebRTC media, hosted Supabase signaling, cross-device networking, TURN, screen recording, and browser engines other than Chromium were not tested or upgraded.
- Payments were not integrated or tested; the subscription test only proves safe pending requests without paid-plan activation.
- The browser suite uses the real development frontend plus real emulator HTTP callables. The production build/SSR check is separate; there was no deployed production-browser smoke test.

## Deployment preflight checklist

- [x] Preserve Stage 3.2 work, strictness, current architecture and UI.
- [x] Fresh backend build contains both settlement callables.
- [x] Authenticated two-user exchange, chat, quotas, calendar and admin paths pass locally.
- [x] Forbidden consent/completion/attendance/outsider operations are denied by actual rules.
- [x] Frontend Node 24 and Functions Node 22 compatibility verified separately.
- [x] Frontend build, strict typechecks, lint and all test suites pass.
- [ ] Triage and remediate production dependency advisories with scoped upgrades and regression verification.
- [ ] Review an approved offline historical export and approve a migration/re-confirmation policy.
- [ ] Confirm the intended Firebase project, named database, callable region, rules target, required indexes and IAM through an approved release process.
- [ ] Add and review an explicit named-database rules target and mandatory Functions predeploy compilation. These production configuration changes are not made here.
- [ ] Confirm frontend hosting target and its compatible runtime; ensure emulator mode is absent from production builds.
- [ ] Approve a maintenance window and coordinated rollout. Firebase backend, rules and separately hosted frontend are not an atomic deployment.
- [ ] During maintenance, deploy backend supporting both existing and new callers, then protective rules to the confirmed named database, then the compatible frontend; verify before reopening traffic. Do not run these steps without explicit deployment approval.
- [ ] Review rollback/roll-forward behavior: do not restore permissive rules to support an old browser bundle. Keep strict rules and compatible settlement endpoints while recovering the frontend.
- [ ] Complete an approved staging smoke test and decide how to handle pending reports and legacy slots before release.

## Exact Stage 3.3 file changes

This list is relative to the preserved uncommitted Stage 3.2 snapshot, not just HEAD. Nine existing Stage 3.2 files are extended; the other sixteen remain unchanged. Compiled output is regenerated, not edited by hand.

| File                                             | Purpose                                                                           |
| ------------------------------------------------ | --------------------------------------------------------------------------------- |
| `.gitignore`                                     | Ignore local browser artifacts/session traces.                                    |
| `.nvmrc`                                         | Root Node 24.22.2 selection.                                                      |
| `functions/.nvmrc`                               | Functions Node 22.23.4 selection.                                                 |
| `package.json`                                   | Runtime engine, Playwright/CLI dependencies, checks and audit/preflight commands. |
| `package-lock.json`                              | Add locked development tooling; retain pre-existing package versions.             |
| `firebase.test.json`                             | Auth/Firestore/Functions loopback emulator configuration.                         |
| `src/lib/firebase-environment.ts`                | Fail-closed demo-only emulator settings.                                          |
| `src/lib/firebase.ts`                            | Auth and Firestore emulator connections.                                          |
| `src/lib/functions.ts`                           | Functions emulator connection.                                                    |
| `src/integrations/supabase/client.ts`            | Local mock signaling in emulator mode.                                            |
| `functions/src/index.ts`                         | Guarded demo/default emulator database selection.                                 |
| `functions/lib/index.js`                         | Regenerated backend entry.                                                        |
| `functions/lib/index.js.map`                     | Regenerated source map.                                                           |
| `firestore.rules`                                | Partner-only acceptance, cancellation lifecycle, authenticated chat queries.      |
| `src/routes/signup.tsx`                          | Prevent auth form submission before hydration/initialization.                     |
| `src/routes/login.tsx`                           | Same auth readiness protection.                                                   |
| `src/routes/sessions.tsx`                        | Remove requester demo acceptance; correct cancellation status.                    |
| `src/components/UserDashboardSwapsAndSkills.tsx` | Persist decline/cancellation rather than forbidden deletion.                      |
| `vite.config.ts`                                 | Keep generated browser artifacts out of the dev watcher.                          |
| `e2e/run.mjs`                                    | Split-runtime emulator orchestration.                                             |
| `e2e/execute.mjs`                                | Local frontend startup, browser invocation and cleanup.                           |
| `e2e/playwright.config.ts`                       | Chromium configuration, reports, failure artifacts, no retries.                   |
| `e2e/tsconfig.json`                              | Strict E2E typecheck.                                                             |
| `e2e/fixtures.ts`                                | Guarded emulator fixtures and isolated browser contexts.                          |
| `e2e/peerswap.spec.ts`                           | Seven real browser journeys and security probes.                                  |
| `e2e/full_flow.py`                               | Safe compatibility wrapper replacing the outdated external-server flow.           |
| `e2e/README.md`                                  | Reproduction and safety instructions.                                             |
| `e2e/fixtures/historical-calendar.json`          | Synthetic historical audit input.                                                 |
| `scripts/audit-calendar-records.mjs`             | Offline classification; no database writes.                                       |
| `scripts/release-preflight.mjs`                  | Read-only static release gates; expected blocked verdict.                         |
| `scripts/check-production-env.mjs`               | Reject emulator-enabled production builds before emitting assets.                 |
| `test/firestore-rules.test.mjs`                  | Four added consent/decline/chat regressions.                                      |
| `test/emulator-environment.unit.test.mjs`        | Four emulator configuration guards.                                               |
| `test/historical-calendar.unit.test.mjs`         | Six offline audit regressions.                                                    |
| `docs/STAGE_3_3_REPORT.md`                       | This verification and readiness report.                                           |

Recommended next stage: security dependency remediation and release-gate closure, followed by an approved staging rollout. New payments and WebRTC work should wait until those gates are resolved.
