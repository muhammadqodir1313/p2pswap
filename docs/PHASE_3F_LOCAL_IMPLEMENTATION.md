# Phase 3F local implementation

The only application-runtime edits affect the demo-only signaling callable. The caller's decoded credential expiry now follows the operation into the Firestore transaction. Each attempt checks expiry after the authorization reads. The protocol accepts the existing implicit v1 request shape or explicit version 1. Unsupported versions fail before data access. The version field describes compatibility; identity, membership, blocks and session state remain independent authorization checks. The real video interface still uses the legacy channel.

## Files attributable to this phase

| Files | Change |
|---|---|
| `functions/src/index.ts`, `functions/src/room-exchange.ts` | Pass verified expiry into transaction and enforce the local protocol contract. |
| `functions/lib/index.js`, `functions/lib/index.js.map`, `functions/lib/room-exchange.js`, `functions/lib/room-exchange.js.map`, `functions/lib/build-manifest.json` | Rebuilt offline Functions artifacts. |
| `test/chat-consent.emulator.mjs` | Added a transaction-level version, contention, expiry, closure and polling regression. |
| `test/fixtures/realtime-cutover.mjs`, `test/realtime-cutover.unit.test.mjs` | Deterministic local cutover model and ordering test. No service endpoint. |
| `e2e/chat-workspace.browser.mjs` | Added loopback WebSocket guard, service-worker blocking, protocol checks, browser rehearsal, synthetic media teardown and listener checks. |
| `e2e/artifacts/phase3f/desktop.png`, `e2e/artifacts/phase3f/mobile.png`, `e2e/artifacts/phase3f/accessibility.json` | Chromium evidence. The three earlier Phase 3E artifacts matched their original SHA-256 hashes after baseline testing. |
| `docs/PHASE_3F_SECURITY_AUDIT.md`, `docs/PHASE_3F_CUTOVER_ARCHITECTURE.md`, `docs/PHASE_3F_STAGING_APPROVAL_PACKAGE.md` | Evidence and decision records prepared before implementation. |
| `docs/PHASE_3F_LOCAL_IMPLEMENTATION.md`, `docs/PHASE_3F_LOCAL_QA.md`, `docs/PHASE_3F_RELEASE_READINESS.md`, `docs/PHASE_3F_NEXT_PHASE_HANDOFF.md` | Local implementation, verification, release gates and handoff. |

Existing history reads and the gated legacy video path retain their previous contracts. Local project and emulator checks continue to isolate the callable. No server-enforced retirement exists for external Realtime in this checkout. Signed-token, named-database/IAM and external deny/evict evidence require separate authorization. The phase did not deploy or change settlement, balances, subscriptions, policies or historical data.
