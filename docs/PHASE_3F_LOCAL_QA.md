# Phase 3F local verification

Fresh baseline and final runs on Windows, HEAD f3c49b2 plus the existing working tree. The baseline preceded edits. Counts refer to test cases, with one multi-account Chromium scenario per run. Earlier phase executions are excluded.

| Suite and command | Baseline pass / time | Final pass / time |
|---|---:|---:|
| Frontend, Node 24: `node --experimental-strip-types --test test/weekly-points.test.mjs test/*.unit.test.mjs` | 35 / 0.67 s | 36 / 1.41 s |
| Functions, Node 22: `node --test functions/test/*.test.mjs` | 48 / 4.13 s | 48 / 6.83 s |
| Firestore Rules/services, Node 22: `node scripts/test-chat-consent.mjs` | 46 / 94.77 s | 47 / 92.10 s |
| Chromium, Node 24: `node --test e2e/chat-workspace.browser.mjs` | 1 / 86.10 s | 1 / 53.35 s |
| **Total** | **130 passed** | **132 passed** |

Both counted runs had zero failures and zero skipped cases. The browser also passed before the final listener measurement was added. Repeat executions, smoke assertions, snapshots and local simulator checkpoints do not increase the totals.

## Isolation and additional commands

- Firebase suite used `firebase.chat-test.json`, loopback Firestore 8187, Auth 9197 and Functions 5187. Browser used Vite at 127.0.0.1:3000. The rules runner assigned a fresh demo-peerswap-chat-* namespace. Browser and HTTP used demo-peerswap-chat-ui and fresh synthetic identities. Emulator default database only. No shared reset.
- Local processes used isolated credential/config paths, loopback metadata and loopback-only proxy exceptions. Browser interception blocked external requests; final browser harness also guards WebSockets and blocks service workers. Video used a synthetic canvas track and local peer connection. The browser transport fixture uses same-origin BroadcastChannel.
- `node test/chat-consent.http.mjs` passed against the three loopback emulators. Separate POST checks to the local exchangeSessionSignal returned HTTP 401 UNAUTHENTICATED for both missing authorization and a malformed bearer. Decoded identity field tests cover issuer, audience, expiry and caller identity. Emulator credentials cannot establish deployed signature validation.
- `npm run typecheck`, `npm run build` and `node scripts/verify-deploy-preparation.mjs` passed. Offline Functions verification covers 18 generated artifacts. The deliberately broken TypeScript fixture in the build-safety test emitted its expected compiler diagnostic.
- Focused lint passed: `node node_modules/eslint/bin/eslint.js functions/src/index.ts functions/src/room-exchange.ts test/chat-consent.emulator.mjs test/fixtures/realtime-cutover.mjs test/realtime-cutover.unit.test.mjs e2e/chat-workspace.browser.mjs`.
- `node scripts/release-preflight.mjs` ran offline and returned exit 1, **BLOCKED**. It identified historical calendar/attendance evidence and missing hosting/window/rollback approval. The full release matrix also covers external Realtime, media policy and IAM.
- The general shared-namespace rules/reset harness was excluded under the isolation requirement. Rules results here are from the dedicated chat suite. Other remote-dependent, physical-device and long-duration tests remain unverified.

## Authorization and browser evidence

| Area | Observed locally | Remaining boundary |
|---|---|---|
| Identity and session authority | Eligible members used the callable; unsupported version denied. Session and role checks, outsider/admin-claim outsider, blocked and disabled/missing profiles, stale generation and calendar schedule checks ran in unit/emulator suites. | Deployed token signing, IAM, cross-service identity and historical data distributions unknown. |
| Packet integrity | Emulator tests exercised role-bound exchange, malformed/oversize input, replay, competing offers and direct Firestore denial. One of two distinct competing offers succeeded. Identical joins converged. | No external ICE service, multi-device NAT or real media negotiation measurement. |
| Revocation | Fresh operations checked canonical blocks, owner projections, closure and expiry. The new test denied a packet at credential expiry, an answer after completion and a disputed booking join. | Immediate established-media termination and disconnection from remote Realtime unverified. Individual transaction timing and ordering cannot prove an external cutoff. |
| Browser | Request, accept, DM, retries, reads/notifications, history, legacy write denial, logout/account switching, mobile layout and local video failure exercised. The observed room channel closed once; its message handler count fell from one to zero. The synthetic video track ended and the peer connection closed. Scoped accessibility snapshot contained no reported violations. | This covers Chromium and that listener. It is not an inventory of all listeners, proof of noncooperative termination or physical-device validation. |
| Cutover | The deterministic fixture ran as a unit test and inside Chromium. Modeled public delivery initially; blocked activation before eviction; denied new join, publish and queued delivery; evicted existing subscriptions; denied stale reconnect; activated authorized replacement; denied restricted peers and closed sessions; failed closed and rolled forward. | **Simulated** external control plane. No Supabase server was contacted. |
| Finance | Source review and existing synthetic regressions only. | Historical attestation provenance and approved time/state policy remain open. |

## Performance and cost

A concurrent two-party join took 2,931 ms; three subsequent sequential polls took 111 ms together. The two duplicate-offer rounds took 3,346 and 3,319 ms. Six contending DM sends recorded 2,182–3,655 ms. Reconnect tests converged on the same generation; no sustained churn benchmark was performed. These are individual local samples, sensitive to emulator retries and concurrent suites.

Each successful signaling check reads the parent and six dependent documents per transaction attempt. Three ordinary polls therefore imply 21 logical document reads before retries. One successful fresh negotiation normally writes one generation, one offer and one answer; unchanged reads and idempotent retries need no additional packet write. Expiry prevents use but does not physically delete the last SDP. Reconnection adds authorization reads and may create a generation. Request-level billing and storage were not measured. Ordinary DM remains about eight writes including projections, notification and operation receipt. Ordinals and receipts grow with traffic and require retention decisions that preserve replay safety.

Chromium reported 97,400,000 bytes of coarse JS heap immediately before and after the measured logout. This single observation cannot establish long-term memory stability. No sustained offline, physical keyboard, screen reader, Firefox/WebKit, restrictive NAT, load or remote infrastructure measurements were performed. See the release matrix for owners and exit criteria.
