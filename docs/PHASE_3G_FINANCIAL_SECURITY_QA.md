# Phase 3G financial security QA

All execution used Windows local installed dependencies. No installation or remote infrastructure access. Node 22 ran Functions and emulator services, Node 24 ran frontend/unit/browser checks. Before edits, git HEAD and working status were recorded. Destructive shared reset/test harnesses and deploy/logs scripts were excluded. The dedicated runner validates 127.0.0.1:8187 and allocates a fresh demo-peerswap-chat-* project. Browser uses demo-peerswap-chat-ui, Auth 9197 and Functions 5187. Default database is explicitly local emulation; production named database was never queried.

Environment used CI=true, nonexistent GOOGLE_APPLICATION_CREDENTIALS path, isolated CLOUDSDK_CONFIG/XDG_CONFIG_HOME, loopback metadata and dead loopback HTTP/HTTPS proxy with only localhost/127.0.0.1 excluded. Browser guards remote requests and WebSockets. Fixtures generate random synthetic identities and use synthetic 5/10 balances. No shared namespace was cleared.

## Fresh baseline

| Command | Result |
|---|---|
| Node22 --test functions/test/*.test.mjs | 48 passed, 0 failed/skipped |
| Node24 --experimental-strip-types --test test/weekly-points.test.mjs test/*.unit.test.mjs | 36 passed, 0 failed/skipped |
| Node22 scripts/test-chat-consent.mjs | 47 passed, 0 failed/skipped |
| Node24 --test e2e/chat-workspace.browser.mjs | 1 passed, 0 failed/skipped |

Baseline total 132. Browser took 74.02 s; no browser behavior changed in this phase. Browser included multi-account DM/consent/history/blocked writes, account switching, video synthetic track cleanup and responsive navigation. No new calendar UI behavior was implemented or claimed verified.

## New emulator cases

Final corrected integration run passed 52/52 with zero failed, skipped or TODO cases. Combined current results are 36 frontend/unit + 48 Functions + 52 emulator + 1 browser = 137 passed. Unchanged unit/Functions/browser results were executed in this phase and retained after the test-only edits; they were not counted twice. The earlier 51/52 failed run is recorded below, not silently omitted. Required but unexecuted target-policy scenarios remain coverage gaps rather than counted skipped test cases.

Five new cases cover teach/learn direction, opposing concurrent confirmations, repeated actions/different request IDs, exact conservation at ordinary test balances and deterministic replay; anonymous/admin-claim outsider denial and inactive status cases; direct profile/attendance write denial; insufficient-balance rollback; explicit characterization of future requested booking with stale flag; and contradictory existing ledger reported as settled without new mutation. Every rejected handler operation compares slot, profiles and ledger snapshots for no mutation. Successful synthetic transfers assert expected debit/credit and total 15, ledger amount and learner identity, and byte-equivalent subsequent replay snapshots.

First expanded run yielded 51 passed/1 failed. New financial cases executed before a pre-existing chat test asserting an empty ledger collection, causing 4 != 0. Financial cases were moved to the end, preserving that existing assertion. No runtime logic was altered to pass the tests. Initial lint reported formatting errors in additions; scoped autofix resolved them.

## Other executed checks

- npm run typecheck passed.
- npm run build passed.
- node node_modules/eslint/bin/eslint.js test/chat-consent.emulator.mjs passed after formatting.
- Node22 scripts/verify-deploy-preparation.mjs passed, verifying 18 offline artifacts and local predeploy hook.
- Node22 scripts/release-preflight.mjs returned exit 1 BLOCKED as expected for historical attendance provenance and hosting/window/rollback approvals.

Functions unit tests include existing calendar mock transaction tests, economy, legacy swap, authorization, insufficient balances and idempotency. Dedicated integration suite covers actual Rules and Phase 2–3F chat/signaling regressions. General shared-namespace Rules harness was excluded under the explicit namespace constraint.

## Coverage gaps

No new timing policy, version schema or historical migration was approved. Full exact start/end/timezone matrix, disabled-profile enforcement, reschedule/cancel-versus-settle races, transaction timeout simulation and version-bound actor evidence remain unverified target behavior. Source establishes missing checks. Characterization passing does not resolve them. New real-emulator cases use ordinary integer synthetic balances; numeric extremes and all imported shapes remain pending. Browser and small emulator workloads do not establish production performance or physical-device accessibility.

No real balance, historical message, staging/production resource, remote policy, payment, deployment, migration, destructive reset or Git commit/push was touched.
