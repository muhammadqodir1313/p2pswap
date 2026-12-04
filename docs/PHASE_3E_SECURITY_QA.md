# Phase 3E security QA

## Safe environment and baseline

Repository HEAD f3c49b2, 189 working-tree status entries before edits. Existing preview http://127.0.0.1:3000/ and dedicated Firestore/Auth/Functions ports 8187/9197/5187. Windows, Node 22 for Functions and Node 24 for frontend work. The rules runner creates a new demo-peerswap-chat-* namespace. Browser and HTTP tests use demo-peerswap-chat-ui and fresh synthetic accounts. The browser checks the frontend project ID before sign-in and restricts HTTP origins. The dedicated browser scenario uses an empty media stream for the video failure probe and no ICE servers in its synthetic peer connections. No physical microphone, camera, external signaling service or production authentication was used.

Before implementation: npm run test:unit **35/35** (2.35 s), node --test functions/test/*.test.mjs **47/47** (12.76 s), node scripts/test-chat-consent.mjs **42/42** (70.64 s), node --test e2e/chat-workspace.browser.mjs **1/1** (69.98 s). Total 125, zero failed or skipped. The Phase 3D reports are historical context and excluded from these counts.

## Commands

- Node 24: npm run test:unit; npm run typecheck; npm run build.
- Node 22: node --test functions/test/*.test.mjs; node scripts/test-chat-consent.mjs; node scripts/verify-deploy-preparation.mjs; node scripts/release-preflight.mjs.
- Dedicated environment: GCLOUD_PROJECT=demo-peerswap-chat-ui, FIRESTORE_EMULATOR_HOST=127.0.0.1:8187, FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9197. Node 22: node test/chat-consent.http.mjs. Node 24: node --test e2e/chat-workspace.browser.mjs.
- Node 24 focused lint: node node_modules/eslint/bin/eslint.js functions/src/index.ts functions/src/room-exchange.ts functions/test/room-identity.test.mjs src/components/VideoSessionModal.tsx src/lib/session-room.ts test/chat-consent.emulator.mjs e2e/chat-workspace.browser.mjs.
- Focused rules pilot: node --test --test-name-pattern="3D .* protects live writes" test/chat-consent.emulator.mjs against a new demo namespace on 8187, 2/2. This subset is excluded from the final total.

## Security matrix

| Boundary | Observed evidence | Limit |
|---|---|---|
| Authentication | Real Auth emulator accounts exercised callable admission in Chromium. Separate local HTTP checks denied a missing bearer credential and an invalid bearer string. Unit test rejects mismatched issuer, audience, subject and expired/ill-typed expiration on decoded contexts. | Decoded-claim checks are not tests of deployed JWT signature verification, key rotation or cross-project IAM. |
| Session authority | Accepted swap and confirmed calendar; two registered parties; outsider, forbidden metadata, closed/pending/unknown states, block, disabled or missing profile and an old-shaped profile. Admin outsider cannot directly list exchange mailboxes. Server role determines send/receive direction. | No historical production records used. Existing legacy moderator history policy is broader than DM membership. |
| Signaling | Participant publishes an offer, other participant reads it, sends answer and first reads answer. Browser creates descriptions with actual RTCPeerConnection, without media capture. Test fixture includes two bounded ICE candidate lines; malformed candidate and oversized body denied. Changed second offer rejected and identical concurrent sends converge. | No real call, TURN, sustained ICE traffic, NAT traversal or full SDP parser conformance tested. |
| Revocation | Expiry, cross-session generation reuse, rescheduling, both directions of blocking, block vs publish and closure vs publish; old generation denied after unblock. Transactional return order allows an earlier commit to arrive later. | No remote subscription exists in the prototype. No claim about immediate termination of established WebRTC media. |
| Firestore integrity | A canonical block with absent/incorrect projection denies new legacy communication; bilateral blocks survive one-sided unblock. Legacy-shaped active permission preserved where intentionally supported. Historical participant read succeeds after closure; normal client write fails. | If canonical evidence and projections were all lost, rules cannot reconstruct prior intent. Old Supabase clients do not use these rules. |
| Browser/privacy | Existing chat scenario covers discovery, consent, block/unblock, history, stale acknowledgment, unread visibility, switching accounts and logout. New assertions cover room cleanup on logout, readable history, failure alert when the standalone signaling channel fails, outsider denial and session closure. | BroadcastChannel is only the local adapter for the failure/cleanup probe. Callable exchange uses real Firebase emulators. A frontend change says nothing about deployed public-room policies. |
| Responsive/accessibility | Chromium at 320, 360, 390, 768, 1024 and 1440 px, reduced motion, keyboard, 200% CSS zoom and existing conversation axe scan. Desktop/mobile captures and accessibility.json are in e2e/artifacts/phase3e. | Firefox/WebKit runtimes unavailable. Physical Android/iOS keyboards, screen readers, native zoom, multi-hour memory, restricted networks and sustained offline recovery unverified. |

Code review traced the legacy transport separately from the emulator-only exchange. A local auth subscription guards outbound and inbound dispatch and closes on UID change. A failed room setup releases tracks/peer connection. That cleanup does not authorize other clients or change the public channel's remote policy. The UI failure probe replaces only media/channel availability; it never supplies an authorization result.

The first browser extension had a duplicate fixture identifier. Lint caught it; the identifier was corrected before the successful runs. A complete browser scenario counts as one test. Offline preflight is expected to report BLOCKED.

## Final results

| Suite | Passed | Failed | Skipped | Duration |
|---|---:|---:|---:|---:|
| Frontend/unit | 35 | 0 | 0 | 1.32 s |
| Functions | 48 | 0 | 0 | 10.97 s |
| Firestore rules/service integration | 46 | 0 | 0 | 98.42 s |
| Chromium multi-account E2E | 1 | 0 | 0 | 92.87 s |
| **Total** | **130** | **0** | **0** | |

Additional checks passed: standalone Auth/Functions HTTP smoke, TypeScript, focused ESLint, production build and offline predeploy preparation (18 generated backend artifacts). Local read-only release preflight returned exit 1, BLOCKED. The conversation axe scan returned zero violations for the configured checks. Device/browser gaps above are unexecuted environments, not skipped cases inside these suites.

In the final run two simultaneous identical offers returned successfully with a single stored offer per room. Wall times for each concurrent pair were 3.06 s (swap) and 3.39 s (calendar). Four rapid simultaneous joins converged on one generation. The DM contention workload's six calls succeeded, including two idempotent retries, with sorted latencies of 2.802, 3.205, 3.327, 3.364, 3.364 and 3.645 s. Backend-internal transaction retries, CPU and network utilization were not instrumented. The signaling transaction reads seven documents on the eligible path and writes at most one per operation; reads, unchanged joins and exact packet retries perform no write. Polling/denial volume and repeated generation churn remain cost risks. The one-off local runs do not establish production throughput.
