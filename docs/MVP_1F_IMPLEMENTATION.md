# MVP-1F local Demo Day implementation and certification

> Identity-update note, 2026-11-12: this report preserves the original certification and names as historical evidence. Current labels are Abdullajonov Muhammadqodir (A) and Baxodirov Javlonbek (B), with unchanged login emails. See MVP_1F_DEMO_IDENTITY_UPDATE.md for separately executed reconciliation and new screenshots. Original test counts/evidence below are unchanged.

Date: 2026-11-12. Starting HEAD: `f3c49b2`. Existing extensive uncommitted work was preserved. Scope: MVP-1F only.

## Decision

**PASS — browser-external-network-restricted local demo certification.** This is not machine-level offline certification, production security certification or permission to release. Public beta remains **NO-GO**; see PUBLIC_BETA_RELEASE_GATES.md.

The final complete certification ran against `demo-peerswap-chat-demoday-final`: one browser scenario, two independent Chromium contexts, synthetic accounts, real local Firebase authorization and Functions. No external browser origin was attempted. No Windows firewall or network-adapter changes were made. Operating-system-wide egress, physical disconnected-network operation and a timed human pitch remain unverified.

## Implemented files (this phase only)

Modified:

- `package.json`: demo:start, demo:prepare, demo:check, demo:credentials, demo:backup, demo:certify.
- `src/lib/firebase-environment.ts`: explicit DEV-only approved demo namespace selector, loopback ports and isolated emulator database; rejects invalid combinations.
- `src/lib/firebase.ts`: pass the explicit selector and permit only its approved local emulator chat gate. Real project configuration and existing backend gates are unchanged.

Created:

- `firebase.demoday.json`: dedicated loopback-only emulator ports and existing rules/Functions sources.
- `src/lib/local-demo.ts`: synthetic owner SDK sign-in/signup, unchanged provisionProfile, authorized nonfinancial profile metadata.
- `scripts/demo-config.mjs`: namespace/config guards, subprocess isolation and recovery classification.
- `scripts/demo-fixtures.mjs`: complementary Aziz/Madina fixture schema and validation.
- `scripts/demo-tools.mjs`: installed runtimes, DPAPI vault, read-only Admin checks, restricted Chromium contexts and exact frontend binding verification.
- `scripts/demo-prepare.mjs`: empty-namespace ownership check, safe idempotent profile preparation and refusal to erase prior request history.
- `scripts/demo-check.mjs`: read-only service/profile/gate/block/initial-finance readiness with PASS/FAIL/WARNING and remediation.
- `scripts/demo-start.mjs`: installed Java/JAR/runtime preflight, owned loopback services, two headed contexts, labels, smoke mode, safe export/shutdown and matching restore.
- `scripts/demo-backup.mjs`: local Auth/Firestore snapshots outside Git, project/database ownership marker and validated import pointer.
- `scripts/demo-credentials.mjs`: fake email lookup and optional clipboard-only password retrieval.
- `test/demo.unit.test.mjs`: five guard, environment, fixture and recovery tests.
- `e2e/demoday.browser.mjs`: complete restricted two-account certificate and six screenshots.
- `docs/MVP_1F_ENVIRONMENT_AUDIT.md`: audit recorded before implementation.
- `docs/DEMO_DAY_RUNBOOK.md`: exact Windows commands, fixtures, fallback profiles, shutdown, restore and recovery.
- `docs/DEMO_DAY_SCRIPT_UZ.md`: approximately 80-second product segment inside a three-minute pitch, with fallback scenes.
- `docs/PUBLIC_BETA_RELEASE_GATES.md`: separate public-beta NO-GO checklist.
- `docs/MVP_1F_IMPLEMENTATION.md`: this report.

Generated local evidence, ignored by Git: `e2e/artifacts/demoday/{01-discover,02-partner,03-request,04-notification,05-accepted,06-realtime}.png` and `certification.json`. Credentials and emulator exports remain outside the repository under the Windows user's local application-data directory. Snapshots include synthetic Auth hashes: keep them private. No passwords appear in screenshots or reports.

## Environment and operation

Verified Node frontend **24.22.2**, Functions **22.23.4**, installed firebase-tools **15.34.2**, cached Firestore emulator **1.22.0**, installed Playwright Chromium and JetBrains-bundled Java. No dependencies were installed. Required Functions compiled artifacts already existed; local build preparation remains a prerequisite.

Frontend `127.0.0.1:3000`; Auth `9297`; Firestore `8287` (WebSocket `9250`); Functions `5287`; Hub `4417`; emulator logging `4517`. Auxiliary emulator services selected local `9300/9500` while separate test emulators occupied their usual auxiliary ports. All are local; no public binding is authorized. Demo uses `(default)` deliberately; production named-database configuration was not changed. Existing test services on `8187/9197/5187` were not reset or taken over.

Use the exact PowerShell commands in DEMO_DAY_RUNBOOK.md. On this laptop:

```powershell
$env:PATH="$env:TEMP/peerswap-node24/node_modules/node/bin;$env:PATH"
$env:DEMO_NODE22="$env:TEMP/peerswap-node22/node_modules/node/bin/node.exe"
$env:JAVA_HOME='C:/Program Files/JetBrains/PyCharm 2026.2.3/jbr'
$env:DEMO_PROJECT='demo-peerswap-chat-demoday-final'
npm run demo:start -- --services-only
# Second terminal, same environment:
npm run demo:check
npm run demo:start -- --browser-only --continue
```

