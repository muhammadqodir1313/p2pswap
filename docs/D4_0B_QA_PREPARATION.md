# D4.0B — Isolated QA preparation and gate report

## A. Summary

**D4.0B PARTIAL — ENVIRONMENT PREPARED, QA BLOCKED**

2026-11-15. Gate A static contracts and disposable backend compilation are prepared.
Gate B outbound containment is NOT proven. The launcher intentionally refuses runtime
startup, with no environment-variable or JSON attestation override. No emulators,
accounts, fixture records, authenticated browsers or production connections were run.
Do not interpret this report as authenticated QA certification or permission to start D4 navigation.

The host inspection found an active physical network adapter and enabled Windows Firewall
profiles whose default outbound action was reported as NotConfigured. Neither this
inspection nor browser interception establishes effective process-wide containment.
No Docker or WindowsSandbox command was found; a wsl.exe command alone is not evidence
of a configured isolated environment. Host firewall/network settings were not changed.

## B. Files changed

New files:

- `firebase.d4-qa.json`: dedicated loopback Auth/Firestore/Functions/Hub/logging config;
  existing Rules/index files, default database, disabled UI, no import/export settings.
- `scripts/d4-qa/contract.mjs`: exact project/endpoints, inherited-conflict rejection,
  minimal child environment, browser-origin policy and closed Gate B.
- `scripts/d4-qa/prepare.mjs`: explicit-project CLI, vacant-port checks, disposable
  source copy/build and complete source/output inventory; no service startup code.
- `scripts/d4-qa/scenarios.json`: ten declarative scenario definitions and six widths;
  NOT an executable seeder and NOT verified fixtures.
- `functions/src/d4-qa.ts`: pure QA backend environment/identity validation.
- `test/d4-qa.unit.test.mjs`: configuration, negative identity/environment tests,
  origin policy, closed containment gate and occupied-port ownership checks.
- This report/runbook.

Modified existing files (preserve their earlier uncommitted changes):

- `src/lib/firebase-environment.ts`: exact D4 QA selector; rejects missing QA flags,
  missing/wrong project, production builds and non-approved browser host.
- `src/lib/firebase.ts`: supplies QA selector, exact development-only chat allowance,
  asserts reused client app project before service initialization.
- `functions/src/index.ts`: QA-only explicit project and emulator-only credential;
  checks actual Admin app/database identity before returning the QA database handle.
- `functions/src/chat.ts`: exact D4-only local chat allowance with backend guard.

No production configuration, Rules, indexes, authentication/provisioning business logic,
PeerPoints, subscriptions, Calendar logic, UI, dependencies or retained Demo Day scripts
were changed. Current public chat gates remain closed outside approved emulator modes.

## C. Identity, endpoint and containment evidence

Project: `demo-peerswap-d4-qa`. Database: `(default)`.

| Purpose                         | Loopback port |
| ------------------------------- | ------------- |
| Future frontend                 | 3400          |
| Auth                            | 9397          |
| Firestore                       | 8387          |
| Functions, intended us-central1 | 5387          |
| Hub                             | 4427          |
| Logging                         | 4527          |
| Firestore WebSocket             | 9350          |

All ports were temporarily bound and released successfully by Gate A preparation.
This is availability evidence, not a permanent reservation; a future runtime launcher
must recheck immediately before starting services and refuse conflicts.

The environment constructor copies only SystemRoot/WINDIR/COMSPEC/PATHEXT from the
parent, then sets documented QA identity/endpoints, explicit executable directories,
temporary HOME/USERPROFILE/APPDATA/LOCALAPPDATA/TMP/TEMP/TMPDIR, cloud-config paths,
dead metadata endpoint, CI and update-notifier settings. It does not spread process.env.
Cloud credentials/config, NODE_OPTIONS/NODE_PATH and conflicting project/emulator flags
are rejected without printing values. Other inherited variables are omitted.
No proxy is claimed as an isolation boundary. No existing ADC cache is imported.

