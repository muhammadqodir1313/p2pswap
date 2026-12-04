# Phase 3D end-to-end QA

## Reproduction environment

Windows local checkout at f3c49b2 with pre-existing uncommitted work. Node 22 for Functions and Node 24 for the frontend. Start the emulator with CHAT_REQUESTS_EMULATOR_ENABLED=true and the repository's firebase.chat-test.json. Run the Vite preview with VITE_FIREBASE_EMULATORS=true and VITE_CHAT_WORKSPACE=true. The preview origin was http://127.0.0.1:3000.

- Emulator command: `node node_modules/firebase-tools/lib/bin/firebase.js emulators:start --only firestore,auth,functions --project demo-peerswap-chat-ui --config firebase.chat-test.json`.
- Preview command: `node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 3000 --strictPort`.
- Browser/HTTP environment: GCLOUD_PROJECT=demo-peerswap-chat-ui, FIRESTORE_EMULATOR_HOST=127.0.0.1:8187, FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9197. Functions used 127.0.0.1:5187. The rules runner independently allocates a fresh demo-peerswap-chat-* namespace on port 8187. Fixtures use generated identities and IDs. No clear/reset or production data access.

## Executed checks

| Command | Environment | Result |
|---|---|---|
| npm run test:unit | Node 24 | Baseline 32/32 (0.42 s); final 35/35 (1.54 s). |
| node --test functions/test/*.test.mjs | Node 22 | Baseline 47/47 (4.41 s); final 47/47 (7.79 s). The offline build suite intentionally exercises a failing compiler fixture. |
| node scripts/test-chat-consent.mjs | Node 22, dedicated Firestore | Baseline 37/37 (56.13 s); final 42/42 (74.34 s). Covers consent, messages, read positions, notification isolation, status transitions, direct-write denial, legacy rules and contention. |
| node test/chat-consent.http.mjs | Node 22, dedicated Auth/Functions/Firestore | One standalone HTTP smoke script passed (4.43 s wall time). Exercises real emulator tokens and the callable protocol. Assertions are not counted as separate test cases. |
| node --test e2e/chat-workspace.browser.mjs | Node 24, Playwright 1.64.1, Chromium headless | One multi-account browser scenario. See run record below. |
| npm run typecheck | Node 24 | Passed application and E2E TypeScript checks. |
| node node_modules/eslint/bin/eslint.js src/integrations/supabase/mock-client.ts functions/src/index.ts src/lib/session-room.ts test/chat-consent.emulator.mjs test/chat-hardening.unit.test.mjs test/chat-consent.http.mjs e2e/chat-workspace.browser.mjs | Node 24 | Focused check over implementation and test changes. See final run record. |
| npm run build | Node 24, emulator flags absent | Passed the production build. |
| node scripts/verify-deploy-preparation.mjs | Node 22, offline | Passed; local compiler manifest and named rules target verified. |
| node scripts/release-preflight.mjs | Offline static repository check | BLOCKED as intended on historical calendar provenance and release approval. |

Zero failures and zero skipped in the final numbered unit, Functions and rules suites. Earlier intermediate failures were a static test inspecting the old selector, a fixture assuming a disabled composer meant a committed block, a synthetic pair colliding with a previously created request, and a logout assertion assuming only one valid route. Updated the assertions/fixtures to wait for committed UI state, use a distinct pair, and support the actual signed-out navigation. Preserved authorization assertions. Focused lint initially reported formatting errors; formatted the touched tests.

## Integrity and contention

Six simultaneous callable invocations shared a sender across two accepted DMs, with opposing senders and duplicate operation IDs. Final sorted client-observed latencies in milliseconds: 5,476 / 6,492 / 10,183 / 12,083 / 13,270 / 17,145. Nearest-rank p50 was 10,183 ms and p95 was 17,145 ms. Six succeeded, zero surfaced transaction aborts. Four unique sends committed; two retries returned their prior operation. Per conversation the sequence set was [1,2,3] including the introduction, with three positions, correct unread totals and deterministic recipient notifications. Internal SDK retry counts were not instrumented. This is a small local workload alongside other QA, not a throughput benchmark. Separate existing tests race final rate-limit slots, send/read, block/accept, repeated sends, and two read cursors.

History boundary fixtures exercised 0 (rejected), 1, 32, 33, 64 and 65. Independent fixtures exercised an invalid sender, sequence gap, duplicate sequence, malformed checkpoints and resume after partial initialization. Tests checked the unpublished state after failed validation. No migration ran.

## Browser evidence and limits

Real emulator login, discovery, introduction, cancel/reject/report/accept, single intro, retry identity, notifications, two-way messaging, server-confirmed reads, block and resume, permitted history, logout and outsider deep link were exercised. The test distinguishes blocking an actual send from waiting for transient loading. Notification dismissal left message unread. Hidden document and open menu suppressed acknowledgment. A history gap and fetching older messages alone did not advance the cursor. Concurrent prepend/append preserved unique rows. A delayed read response after a newer device acknowledgment could not regress the server cursor. The UI retained normal loading and recovery controls offline and after reconnect.

Desktop Chromium with Playwright viewport emulation covered 320, 360, 390, 768, 1024 and 1440 CSS pixels and reduced motion. Document overflow checks passed. Keyboard checks included Tab within a dialog, Escape, Enter and Shift+Enter. CSS zoom at 200% was exercised in the thread; native browser zoom, physical keyboard/IME behavior and pinch zoom remain unverified. axe-core 4.14.0 reported zero violations for its WCAG 2 A/AA and 2.1 AA checks on the tested desktop conversation. This is a single-screen automated result. Firefox and WebKit runtimes were unavailable. VoiceOver, TalkBack, real devices, sustained network interruption and multi-hour memory behavior were not tested.

Artifacts generated: e2e/artifacts/phase3d/desktop.png, mobile.png and accessibility.json. Screenshots are synthetic conversation data. No production account or media call was used.

## Final run record

Final Chromium scenario: **1 passed, 0 failed, 0 skipped**, 44.32 s including runner overhead. It also verified that a profile dialog suppressed reads, a 75-line Unicode message stayed unread after only its ends had been displayed, and scrolling through its intervening content advanced the server receipt. A very long profile name at 320 px stayed within the viewport. A real initialization response was withheld after its first 32-row batch committed, then delivered after logout and login as another account. The old job did not issue a second batch, and the new account saw an access error with zero message bubbles. The browser completed with zero uncaught page exceptions. The test checked all four synthetic accounts' starting balances and weekly lesson counters at the end.

Focused ESLint passed. Across the final numbered suites there were **125 passes, 0 failures and 0 skips**: 35 frontend/unit, 47 Functions, 42 rules/service integration, and one browser scenario. The HTTP smoke and build/tool checks are additional and excluded from that count. Runtime absence is reported in the coverage section rather than counted as skipped test cases. The legacy rules were exercised through actual client SDK reads and writes against Firestore; live legacy media interoperability and Supabase policies remain unverified.
