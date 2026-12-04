# Phase 3E implementation

| File | Change |
|---|---|
| firestore.rules | Canonical pair plus owner projection checks for live legacy chat and logistics. Reads and existing moderator history policy preserved. |
| functions/src/room-exchange.ts | Local transactional signaling, identity context checks, bounded role-owned SDP envelopes, expiry, version binding and replay handling. |
| functions/src/index.ts | New demo-only callable using the existing named-database selector and production-disabled gate. |
| src/lib/session-room.ts | Room adapter checks the active Firebase account before dispatch and send, detaches on identity change, propagates channel failures and stops idempotently. Client filtering alone is not remote authorization. |
| src/components/VideoSessionModal.tsx | Stop late media acquisition, close failed rooms, show an Uzbek error instead of a simulated successful stream, and derive connected status from a remote track rather than a presence broadcast. |
| functions/test/room-identity.test.mjs | Claims boundary regression without signing or publishing tokens. |
| test/chat-consent.emulator.mjs | Canonical/projection inconsistencies, profile shape, closed sessions, lifecycle races, replay, limits and typed signaling across both session groups. |
| e2e/chat-workspace.browser.mjs | Phase 3E evidence directory and multi-account browser coverage of the real callable, video failure, logout cleanup and legacy Firestore history. |
| functions/lib/index.js, functions/lib/index.js.map, functions/lib/room-exchange.js, functions/lib/room-exchange.js.map, functions/lib/build-manifest.json | Generated Functions artifacts and integrity manifest. |
| docs/PHASE_3E_SECURITY_ARCHITECTURE.md, docs/PHASE_3E_LEGACY_CONTRACT_AUDIT.md, docs/PHASE_3E_IMPLEMENTATION_REPORT.md, docs/PHASE_3E_SECURITY_QA.md, docs/PHASE_3E_RELEASE_BLOCKERS.md, docs/PHASE_3E_NEXT_PHASE_HANDOFF.md | Architecture, contract, implementation, evidence and handoff. |
| e2e/artifacts/phase3e/desktop.png, mobile.png, accessibility.json | Browser evidence with synthetic users. Baseline execution also regenerated the existing Phase 3D browser evidence. |

No production cutover, remote policy edit, production data access, migration, deployment, TTL, historical cleanup, payment or settlement change, commit or push. Historical read permissions and legitimate legacy video transport were preserved.