Client/Admin identity assertions are implemented and pure guards tested. Actual live
SDK identities, Auth connections, Firestore routing and Functions HTTP endpoints are
NOT runtime verified, because Gates C/D were not entered. The browser origin helper
is tested but is not yet wired to an authenticated D4 runner.

The backend currently rejects FIREBASE_CONFIG completely in D4 mode. The Firebase CLI
may inject its own runtime configuration. Before Gate C, distinguish trusted CLI-generated
configuration from inherited configuration and validate its exact project without allowing
arbitrary configuration. Do not silently weaken this check to make startup succeed.

### Required containment procedure before continuing

Use a disposable VM with its virtual network adapters removed/disconnected at the
hypervisor, with the frontend, browser, Node 22/24, Java and ALL emulators inside that VM.
Copy reviewed source and already installed tools as an offline bundle. Do not map user
profiles, cloud credential directories, writable host directories or clipboard credentials.
Loopback inside the VM remains available. Disable shared host networking, NAT, bridged
interfaces and forwarding. This is a proposed procedure, NOT evidence it happened here.

Collect and review hypervisor configuration plus guest adapter, route and DNS inventory.
Before importing any SDK or starting emulators, use bounded negative probes from the
actual Node/Java/browser executables to external DNS, external IP/HTTP/TLS/WebSocket
destinations and metadata addresses (including link-local). Verify loopback still works.
Record process ownership and firewall/packet evidence. A few failed external probes by
themselves are insufficient: the disconnected virtual-network boundary must also be proven.
Revalidate after any network/configuration change. No authenticated test may precede this.

Once that environment is available, implement and review a containment-aware runner;
the current unconditional Gate B stop must not be replaced with a user-set success flag.
No host network reconfiguration was authorized or performed in this phase.

## D. Verification and reproducible commands

Use installed Node 24 for frontend/check tooling and an absolute installed Node 22 path
for disposable backend compilation. No dependency installation is performed.

```powershell
# Substitute absolute installed Node paths; do not set cloud/emulator environment variables.
& <Node24> --experimental-strip-types --test test/d4-qa.unit.test.mjs test/emulator-environment.unit.test.mjs test/demo.unit.test.mjs
& <Node24> node_modules/typescript/bin/tsc --noEmit --incremental false
& <Node22> functions/node_modules/typescript/bin/tsc --noEmit -p functions/tsconfig.json
& <Node24> scripts/d4-qa/prepare.mjs --prepare --project=demo-peerswap-d4-qa --node22=<absolute-Node22-path>
```

Preparation copies backend source/config/build helper only into a new OS-temporary
directory, links installed dependencies for compiler access, and executes the existing
preparation helper in a fresh minimal child environment. It never executes the backend
SDK entrypoint. Output manifest hashes and every .ts -> .js/.js.map pair are checked.
The current workspace's functions/lib is untouched. No source omission in tsconfig
caused the historical gap: its include already covers src recursively. The existing
manifest simply predates the seven Calendar V2 sources.

Observed first disposable build: 17 sources, 34 output artifacts, seven Calendar V2 sources.
Evidence directory: `C:/Users/farho/AppData/Local/Temp/peerswap-d4-qa-TsPrAq`.
`preparation.json` explicitly records no services/fixtures and no runtime identity verification.

The `--start` command was exercised as a negative test: exit 1, `GATE B BLOCKED`, before
any runtime process or temporary runtime workspace was created.

Final checks:

| Check | Result |
| --- | --- |
| Targeted D4/emulator/demo unit invocation before the occupied-port test was added | 19 passed, 0 failed |
| Full existing root unit command, including all eight new D4 tests | 182 passed, 0 failed; preserves 174 existing tests |
| Frontend TypeScript, no emit/incremental disabled | PASS |
| E2E TypeScript, no emit/incremental disabled | PASS |
| Backend TypeScript, no emit | PASS |
| ESLint on the eight changed/new code files | PASS |
| Disposable backend compilation/completeness | PASS: 17 sources, 34 outputs, seven Calendar V2 modules |
| Runtime launch refusal at Gate B | PASS negative check: expected exit 1 |

