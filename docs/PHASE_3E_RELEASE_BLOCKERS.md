# Release blockers and non-executing review

**NO-GO.** Keep both feature gates closed outside local emulation.

| Priority | Status | Owner and evidence required |
|---|---|---|
| P0 canonical block divergence | Resolved locally for tested pair/projection shapes | Firebase owner verifies exact named rules, integration outcomes and the impact of malformed/missing legacy UIDs in an approved offline inventory. |
| P0 new signaling authorization | Verified locally only | Security owner verifies signed Firebase tokens, IAM, named target, transaction boundaries and revocation in approved staging. Select production retention and polling budgets first. |
| P0 legacy realtime | Blocked on external policy | Realtime owner inventories old projects/topics/bundles and proves server denial of public publish, receive, join and reconnect, including already connected clients. Disabling a UI button or moving new SDP is insufficient. |
| P0 media revocation | Requires product/security decision | Decide whether revocation must forcibly end established media. Even immediate denial of signaling cannot force two noncooperating P2P clients to disconnect. Require controlled relay/media service if this is mandatory. |
| P0 historical calendars/settlements | Blocked | Data and finance owners review offline provenance of participants, status, flags and ledgers. No automatic reconciliation or financial changes. |
| P0 platform targeting and rollout | Requires production validation and approval | Release owner obtains hosting target, approved window, rollback/roll-forward, IAM and authorized deployment inventory. |
| P1 resource and access gaps | Open | Budget per-account refresh/denial traffic, protect SDP retention, test TURN/restrictive networks and address long-thread memory, cross-browser/mobile and accessibility gaps. |

## Named database checklist

Verify project alias and absence of implicit default target in .firebaserc. Match the web config and Admin selector to project beaming-multiplexer-qsmzh and database ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1. Compare firebase.json rule target, compiled manifest, deployed rules version, service-account IAM and actual composite/single-field indexes on that database. No explicit index manifest is configured. Check production artifact environment and confirm local emulator flags are absent. The only deliberate default DB selection is in isolated emulator configuration. Offline preparation verifies source/manifest/CLI resolution; it cannot verify deployed rules, IAM or indexes.

## Sequence requiring future authorization

1. Obtain approvals from product, security, data, finance, operations and service owners. Inventory active calls, historical shapes, legacy hostnames, service workers/CDN behavior and old callable versions; archive only approved configuration evidence.
2. Prove the replacement transport and revocation in staging. Review indexes and least-privilege IAM. Stage compatible rules and inactive Functions before exposing clients. Monitor deny/abort rates.
3. Publish a supported-version policy and minimum client version enforced by the server. Announce a window and drain active calls. Preserve Firestore history access. Old public clients cannot be retired by a frontend refresh alone.
4. At the approved boundary deny old public joins, sends and receives, disconnect existing subscriptions and verify denial from an old client. If that is impossible, pause the rollout. Coordinate P2P call termination according to the approved media policy.
5. Activate only the verified replacement, then the approved hosted frontend. Verify two-party negotiation, reconnect, block/close revocation, historical reads and denial for outsiders. Observe errors and billing. These components cannot change atomically.
6. On failure keep legacy public access closed. Return the feature to its disabled gate or roll forward a compatible build. A client rollback that needs the retired public room is unsafe.
