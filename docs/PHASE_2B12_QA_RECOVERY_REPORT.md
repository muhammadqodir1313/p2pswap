# PeerSwap — Phase 2B.1.2 QA Recovery

24 November 2026, Tashkent

**Phase 2B.2 decision: NO-GO.** Host-only recovery passed 69 emulator-backed Rules and security tests and the callable HTTP integration suite. Host memory prevented the headful Chrome run, so the dashboard and three baseline browser journeys remain unverified.

## Scope and preserved results

Recovery ran directly on the existing Windows host from `D:\for_work\taqdimotlar\p2pswap`, with temporary QA inputs derived from the current working tree and the installed dependencies. No Windows Sandbox session, VM, or separate desktop was launched, accessed, or altered during recovery. The prior guest remained untouched. The existing landmark repair, D4.1 fixture update, screenshots, TypeScript and scoped ESLint results, production build, 90 application unit results, 96 Functions unit results, and 113 synthetic browser checks were preserved. [Previous QA report](PHASE_2B12_INTEGRATION_REGRESSION_QA_REPORT.md).

## Infrastructure findings

The previous compiled browser artifact paired an HTML entry from a production build with a different development asset directory. Recovery used Vite development mode on `127.0.0.1:3000`, with a separate cache and no compiled artifact. The disposable frontend mapped the existing emulator selection to `demo-peerswap-chat-qa-2b12`. Firestore Rules and onboarding used separate synthetic projects. No live credentials, existing emulator data, or Demo Day snapshots were staged.

The Firestore-only run verified the exact Rules source at its loopback emulator endpoint. Firebase CLI’s default Functions discovery checked `0.0.0.0`, which the Node egress guard denied. Switching the installed CLI to file-based discovery resolved startup while preserving the guard. The backend retry verified Auth health, the unauthenticated callable response, the exact Rules source and the three loopback endpoints before it ran callable assertions. Host Chrome is Google Chrome 157.0.8103.80. The browser runner is configured for Playwright’s `chrome` channel, a headful temporary profile, isolated contexts and a deny-only loopback proxy. Positive Chrome SDK binding is a separate requirement.

## Completed host checks

| Suite | Result | Evidence |
|---|---|---|
| Firestore Rules | **12 passed across both runs.** Eleven passed initially. The named database case stopped before authorization assertions because the disposable app configuration supplied `(default)`. It passed on a targeted retry after the staging value was aligned with the copied deployment manifest. | [Initial Rules log](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/results/firestore-rules.log) · [Named database rerun](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/results/firestore-rules-named-rerun.log) |
| Onboarding Rules | **5 passed.** The emulator exercised owner writes, unauthorized write denial and onboarding restrictions using synthetic identities. | [Onboarding log](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/results/onboarding-rules.log) |
| Callable HTTP integration | **1 suite passed.** Synthetic Auth signup, unauthenticated and outsider denial, request creation and recipient-only acceptance, idempotent acceptance with one saved introduction, private send, read acknowledgement, replay and unchanged balances. | [Callable test log](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/results/chat-consent.http.mjs.log) · [Server bindings](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/results/host-server-binding-backend.json) |
| Consent and chat security | **50 passed.** The reduced Auth and Firestore stack exercised consent, Rules, private access, blocking and finance/session containment with the checked-in Functions code. | [Consent test log](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/results/chat-consent.emulator.log) · [Auth and Firestore binding](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/results/chat-learning-rules-binding.json) |
| Learning Rules | **2 passed on targeted retry.** The initial temporary namespace substitution also changed the mock pilot token. The checked-in Rules require the original pilot audience and issuer. The retry retained the new storage namespace, supplied the approved mock claims, and checked that the new namespace's audience was denied. It covered both default and named databases with the unchanged Rules. | [Initial Learning log](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/results/learning-rules-wrong-audience.log) · [Passing rerun](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/results/learning-rules.log) |
| Node egress guards | **PASS.** The guard rejected reserved IPv4 transport in a spawned Node process, reserved IPv6 transport in the parent and a synthetic DNS lookup. | [Preflight and Rules runner](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/rules-probe.cjs) |

[Exact Rules read-back](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/results/rules-binding.json) · [Firestore emulator lifecycle](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/results/rules-emulators.log).

## Reproduction and change inventory

The recovery harness used Node 24 for the app and tests, Node 22 for Firebase CLI and Functions, the existing Java runtime, and the cached Firestore emulator. It inspected the test ports before launch, selected only loopback bindings, and let `firebase emulators:exec` shut down its own services. The staged copies use a synthetic project and isolated development cache. The source selectors, Rules and security assertions were retained.

The repository deliverable is this report. The test harness, copied source and logs are in the temporary QA directory. [Rules runner](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/run-rules.ps1) · [Callable and headful browser runner](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/run-qualified.ps1) · [Integration assertions and binding checks](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/host-runner-qualified.cjs) · [Chrome isolation configuration](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/playwright-local.cjs).

The launcher initially proposed explicit process-tree cleanup and was rejected by the tool with `blocked by policy`. The host runs used the Firebase CLI's supported lifecycle via `emulators:exec`, which handled normal startup and shutdown. No host security policy or permissions change was required. Git HEAD stayed at `f3c49b20f7f16ddbf924b56d64287141f7b6ce7e`. All 1,473 pre-existing Git status entries and the 278 staged repository file hashes were preserved. No app code, Rules, indexes, Functions, or existing tests changed in the repository. No production access, package installation, Demo Day reset, deployment, commit, push, merge, or branch switch occurred. [Integrity record](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/results/recovery-integrity.json).

## Outstanding browser verification

| Suite or gate | Result |
|---|---|
| Headful Chrome network containment and exact SDK binding | **Blocked on host RAM.** Chrome was not launched. The combined stack fell to about 1,028 MiB available and 93% committed before a browser could open. |
| `discovery.browser.mjs` | **Unexecuted.** Authenticated Discover filtering, profiles, and onboarding browser persistence remain open. |
| `chat-requests.browser.mjs` | **Unexecuted.** The browser request lifecycle and dashboard deep links remain open. |
| `chat-workspace-mvp.browser.mjs` | **Unexecuted.** Browser notifications, account-switch cache isolation, reconnect and error behavior remain open. |
| Phase 2B.1.2 dashboard integration | **Unexecuted.** Real-data preview isolation, dashboard read-only behavior, and the dock in an actual conversation remain open. |

The final host sample recorded 1,886 MiB available and 86% committed with zero QA listeners. The pre-existing guest memory process accounted for about 2.4 GiB and was left untouched. The next browser run requires more available host memory for one Vite process, one emulator stack, and one headful Chrome instance. There are no new host Chrome screenshots and no physical-device results. [Browser capacity and port evidence](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/results/browser-capacity.json).