The final certified namespace now contains the accepted conversation. This is intentional, not a clean-request fixture. Preparation refuses to delete it. For a clean presentation, export/stop the current manager, explicitly choose an unused approved suffix in every terminal, then start/prepare/check. Never switch namespaces mid-pitch. The runbook explains continuation and screenshot fallback.

A: Aziz Karimov offers SQL/Excel, wants React/Frontend Development. B: Madina Rahimova offers React/Frontend Development, wants SQL. Both use the existing Uzbek language/proficiency schema. Random local credentials are Windows-user DPAPI encrypted. Existing provisioning grants the initial 10 points; fixtures do not manufacture balances.

## Newly executed verification

Runtime prefixes in the runbook are required; these commands are local only:

| Command/check | Result |
|---|---|
| `npm run test:unit` | 54 passed, 0 failed/skipped; includes five new demo tests |
| Node 22 `scripts/test-chat-consent.mjs` against dedicated Firestore 8187 | 54 passed, 0 failed/skipped, fresh disposable project; consent, messaging, authorization, read state, lifecycle and financial isolation regressions |
| `DEMO_PROJECT=demo-peerswap-chat-demoday-final npm run demo:certify` (PowerShell env assignment, not literal POSIX syntax) | 1 scenario passed, 0 failed/skipped; 67.4 seconds including teardown/checks |
| `demo:start --browser-only --smoke` before certification | Passed headed sign-in A/B and closing A without signing B out |
| `demo:prepare` repeated before any request | Passed; same two users/profiles, no duplicate account creation |
| `demo:check` before and after journey | PASS clean preconditions before; WARNING continuation afterward, with all service/binding/profile/block/initial-finance checks passing |
| Snapshot → managed Ctrl+C shutdown → matching import → health | Passed; both accounts and accepted history survived restore. Snapshots were not overwritten/deleted |
| `npm run typecheck` | Passed frontend and E2E TypeScript |
| `node node_modules/eslint/bin/eslint.js scripts/demo-*.mjs src/lib/local-demo.ts src/lib/firebase-environment.ts src/lib/firebase.ts test/demo.unit.test.mjs e2e/demoday.browser.mjs` | Passed focused lint |
| `npm run build` | Passed local production build; no deployment |

There are **109 unique automated test cases** in the listed unit/emulator/browser suites (54 + 54 + 1). The smoke and repeated health/prepare checks are separate operational checks, not extra counted test cases. Historical MVP-1E executions are not included. The complete older platform/browser suite and Functions-only unit suite were not rerun in this phase; the relevant emulator service regressions and new full demo scenario were run.

The final browser scenario verifies React + language + proficiency filtering; partner profile; Uzbek introduction; pending state; incoming notification; acceptance producing exactly one request/conversation introduction; text/emoji exchange both ways; unread 1 → 0; sender read indication; no duplicate message rendering; both refreshes retaining messages; and one context closing without invalidating the other. Six screenshots were captured from that run. Browser page errors, external origin attempts and excluded financial endpoint attempts were all zero.

Before/after values for **both** profiles were exactly `{peercoins:10, weekly:0, plan:"free"}`. No `point_transactions` record was created. Provisioning remains unchanged. This proves non-interference for the exercised journey, not a universal financial endpoint audit.

## Failures found during rehearsal and recovery

1. Windows PowerShell inherited an incompatible PowerShell 7 module path; DPAPI commands failed. The credential helper now explicitly uses the Windows system module directory.
2. Preparing through a protected/auth route could navigate during SDK setup. Fixture preparation now uses the public landing route, leaving actual login UI to the launcher/certificate.
3. Firebase CLI's export proxy implementation ignored NO_PROXY and routed its local export through the dead proxy. Backup now directly calls the installed emulator's loopback export contract with native fetch. Auth/Firestore import was verified afterward.
4. Initial headed launcher label tracking was overcomplicated. It now adds a static label and has explicit login timeouts; its headed smoke passed.
5. An intermediate certificate hit its default 5-second acceptance assertion during cold Function startup/concurrent regression work. Assertions now allow 20 seconds without weakening the expected state. The final isolated complete run passed.

Earlier base/certified namespaces were preserved; no clear/reset was used. Earlier failed attempts are not counted as passing certification. The JSON report starts IN_PROGRESS, becomes PARTIAL on failure, and reaches PASS only after the full journey, backup and continuation health succeed.

## Remaining limits and release gates

- No whole-machine disconnected-network test, physical device, alternate browser or human 80-second timed rehearsal was performed. Optional video was not recorded; six screenshots are the fallback.
- Services need cached tooling/assets and Java before going offline. Dead proxies restrict cooperating subprocess clients but are not an OS security boundary. Browser interception is the certified network boundary.
- Clipboard credential retrieval is a manual fallback; clear the clipboard after login. DPAPI vaults are tied to this Windows account. Snapshots are sensitive synthetic local data and not for slides or Git.
- A forced kill/power loss can lose changes since the last snapshot; use backup and managed shutdown. No automatic destructive cleanup exists.
- Public chat remains emulator-gated. Production authorization, named database/indexes/IAM, external realtime retirement, financial availability policy, attendance provenance and release governance remain separate NO-GO gates.

**No staging/production access, deploy, migration, real-account mutation, financial backend modification, historical-message deletion, destructive reset, remote policy change, Git commit or push occurred.** Stop after MVP-1F. Next authorized work should be an operator rehearsal and separately approved release/security evidence, not Learning Sessions or financial gating implementation.
