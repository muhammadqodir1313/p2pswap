# PeerSwap — Phase 2B.1.2 Integration & Regression QA

24 November 2026, Tashkent

## Executive summary

**Phase 2B.2 decision: NO-GO.** The Phase 2B.1 shell and mobile presentation passed the local browser fixtures after a landmark fix and a historical fixture update. TypeScript, scoped ESLint, the production build, 90 application unit tests, and 96 Functions unit tests passed. The isolated emulator stack started, but the browser SDK binding gate stopped the integration run before authenticated assertions. Real-service integration and security regression coverage remain open.

## Baseline

The review used the Phase 2B.1 implementation and mobile refinement reports, the repository instructions and product brief, the Master PRD v1.6 requirements reproduced in the Phase 1 audit brief, and earlier Phase 2A.2 and D4.3B QA findings. The repository brief describes an earlier design scope. The current phase approvals govern the persistent dock, Skill Exchange-first Home, and feature gates. [Product brief](../PRODUCT.md) · [Phase 2B.1 implementation](C:/Users/farho/AppData/Local/Temp/peerswap-phase2b1-1e64ced1/PHASE_2B1_IMPLEMENTATION_REPORT.md) · [Mobile refinement](PHASE_2B1_MOBILE_NAVIGATION_REFINEMENT_REPORT.md) · [Phase 1 audit brief](C:/Users/farho/.codex/attachments/e751775d-48c5-4e88-ad29-0dba24548f20/Pasted%20text.txt) · [D4.3B QA](D4_3B_TARGETED_QA_REPORT.md).

The approved emulator browser baseline comprises `discovery.browser.mjs`, `chat-requests.browser.mjs`, and `chat-workspace-mvp.browser.mjs` on isolated Auth, Firestore, and Functions. Phase 2A.2 documented source-level defects and recorded zero runtime cases. Its repair plan requires a fresh isolated run of each original spec before repairing confirmed fixture failures. The checkout began on `fix/stage-3-2-stabilization` at `f3c49b20f7f16ddbf924b56d64287141f7b6ce7e` with 1,469 existing status entries. [Phase 2A.2 qualification](C:/Users/farho/AppData/Local/Temp/peerswap-phase2a2-e4c8d6f6b8/PHASE_2A2_VERIFICATION_REPORT.md).

## Regressions and repairs

| Finding | Root cause and correction |
|---|---|
| D4.1 fixture failed to bundle | Home began importing directory and peer hooks from the chat data module. The fixture now provides inert equivalents and retains its Firebase-bundle and network assertions. |
| D4.1 layout assertions described a superseded interface | The historical fixture expected the dock to disappear in conversations, targeted an obsolete mobile header and sidebar geometry, and assumed a dark sheet. It now checks the approved persistent dock, active Chats link, notification access, composer clearance, breakpoint and light and dark sheet surfaces. Existing feature-gate, error, route, network, keyboard, focus and accessibility assertions remain. |
| Mobile shell had two banner landmarks | Both the mobile brand and notification strip and the workspace toolbar were exposed as banners. The strip now uses a localized navigation landmark, which also keeps its brand link and notification control inside a landmark. Shell and More axe checks found zero violations after the repair. |

Application changes are limited to [AppNavigation.tsx](../src/components/AppNavigation.tsx). The revised fixture is [d41-navigation.browser.mjs](../e2e/d41-navigation.browser.mjs). This report and its screenshots are the other repository deliverables.

## Static and browser presentation verification

| Check | Result |
|---|---|
| Application TypeScript and E2E TypeScript | **PASS.** Both exit codes 0. |
| Scoped ESLint | **PASS.** Navigation component and revised D4.1 fixture. |
| Application unit tests | **90 passed.** Targeted navigation, dashboard, workspace, chat behavior, and product gates. |
| Functions unit and security suites | **96 passed.** Fresh Functions compilation followed by local Node tests, including security hardening and gated capabilities. These are unit results. |
| Production build | **PASS.** Production environment validation, Vite client and SSR builds, and distribution preparation in a disposable local copy. |
| D4.1 browser fixture | **78 passed.** Playwright exercised the current shell and its inert data adapters at 320, 360, 375, 390, 430, 768, 1,023, 1,024 and 1,440 px. Covered fixed placement, active destination, desktop geometry, guarded routes, More, notifications, focus and mobile composer clearance. |
| Mobile presentation fixture | **35 passed.** The layout and composer were exercised with inert adapters across the seven requested widths in Uzbek and English and in light and dark themes. The suite covered scrolling, keyboard resize and pan simulation, injected safe-area insets, reduced motion, and More focus restoration. This run preceded the final semantic landmark correction. D4.1 subsequently verified the corrected shell. |

[Static exit codes](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-c2657eb3/results/host-final-exits.json) · [Application unit log](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-c2657eb3/results/units.log) · [Functions unit log](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-c2657eb3/results/functions-local.log) · [Build log](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-c2657eb3/results/production-build.log) · [D4.1 case results](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-c2657eb3/presentation/d41-fixture/results.json) · [Mobile presentation case results](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-c2657eb3/presentation/fixture-mobile-navigation/after/checks.json).

## Screenshots

All three screenshots below use synthetic fixtures. The conversation screenshot verifies the dock and composer layout.

| Home at 390 px | Open conversation at 390 px | More at 390 px |
|---|---|---|
| [Home](evidence/phase2b12/fixture-dashboard-390.png) | [Conversation](evidence/phase2b12/fixture-conversation-390.png) | [More](evidence/phase2b12/fixture-more-390.png) |

Device keyboard and safe-area geometry were simulated in Chromium. Physical Android and iOS devices and manual screen readers were outside this run.

