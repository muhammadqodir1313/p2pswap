# Separate staging authorization request template

Status PENDING. This document grants no access. Proposed project = <explicit staging project>, database = <explicit non-default staging database>, hosting/CDN = <approved staging origin>, realtime service = <dedicated staging instance>. Never repoint the current local callable or reuse production credentials. The intended production database string is ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1; no staging database identity has been provided.

| Required approval | Decision/evidence needed | Status |
|---|---|---|
| User/security owner | Exact target, permitted read/write/deploy operations, synthetic data scope, evidence handling, security contact | PENDING |
| Firebase owner | Least privilege: runtime document read/write on intended database only; reviewed Functions invoker policy; separate scoped Rules/index/Functions release principal; audit viewer for evidence. Verify actual IAM bindings and service accounts. | PENDING |
| Realtime owner | Independent publish/subscribe/join denial, disconnect and reconnect tests for old clients; dedicated isolated instance and operator with policy/session management privileges | PENDING |
| Data/finance | Approved offline export, attestation/version policy, unchanged balance checks; explicit permission for synthetic fixtures only | PENDING |
| Product/security | Media contract A or B, minimum supported version, session drain and user communications | OPEN |
| Hosting/release/incident lead | Approved host, provenance of assets/cache policy, monitoring thresholds, feature disable and roll-forward owner | PENDING |
| Operations/budget | Proposed 60-minute staffed window with a 15-minute abort checkpoint; actual date, cost ceiling, request budget, on-call contacts and stop authority | PENDING |

Configuration review: identify frontend Firebase project/auth domain, explicit named database and allowed origins; verify IAM, signed token issuer/audience/expiry, deployed Rules digest, indexes and finance restrictions. Review source manifest and environment. Local-only settings VITE_FIREBASE_EMULATORS, VITE_CHAT_WORKSPACE, CHAT_REQUESTS_EMULATOR_ENABLED, GCLOUD_PROJECT and emulator host variables must never implicitly authorize staging. A separately reviewed staging gate and build are prerequisites. No remote policies or live secrets are supplied here.

Fixtures: synthetic members A/B, outsider C, blocked D, unsupported legacy E, admin-claim outsider F and disabled G. Cover active/pending/expired/closed sessions, reconnect, divergent projections and older-shaped profiles. Baseline financial fields before and after; avoid settlement, real bookings, payments or real media. Capture only redacted counters, status codes, rules/index fingerprints and track/socket lifecycle outcomes.

Acceptance evidence required from staging:
1. Signed token verification and named database routing.
2. Actual deployed read/write rules, indexes and IAM, including private/financial deny paths.
3. Old public join, publish and receive each denied. Observe no delivery to an existing subscriber; inspect operator-side eviction; reconnect from the exact cached client fails.
4. Supported A/B complete negotiation, C/F cannot receive, either-direction block and closure deny the next signaling operation. Confirm old generation cannot resume.
5. Established-media termination matches the explicitly approved contract, including a noncooperating endpoint for B.
6. Historical authorized reads survive. No financial fields change.
7. Monitoring records expected counts/errors without message/SDP content. Rehearse feature-disable and roll-forward while legacy remains closed.

Stop on any unmet condition. No staging service may be contacted until the user explicitly authorizes the named environment and operations.
