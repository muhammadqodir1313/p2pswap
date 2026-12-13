# Phase 3D release readiness

**Decision: NO-GO.** Keep the chat backend demo/loopback gate and the frontend development/emulator gate in place.

| Priority | Gate | Status | Evidence or exit criterion |
|---|---|---|---|
| P0 | Legacy Firestore writes, logistics and historical reads | Verified locally only | Rules tests cover live session grants, block projections, disabled profiles and history. Confirm actual legacy status/role values, projection parity and authorized moderator policy on an approved offline inventory. Then verify the deployed named rules under separate authorization. |
| P0 | Supabase consent and legacy clients | Blocked | Public-style room subscriptions for presence, typing and WebRTC remain outside Firebase authorization. Require participant-bound tokens, private channels with server-enforced publish and receive policy, revocation for blocked/closed sessions and a tested retirement path for old public clients. Local cleanup cannot invalidate old clients. |
| P0 | Firestore database targeting | Resolved locally / requires production validation | Web and Admin code target ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1 in the configured project beaming-multiplexer-qsmzh. Local Firebase CLI resolution verified for rules. Rules target in firebase.json declares no explicit index manifest. Verify deployed indexes, rule version and IAM on the intended database under separate authorization. |
| P0 | Production authorization and evidence | Blocked | Confirm participant-only DM reads, owner-only projections, deny-by-default writes and server-only finance with approved deployed configuration evidence. No production test authority was granted. Legacy session moderator access is broader than DM access. |
| P0 | Calendar and attendance provenance | Blocked | Historical inventory and settlement evidence require an approved offline export review. Browser attendance broadcasts and local storage cannot establish provenance. |
| P0 | Hosting, window, rollback and roll-forward | Blocked | Product/operations must approve target, change window, sequencing of client/rules/Functions and a compatible rollback. These releases are non-atomic. No target was changed. |
| P1 | Hot documents and latency | Verified locally only | Two DMs sharing a sender and simultaneous operations produced correct state but substantial latency in the emulator. Require separately approved representative load testing, retry/abort instrumentation and budgets. |
| P1 | Storage/notification growth and retention | Requires product decision | Preserve historical evidence, ordinal lookup and retry semantics. Decide replay horizon, notification retention, consent/report retention and quotas before deleting anything. |
| P1 | Long sessions, reconnect and devices | Verified locally only | Bounded history and short offline recovery tested. Multi-hour load, storage-disabled mode, real keyboard/IME, device resume, VoiceOver/TalkBack and other browser engines remain unverified. |
| P1 | Repeated low-value operations | Requires design | Fresh operation keys and repeated initialization/reads can consume resources without another user-visible action. Define budgets without breaking recovery or action-ID collision detection. |

The read-only preflight returned BLOCKED. Its output covers calendar provenance and release approvals. The source audit adds the realtime, compatibility, IAM and capacity gates above. The offline preparation verified 16 compiler outputs and the local predeploy hook. Neither operation contacted a production database.
