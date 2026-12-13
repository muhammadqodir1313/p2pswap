# PeerSwap — Demo Day Chat Final Report

November 21, 2026 · Tashkent · `fix/stage-3-2-stabilization` · `f3c49b2`

## Verdict

**READY — local emulator demo verified.** The complete journey passed in two independent Chromium contexts using the real Auth, Firestore and Functions emulators and PeerSwap’s current UI. The presentation instance is running at [http://127.0.0.1:3000](http://127.0.0.1:3000). Both labeled synthetic windows were authenticated there before handoff. This is a clean presentation namespace, with both profiles provisioned and the first request still available to demonstrate. A separate saved rehearsal has the verified accepted thread.

| Purpose | Isolated namespace | Verified state |
| --- | --- | --- |
| Presentation | `demo-peerswap-chat-demoday-overnightshow` | Live loopback services, two signed-in separate browser contexts, clean request state, private local snapshot saved |
| Automated rehearsal and fallback | `demo-peerswap-chat-demoday-overnightqa1` | Full journey passed, saved and restored on fresh services. Both original Auth users, one accepted request and three sequenced messages persisted. The restored service was then shut down and saved. |

## Changes made

The existing chat implementation completed the journey without an application code fix. The rehearsal lacked a browser assertion for post-block rejection, and the fresh-source launcher did not import its own saved snapshots. The changes close those two demo gaps.

| File | Change |
| --- | --- |
| [`e2e/demo-day-readiness.browser.mjs`](../e2e/demo-day-readiness.browser.mjs) | Assert the introduction’s sequence, author and exact text from the emulator. Verify all three messages render once after both reloads. Block through the actual UI, assert the other user’s send receives `FAILED_PRECONDITION` and remains absent from Firestore, then unblock through the UI for continuation. Record the result and a screenshot. |
| [`scripts/demo-day-rehearsal.mjs`](../scripts/demo-day-rehearsal.mjs) | In `--serve` mode, import a saved snapshot only after the existing project/database ownership check. Require fresh backend tests to pass. In the managed shutdown path, retry a failed snapshot without intentionally stopping the running demo services. Certification requires a fresh namespace when a saved snapshot exists. |
| [`docs/DEMO_DAY_CHAT_RUNBOOK.md`](DEMO_DAY_CHAT_RUNBOOK.md) | Exact Windows launch commands, browser workflow, state preservation and fallback. |
| `docs/DEMO_DAY_CHAT_FINAL_REPORT.md` | This report. |
| [`docs/DEMO_DAY_PRESENTATION_SCRIPT_UZ.md`](DEMO_DAY_PRESENTATION_SCRIPT_UZ.md) | Two-minute Uzbek narration and on-screen steps. |

## Verification

| Check | Result |
| --- | --- |
| Two-account Playwright scenario against Auth, Firestore and Functions | **1 passed**, 0 failed/skipped. The 55-second scenario included sign-in, Discovery and partner profile, introduction, recipient Notifications and acceptance, the first stored message, Unicode text/emoji both ways, unread badge and read receipt, reload persistence, duplicate request/send handling, logout/sign-in, and block/unblock. It also recorded 32 viewport/theme checks with no horizontal overflow on the tested screens. [Certification JSON](../e2e/artifacts/demo-day-chat/overnightqa1/certification.json), [Responsive matrix](../e2e/artifacts/demo-day-chat/overnightqa1/responsive.json), [Block evidence](../e2e/artifacts/demo-day-chat/overnightqa1/07-block.png) |
| Focused unit tests | **15 passed**, 0 failed/skipped across chat entry, workspace and demo guards/fixtures. |
| Fresh Functions build and backend unit tests | **93 passed**, 0 failed/skipped, on Node 22 with a disposable build of current TypeScript. Root compiled Functions artifacts were preserved. [Backend test output](../e2e/artifacts/demo-day-readiness/demo-peerswap-chat-demoday-overnightqa1/backend-tests.txt) |
| Financial/session containment | **34 passed**, 0 failed/skipped in the explicit containment run. These cases also run within the full backend suite. [Containment output](../e2e/artifacts/demo-day-readiness/demo-peerswap-chat-demoday-overnightqa1/containment-tests.txt) |
| Chat consent emulator security suite | **50 passed**, 0 failed/skipped, on a separate loopback Firestore emulator and synthetic namespace. Covers participant/outsider separation, direct write denials, consent, request and message idempotency, limits, bilateral blocks and receipt behavior. [Consent test output](../e2e/artifacts/demo-day-readiness/demo-peerswap-chat-demoday-overnightqa1/chat-consent.txt) |
| Standard Firestore Rules suite | **21 passed**, 0 failed/skipped in five suites on a separate disposable emulator, including profile/onboarding, privacy and financial idempotency checks. [Rules test output](../e2e/artifacts/demo-day-readiness/demo-peerswap-chat-demoday-overnightqa1/firestore-rules.txt) |
| Static checks | Frontend `tsc --noEmit` passed. Scoped ESLint passed on the two changed JavaScript files after formatting corrections. |
| Snapshot, restore, and headed browser | Snapshots saved outside Git. Restarted the same rehearsal project, verified the original two Auth users, accepted request and message sequences `1, 2, 3`, signed into two visible Chromium contexts, and confirmed closing A left B authenticated. A clean presentation snapshot was also saved before leaving the presentation windows open. |

## Security evidence and limits

- The browser journey observed zero external origins, zero attempts at excluded financial callables and zero page errors. The client was checked against the exact demo project and the loopback Auth `9297`, Firestore `8287` and Functions `5287` bindings. The live presentation listeners, including Vite `3000`, were verified on `127.0.0.1` at handoff.
- The sender could not accept their own request, a pre-consent send was rejected, and acceptance produced one introduction. The block test used a real send from the other signed-in user and verified that no fourth message was stored. Intro and ordinary message data stayed within the emulator fixture. PeerPoint fields stayed at their initial values and the ledger remained empty. [Consent assertions](../e2e/artifacts/demo-day-chat/overnightqa1/consent-checks.json), [Retry assertions](../e2e/artifacts/demo-day-chat/overnightqa1/duplicate-message-check.json)
- The launcher used an isolated demo project, loopback bindings, local emulator cache and a restricted subprocess environment. Browser network blocking and zero external requests in the executed journey establish the demo boundary. Operating-system-wide offline isolation and physical disconnected/projector operation were outside this run. A forced process exit or sleep can interrupt live services. Restart from the latest successful private snapshot if needed.
- Phase work changed no application, Firebase configuration, Rules or feature flags. No remote user data, deployment, IAM, Git commit or push was involved. Evidence captures contain synthetic activity. Raw service logs, Auth exports and passwords stay private. The local test outcome leaves the existing remote-chat and public beta release decisions unchanged.

Use the [runbook](DEMO_DAY_CHAT_RUNBOOK.md) to resume or start fresh, and keep the [Uzbek script](DEMO_DAY_PRESENTATION_SCRIPT_UZ.md) open for the presentation.