## Isolation and test environment

One Windows Sandbox guest, `8c084e44-0a8c-4404-80bb-781e8b56894d`, was launched with 3,072 MB, disabled networking, clipboard, vGPU, and device redirection. The host had 5,202 MiB available before launch. The sandbox used read-only sanitized inputs and a dedicated writable evidence folder. Network inventory across Windows compartments showed loopback IP interfaces and routes only. The virtual WAN miniports had no associated IP interfaces, addresses, or routes. Guest-local HTTP worked. Reserved IPv4 and IPv6 probes were unreachable in parent and child processes, the synthetic DNS probe returned `ECONNREFUSED`, and Edge denied the browser HTTP, IPv6 HTTPS, and WebSocket probes. [Sandbox configuration](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-c2657eb3/local-only.wsb) · [Containment evidence](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-c2657eb3/results/containment.json) · [Microsoft Sandbox configuration](https://learn.microsoft.com/en-us/windows/security/application-security/application-isolation/windows-sandbox/windows-sandbox-configure-using-wsb-file).

Guest Application Control rejected Playwright's cached Chromium executable and Vite's Rolldown native binding. The built-in Edge channel passed containment with browser sandboxing enabled. The alternate browser artifact was compiled from the current app under Vite's development mode with a fail-safe offline fallback project configuration. It uses the actual app and Firebase SDKs, a read-only SDK binding probe in the disposable build, and guest-local static HTTP. The host build ran with loopback-only process guards. The production build was verified separately. The guest runner required the exact demo project and default database, owned loopback listeners, Auth health, an unauthenticated callable response, and Rules read-back before emulator assertions. [Application Control diagnosis](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-c2657eb3/results/guest-runtime-diagnostics.json) · [Native Vite startup log](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-c2657eb3/results/consent-http.vite.log) · [Development artifact build](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-c2657eb3/results/emulator-app-build.log) · [Vite environment and mode](https://vite.dev/guide/env-and-mode.html).

## Emulator-backed integration and security

| Layer | Evidence and result |
|---|---|
| Emulator startup and server-side gate | **Qualified to the browser binding step.** Fresh emulators ran under `demo-peerswap-chat-ui` with Auth on `127.0.0.1:9197`, Firestore on `127.0.0.1:8187`, and Functions on `127.0.0.1:5187`. The runner reached its browser binding probe only after it checked the listener owners, demo project hub, Auth health, unauthenticated callable response, and exact Rules source read-back. This establishes local binding and initialization. |
| Functions discovery | **Recovered.** The initial 10-second timeout prevented function definition loading. The longer discovery budget allowed the definitions to load and the unauthenticated callable to return. |
| Authenticated dashboard Playwright | **BLOCKED, 0 cases.** The binding probe timed out after 30 seconds. The QA HTML named `index-CZwrENDk.js` from the prior production build, and the staged development assets contained `index-BZ0qupnj.js`. The browser could fetch the shell but could not load its entry. This is an infrastructure artifact defect. |
| Approved Phase 2A.2 discovery, chat requests and chat workspace browser specs | **BLOCKED, 0 of 3.** Original specs were staged and checked against the current inputs. Authenticated reproduction and baseline fixture repairs remain pending. |
| Functions callable HTTP and consent Rules suites | **BLOCKED, 0 suites.** They were scheduled after the binding gate. The earlier independent backend attempt reached emulator initialization and stopped at the Functions discovery timeout. |
| Broader Firestore, onboarding and Learning Rules suites | **Unexecuted.** The integration gate blocked the authorized test session before these could be qualified. Unit results alone do not establish deployed or emulator Rules behavior. |

The emulator run did not establish onboarding persistence, Discover filtering, or profile navigation. It also did not establish chat request actions, duplicate prevention, introduction persistence, private messaging and receipts, notification acknowledgement, blocking and reporting, account-switch cache isolation, request deep links, or dashboard read-only behavior with real SDK data. Synthetic fixtures cover presentation and guarded states. Functions units cover code-level security handling. Runtime permissions, account isolation and actual gate behavior still require emulator assertions. [Guest readiness log](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-c2657eb3/results/qualified-consent-http.emulators.log) · [Health probe](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-c2657eb3/results/qualified-health-probe.json) · [Browser gate failure](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-c2657eb3/results/initial-compiled-binding-blocker.json) · [Shell-to-assets comparison](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-c2657eb3/results/compiled-shell-diagnosis.json).

## Run evidence and release gate

`node e2e/d41-navigation.browser.mjs` reproduces the updated presentation fixture with the installed Playwright browser. The [isolated runner](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-c2657eb3/current-input/integration-compiled-guest.mjs) and [dashboard integration spec](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-c2657eb3/current-input/e2e/phase2b12-dashboard.browser.mjs) are preserved with their logs and disposable inputs. The runner uses a single guest-local stack and one browser suite at a time.

Available host memory fell below 2 GiB after the binding failure. Further test launches were stopped. The next qualified run needs headroom for the existing guest and one service stack, a fresh development output directory with a verified HTML entry and assets, and positive SDK binding for all three emulators. A separate approval is required for any proposed changes to Windows security policy or Firebase infrastructure. Phase 2B.2 remains out of scope and the exact dashboard totals contract remains deferred.

Repository integrity checks preserved all 1,469 pre-existing Git status entries and found only the two intended content changes across the 416 recorded source hashes. The only new paths are this report and the three screenshots. Branch and HEAD were preserved. No production access, remote Firebase changes, Rules/index/Functions edits, package installation, deployment, commits, pushes, merges or branch switches occurred. Existing Demo Day snapshots were untouched. [Repository integrity](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-c2657eb3/results/repository-integrity.json).