The Node strip-types unit import of the pure backend helper emits a harmless
MODULE_TYPELESS_PACKAGE_JSON warning. Do not change the Functions CommonJS package
contract to silence it. Backend SDK execution/security suites, frontend production build,
runtime smoke tests, authenticated E2E and emulator integration tests were NOT EXECUTED;
they are not claimed as passing. No UI/build configuration/dependency was changed.

## E. Fixture coverage and E2E maintenance still pending

All ten requested states are described in scenarios.json, with synthetic `.example.test`
addresses and no passwords. No accounts or scenario records exist from this phase.
Provisioning must eventually use the existing application function without changing its
initial allocation; generate credentials only in ephemeral test memory. Use local callables
for request/accept/block/message paths rather than treating Admin fixture writes as Rules tests.

Future D4 E2E must explicitly navigate `/dashboard` -> `/matches` before Discovery filters.
Use actual `/profile`, `/chats`, validated conversation deep links and `/calendar` preview.
Keep hidden legacy sessions/subscription/admin workflows disabled. The existing Demo Day
two-user checker is untouched. The chat-unavailable fixture needs a separately approved
QA selector variant: the current D4 selector intentionally requires chat enabled.

Required widths: 375, 390, 768, 1023, 1024, 1440. Add keyboard/focus restoration,
console-error, exact-origin HTTP/WebSocket guards and screenshots in the future runner.
No existing passing count certifies these new scenarios. No navigation implementation added.

## F. Remaining risks and gates

| Item                                       | Severity      | Status / mitigation                                                                                                              |
| ------------------------------------------ | ------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Process-wide external egress               | High          | Gate B blocked; prove disconnected VM boundary before startup.                                                                   |
| CLI-injected config and actual SDK binding | Medium        | Gate C pending; validate trusted generated config and live SDK identities.                                                       |
| Executable fixtures/browser runner         | Medium        | Deferred at Gate B; scenario definitions alone do not meet authenticated QA requirements.                                        |
| Runtime lifecycle/cleanup                  | Medium        | No service lifecycle exists yet. Future runner must own process trees and fail on occupied ports; no implicit snapshot handling. |
| Production readiness                       | Informational | Unchanged NO-GO; this phase is local infrastructure only.                                                                        |

Gate A static tests/build: prepared. Gate B: blocked. Gates C and D: not entered.

## G. Rollback and interrupted-run recovery

Do not use git reset/clean/checkout to roll back this phase: this checkout has extensive
prior uncommitted work. Remove only the seven new D4.0B files listed above after review;
reverse only the D4-specific hunks in the four existing files. Keep all earlier changes.

There are no emulator processes, accounts or runtime snapshots to stop/restore. Compiler
children ran synchronously and exited. Build-only temporary directories are retained for
evidence. Before removing one, verify its resolved absolute path is under the OS temporary
directory, its name starts peerswap-d4-qa-, and D4_QA_OWNER.json identifies this project
with purpose disposable-build-only. Never follow/delete the node_modules junction target;
remove the owned junction itself before any reviewed directory cleanup. No cleanup was run.

If a future runtime run is interrupted, identify only recorded launcher-owned PIDs and
their start times before terminating their trees. Never kill all Node/Java processes or
unknown port owners. Fresh QA must not import Demo Day exports or retain authentication state.

## H. Next action

Provide/prove the disposable offline VM containment boundary, then review and implement
the runtime runner, trusted CLI config validation, executable fixtures and current-route
browser suite. Re-run Gate A for that changed bundle, then Gates B/C/D in order.

**D4.0B PARTIAL — ENVIRONMENT PREPARED, QA BLOCKED.**
