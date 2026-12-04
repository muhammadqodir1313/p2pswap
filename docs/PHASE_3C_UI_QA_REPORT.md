# Phase 3C UI and integration QA

All counts are executions during this phase. The frontend used Node 24.22.2, Functions used Node 22.23.4. Browser tests used Playwright 1.64.1 and headless Chromium on Windows. The dedicated app origin was `http://127.0.0.1:3017`. The browser fixture admitted HTTP only to that origin and the three loopback chat emulator ports. It created disposable Auth accounts and new synthetic Firestore records. No production account or existing user history was used. The Phase 2–3B runner also allocated its own fresh demo namespace. Neither harness resets a database.

## Counts

| Suite | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: |
| Phase 2 consent emulator | 22 | 0 | 0 |
| Phase 3A message emulator | 7 | 0 | 0 |
| Phase 3B receipts/notifications emulator | 8 | 0 | 0 |
| Existing Functions regressions | 47 | 0 | 0 |
| Application units (28 existing + 4 chat visibility/gate tests) | 32 | 0 | 0 |
| Real-browser end-to-end scenario | 1 | 0 | 0 |
| **Final total** | **117** | **0** | **0** |

The browser row represents one multi-account scenario with many assertions, not a separate test for each click. The standalone Phase 3B HTTP smoke was not counted or rerun: the UI exercised the actual callable HTTP service with emulator Auth tokens.

## Browser observations

- Inspected the local sign-in page with playwright-cli. The repeatable Playwright scenario used real sign-in, real discovery cards, introduction validation, keyboard focus containment, recipient acceptance and rejection, sender cancellation, an accepted-chat discovery link, request-evidence reporting, profile dialogs, Escape and logout/account switching. The acceptance intro appeared once.
- Tested 1440px desktop, 768px tablet, 390px and 360px mobile widths. The desktop rail and thread became a list or full-width thread on mobile. The document stayed within each viewport. Fixed a mobile emulator warning that initially overlapped the composer. The workspace now displays the local-only warning in Uzbek above the controls. Corrected day separators that initially displayed an ICU fallback month code.
- Used reduced-motion mode, typed multiline Unicode and emoji, submitted using Enter and inserted a newline with Shift+Enter. A deliberately aborted send produced a retryable failure. The next submission used the same action ID and displayed one committed message. The test also checked offline composer disabling and reconnect.
- Verified unread badges and sent/read indicators against the actual recipient inbox. Dismissing the message notification left unread unchanged. A controlled hidden-document visibility event prevented read acknowledgment even after the bubble rendered. Restoring visibility and focus advanced the cursor. The harness models the browser visibility event; physical tab suspension/OS lifecycle was not tested.
- Created a fresh 60-message pre-3B-shaped fixture, opened it in the UI, initialized in bounded calls and initially rendered exactly 50 messages. Viewing the head across a missing prefix left readOrdinal at zero. While another participant appended a message, loading older history produced 61 unique visible-list IDs. Prepending alone kept the cursor at zero. Scrolling to the beginning then advanced only the displayed prefix. Unit tests also covered unseen gaps, own-only prefixes and tall-bubble slice coverage.
- Delayed a real committed read response on one client while a second client for the same recipient advanced to a newer incoming message. Releasing the old response preserved the higher server cursor and the sender's read indicator. Rapid thread switching displayed the selected thread's messages only.
- Block/unblock disabled/restored the composer. An outsider using a previous user's private conversation URL received the permission-error view with no private message text. Test profiles retained their original balances and weekly lesson counters. The final browser scenario reported zero uncaught page exceptions. Negative authorization/network assertions intentionally exercised failed requests.

## Checks and artifacts

Commands executed included `node scripts/test-chat-consent.mjs`, `node --test functions/test/*.test.mjs`, `npm run test:unit`, `node --test e2e/chat-workspace.browser.mjs`, `npm run typecheck`, focused ESLint and `npm run build`. For the browser script set GCLOUD_PROJECT to demo-peerswap-chat-ui, FIRESTORE_EMULATOR_HOST to 127.0.0.1:8187 and FIREBASE_AUTH_EMULATOR_HOST to 127.0.0.1:9197. Start the dedicated Vite preview and three emulators first. Screenshots are overwritten with the current run's synthetic accounts.

[Desktop screenshot](../e2e/artifacts/phase3c/desktop.png) · [Mobile screenshot](../e2e/artifacts/phase3c/mobile.png)

Offline preparation (`node scripts/verify-deploy-preparation.mjs` under Node 22) verified the named target and 16 compiled artifacts. Read-only `node scripts/release-preflight.mjs` returned BLOCKED (exit 1), retaining the historical calendar/attendance and release-approval gates. The production build retained its chunk-size warning. An intermediate browser run timed out opening historical messages while the Functions emulator was reloading during offline preparation. The expanded scenario was rerun separately against the running compiled backend.

Not executed: production integration or deployment, destructive reset suites, physical mobile keyboard/assistive technology, Firefox/Safari, sustained load or a real OS-driven background-tab test. Browser QA and passing emulator assertions are local evidence only.
