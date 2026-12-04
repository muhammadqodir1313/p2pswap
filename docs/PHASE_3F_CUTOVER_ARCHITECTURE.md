# Phase 3F cutover architecture and decision

**Staging candidate:** retain the Firebase callable pilot for a separately approved rehearsal. Keep its local feature gate closed outside the demo workspace. It can serialize authorization changes and signaling access in one store. It has no persistent signaling subscription or media enforcement point.

```mermaid
flowchart LR
  Old[Cached old client] --> Legacy[Legacy Supabase topic]
  New[Supported client] -->|Firebase identity| Gate[Callable admission]
  Gate -->|transaction| Records[Session, profiles, blocks and mailbox]
  New <-->|independent P2P media| Peer
  Ops[External realtime owner] -->|deny and disconnect| Legacy
```

| Candidate | Identity, send and receive | Revocation, cost and ownership |
|---|---|---|
| Private Supabase channels | Bridge Firebase identity to short-lived scoped credentials. Private-topic publish and receive policies plus a verified membership mirror. | Better push/trickle delivery. Mirror freshness, existing-channel eviction and public endpoint retirement need Realtime owner verification. |
| Firebase callable | Every join, publish and read checks live authority. Owner/requester offers, named partner answers. Per-generation role-owned slots bound duplicate writes. | Repeated reads, cold starts and contention; SDP-bundled ICE only, devices compete for a slot. Firebase owner responsible. No separate credential/signaling service. |
| Authenticated gateway | Verify signed Firebase tokens and authorize each room's receive/publish. Bind sockets to revocable membership. | Supports push, trickle ICE and device coordination. Requires hosting, cross-instance eviction, monitoring and incident ownership. No approved gateway exists. |

**Candidate client procedure:** join with current Firebase identity and obtain generation/expiry. Gather ICE within a deadline and publish one complete bounded offer. Partner retrieves it and uploads one bounded answer. Poll only while awaiting the other description; propose exponential backoff from 0.5 to 4 seconds with jitter and a maximum of 20 reads within the remaining generation. Stop on logout, denial, expiry or cancellation. Close tracks, peer connection, channel and outstanding timers. Rejoin for a new generation only after fresh user action/authorization. No automatic fallback to a retired room. This polling schedule is a staging proposal.

**Version policy:** proposed minimum is the v1 callable signaling contract. Broadcast-only clients are unsupported after retirement. The pilot's existing v1 request shape remains compatible. Version is protocol negotiation, not proof of client authenticity. A caller implementing v1 must still pass every identity and session check. Exact deployed app-version floor PENDING. Historical reads are outside this policy. Unsupported users should receive an Uzbek refresh/reopen prompt and retain authorized prior chat history.

**Media policy OPEN:** contract A denies future signaling and asks cooperative clients to end calls; private peers may continue independently. Operationally simpler, lower media hosting cost. Contract B requires an exclusively controlled media path, authenticated revocable forwarding, no direct bypass and demonstrated enforcement against a noncooperating peer. A TURN allocation alone cannot establish immediate revocation. An SFU/controlled relay adds bandwidth, operational cost, region-dependent latency, and a new privacy/key-handling review. Security/product must decide in writing.

**Non-atomic sequence:** approve owners and target → inventory history and old clients → isolate staging and verify replacement authorization → stage compatible rules/indexes and inactive Functions → validate monitoring and denial probes → announce window and drain calls → deny old joins, publishes and receives → disconnect existing subscriptions and clear pending deliveries → retry from previously connected and freshly opened old clients → activate replacement → release approved frontend → verify negotiation, block/close revocation, retained history and unchanged balances → observe and decide. A partial failure leaves replacement disabled and the retired route closed. Roll forward after new evidence. Rollback must never restore public communication.
