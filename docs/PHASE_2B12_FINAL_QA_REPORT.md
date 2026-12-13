# PeerSwap — Phase 2B.1.2 Final QA

24 November 2026, Tashkent

**Phase 2B.2 decision: GO.** Chrome containment and exact emulator binding passed. All four authenticated browser cases passed with the fixture and focus corrections described below. Phase 2B.2 implementation and exact dashboard totals were outside this run.

## Environment and scope

Browser verification ran directly on the Windows host against a disposable copy of the PeerSwap working tree. The 278 staged repository file hashes were checked against the current checkout before launch. The run reused installed Google Chrome, Playwright, Node, Java, and the cached Firebase binaries. The active database was `(default)` under synthetic project `demo-peerswap-chat-qa-2b12`. No Windows Sandbox, virtual machine, production resources, or Demo Day snapshots were used.

The combined stack used Vite on loopback. Chrome initially rejected remote debugging with Playwright's automatically selected directory. An explicitly allocated temporary Chrome profile supported the required debugging connection. The harness ran Google Chrome headless, kept Chromium sandboxing enabled, created isolated Playwright contexts, and kept the deny-only proxy and WebSocket controls. An expected Chrome connection reset initially interrupted the proxy. The harness now handles peer socket closure and still denies external traffic. [First Chrome launch evidence](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/results/chrome-automatic-profile-blocker.json) · [Chrome profile requirement](https://developer.chrome.com/blog/remote-debugging-port?hl=en).

## Chrome network containment and SDK binding

**PASS.** Chrome's reserved IPv4 HTTP probe returned the deny-only proxy's 403. The proxy observed and denied the reserved IPv6 HTTPS tunnel. The browser's synthetic external WebSocket closed without opening. The same isolated context loaded the actual app over loopback. The Auth, Firestore, and Functions SDKs reported the expected emulator targets. The host runner also verified the exact Firestore Rules source and checked the owned loopback listeners. [Chrome evidence](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/results/host-browser-binding.json) · [Server binding](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/results/host-server-binding-browser.json).

| Service | Verified target |
|---|---|
| Auth | `http://127.0.0.1:9197` |
| Firestore | `127.0.0.1:8187`, database `(default)` |
| Functions | `http://127.0.0.1:5187/demo-peerswap-chat-qa-2b12/us-central1/createChatRequest` |

The previous 69 emulator-backed security and Rules tests, the callable HTTP suite, and the earlier static, unit, production-build, and synthetic browser checks were carried forward. The browser continuation did not rerun those suites. [QA recovery report](PHASE_2B12_QA_RECOVERY_REPORT.md).

## Authenticated browser verification

The dashboard integration passed in Google Chrome 157.0.8103.80 using two synthetic accounts. It covered the Home empty state, a real incoming request preview, sent and received request deep links, recipient acceptance, private messaging, and persistence of the unread preview through a dashboard reload without marking the conversation as read. Opening the conversation at 390 px confirmed the active Chats link and that the composer fits above the persistent dock. [Dashboard integration log](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/results/phase2b12-dashboard.browser.mjs.log) · [Dashboard screenshot](evidence/phase2b12-browser/dashboard-390.png) · [Conversation screenshot](evidence/phase2b12-browser/conversation-390.png).

The original baseline cases ran against the same qualified stack. Discover reached the dashboard and timed out waiting for the proficiency filter. Chat requests reached the dashboard and timed out waiting for its former search field. The chat workspace case reached notifications pagination after its realtime, messaging, receipt and account-switch steps, then counted zero rows using the obsolete selector `.dm-scroll > article`. [Original Discover log](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/results/discovery.browser.mjs.log) · [Original requests log](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/results/chat-requests.browser.mjs.log) · [Original workspace log](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/results/chat-workspace-mvp.browser.mjs.log).

The corrections were confined to disposable fixture files. Discover and chat requests now follow the Home link to the Discover route and use the labeled skill filter. Discover added a same-skill beginner to prove that proficiency filtering excludes the wrong match and asserts the labeled Calendar preview. Chat requests checks the active Notifications link under the current navigation landmark. The workspace fixture checks 50 initial notifications in the current container, a uniquely timestamped older row on the next page, retention of row order and read state, and the terminal pagination control. The original fixture files and their security assertions were preserved in the repository.

| Suite | Result after fixture correction |
|---|---|
| Discover | **PASS.** Matched and excluded peers by proficiency, opened the partner profile, persisted profile and onboarding choices, checked the Calendar preview and excluded routes, and verified the wallet balance was preserved. [Log](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/results/browser-repaired/discovery.browser.mjs.log) · [Fixture](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/app/e2e/discovery.browser.mjs). |
| Chat requests | **PASS.** Checked keyboard dismissal and focus restoration, duplicate prevention, trimmed introduction persistence, acceptance, decline, cancellation, blocking and financial isolation. [Passing log](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/results/browser-focus-candidate/chat-requests.browser.mjs.log) · [Fixture](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/app/e2e/chat-requests.browser.mjs). |
| Chat workspace | **PASS.** Matched realtime sends and receipts, persisted messages and drafts, recovered from offline and a failed send, denied the previous conversation after switching accounts, and checked inbox, requests, and notifications pagination. The mobile axe scan had zero violations. [Log](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/results/browser-repaired/chat-workspace-mvp.browser.mjs.log) · [Fixture](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/app/e2e/chat-workspace-mvp.browser.mjs). |

The requests test exposed a keyboard-focus regression after Escape. The chat route focuses its heading when the peer dialog closes, and the shared dialog fallback also attempts to restore focus during unmount. The introduction dialog now lets the route own focus when the user dismisses it. The original keyboard assertion passed after this change. The checkout contains the same tested change. [Requests focus failure](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/results/browser-repaired/chat-requests.browser.mjs.log) · [Consent dialog](../src/components/chat/Consent.tsx).

## Changes and remaining limits

- The checkout contains the narrow introduction-dialog focus fix, this report, and two authenticated screenshots. TypeScript and scoped ESLint passed after the fix. The historical browser fixtures were corrected in the temporary harness. Running the untouched checkout fixture files directly still encounters their original stale assertions. [Browser rerun entry point](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/run-browser-rerun.ps1) · [Chrome profile and proxy setup](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/playwright-local.cjs).
- On the first launch the host had 5,441 MiB available. The runner used one emulator stack and one browser suite at a time. Firebase CLI shut down its own services. The authenticated screenshots and accessibility assertions came from desktop Chrome with mobile viewports. The prior keyboard and safe-area results were simulations.
- The final integrity check found the focus fix as the only changed source among 278 tracked hashes. The checkout's file matched the browser-tested copy byte for byte. Git HEAD stayed at `f3c49b20f7f16ddbf924b56d64287141f7b6ce7e` and all QA ports were released. No host policy, Firebase Rules, Functions, indexes, deployment state, Git history or Demo Day data changed. No dependency installation, commits or pushes occurred. [Integrity record](C:/Users/farho/AppData/Local/Temp/peerswap-2b12-host-808b368d/results/final-browser-integrity.json).
