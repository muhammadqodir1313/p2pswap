# Phase 3F release readiness

**Production NO-GO. Staging access not authorized.** Local milestones below provide evidence for planning. Staging and production status for every row is **unverified**.

| Gate | Local conclusion | Owner | Evidence required to close |
|---|---|---|---|
| P0-A public Realtime | Current legacy adapter still requests public-style room topics. | Realtime/security | Actual deny at external join, subscribe, publish, receive and reconnect boundaries for old/unauthorized clients. |
| P0-B stale clients | Retirement sequencing verified only by simulation. No deployed binary floor known. | Realtime/hosting | Operator-side eviction, existing subscription stops receiving, queued packets denied, cached client cannot rejoin. Verify service-worker/CDN inventory. |
| P0-C signaling | Demo-only v1 transaction rechecks authorization and credential expiry. No production switch. | Firebase | Signed-token validation, correct named DB, device contention, end-to-end network and approved cost limits. |
| P0-D media | Contract A vs B OPEN. Ended local synthetic track cannot prove noncooperative peer termination. | Product/security | Explicit contract and measured media termination under that contract. |
| P0-E finance | Premature/future booking attestation and older flag provenance unresolved. Current rules/ledger do not establish lesson completion. | Data/finance/product | Offline reconciliation, approved attestation/time/version contract, scoped regressions and independent review. |
| P0-F legacy inventory | Specification complete; no real export or population analysis authorized. | Data/privacy | Approved inventory with unknowns quarantined; history and moderator policy reviewed. |
| P0-G named DB and IAM | Web config and Admin code specify intended named DB. Offline rules-target/manifest and predeploy verified. Default emulator database is deliberate. | Firebase/security | Deployed route, signed token issuer/audience, IAM, indexes, default-deny rules and financial-write controls on intended target. |
| P0-H governance | Window, target, operator identities, budget, rollback/signoff all PENDING. | Release/incident lead | Signed approvals, dry-run evidence, staffed window, secure roll-forward artifact. |
| P1 availability/cost | One offer/answer, transaction retries, per-read membership checks; poll/denial volume and cross-device contention remain. | Backend/operations | End-to-end latency and regional load distribution under repeated device reconnects; configure alert budgets. |
| P1 storage | Mailbox expiry is logical. Last SDP can outlive its lease. DM receipts, notifications, immutable messages and read ordinals grow at different rates. | Security/data/product | Approve physical disposal/replay policy and privacy limits without breaking idempotency. No TTL enabled. |
| P1 client/device | Local track/listener teardown evidence; duration and device coverage limited. | Web/mobile QA | Physical IME, VoiceOver/TalkBack, Firefox/WebKit, native zoom, restricted NAT/TURN, extended offline and multi-hour heap profiling. |

Operational stop rule: any observed unauthorized success after committed revocation, live private-content logging, incorrect settlement, or legacy traffic after retirement stops cutover. Disable replacement, retain external denial, preserve minimal redacted evidence and notify the approved incident lead.
