# Phase 3E architecture decision (recorded before code changes)

The 125 baseline tests passed on f3c49b2 with 189 pre-existing Git status entries. Phase 3D provided evidence for Firebase DM and for legacy writes when block projections were present. Its tests did not establish authorization of a Supabase room. One material limitation of the legacy rules is the explicit !exists(projection) branch: an authoritative block could be missed if its projection was missing.

| Transport and entry point | Authentication, receiver and publisher | Lifecycle / block / old client | Risk |
|---|---|---|---|
| DM and introduction: chat.ts, private-message.ts, chat-access.ts; browser Conversation and private-message-history | Firebase callable identity, accepted canonical pair, origin grant and intro. Members read bounded Firestore history; only server writes. Owner-only inbox/notification projections. | Block/disable stops send/read acknowledgment; authorized historical reads continue. Client version cannot override rules. | P1 contention |
| Legacy swap chat and calendar booking chat: session-room.ts subscribeSessionMessages/sendSessionChatMessage/updateSessionChatMessage | Firestore listener and transactions. Parent requester/partner or owner/partner plus historical moderator read. Current live writes and logistics require participant, active status and both profiles. | Same rules for old bundles once released. Block projection integrity is a separate gate. Calendar prefix routing requires inventory. | P0 |
| Typing and attendance presence: createSessionChannel, RealtimeSessionChat, VideoSessionModal | Public-style Supabase Broadcast topic derived from session ID. Payload includes self-declared identity; no private join option, token exchange or Firebase authorization check. No dedicated Supabase Presence API found. | Neither receive nor publish is scoped to live Firestore membership in repository code. Old subscriptions can persist; external service state unknown. | P0 |
| SDP offers/answers, ICE and browser media: VideoSessionModal | Same broadcast room exchanges signaling; RTCPeerConnection uses direct media and STUN. Room access, stated sender or a connected flag does not authenticate the peer. | No session epoch, expiry or server-enforced revocation in adapter. Delivered signaling/media cannot be recalled. For an established P2P call a signaling cutoff alone cannot force hostile peers to disconnect. | P0 |
| Standalone BroadcastChannel in mock-client.ts | Same browser origin and named channel; no Firebase identity binding. Used by dedicated emulator preview for legacy events. | Local close detaches listeners. Other clients are independent. This cannot verify public-service policy. | P1 |
| Retired message-body broadcast/update and local chat history | Removed from current adapter in 3D. Earlier binaries may contain both. Legacy Supabase table policies do not authorize realtime.messages. | Actual deployed bundles, cached assets, installed service workers and old subscriptions UNKNOWN. No service-worker registration found in current app source. | P0 cutover |
| Local attendance markers and IndexedDB recordings | Browser storage, room scoped. No trusted membership proof. Calendar and swap settlement are independent server transactions. | Local device data can outlive logout. Historical retention/ownership needs a separate decision. | P1 |

```mermaid
flowchart LR
  Browser -->|Firebase ID token| Callable
  Callable -->|transaction| Session[Session, profiles and block records]
  Browser -->|Firestore Rules| History[DM and session history]
  Browser -->|legacy broadcast| Supabase[Separate identity and policy boundary]
  Supabase --> Peer
  Browser <-->|direct WebRTC media| Peer
```

## Decision matrix

| Option | Model | Decision |
|---|---|---|
| A. Private Supabase channels | Bridge verified Firebase identity to narrowly scoped JWTs, private topics and separate publish/receive RLS; coordinate refresh, revoke existing subscriptions and disable public access. | Viable only after demonstrating identity synchronization, revocation and old-client cutoff. No bridge or deployed policy evidence is available. |
| B. Firebase-native signaling | Callable admits each operation in a Firestore transaction against session, profiles and canonical block records. A short-lived room generation prevents stale operation reuse. Server determines sender and peer. | Selected for the MVP prototype because authorization changes and packet delivery can share one transactional authority. Costs include repeated reads, write contention, polling latency and sensitive temporary storage. Benchmark before rollout. |
| C. Dedicated signaling gateway | Verify Firebase tokens, subscribe to trusted authorization changes, disconnect sockets, coordinate revocation across replicas. | Attractive for sustained ICE traffic. Requires new hosting, availability monitoring, revocation propagation and an operator. No such deployment is authorized. |

Safe local scope: improve legacy block consistency with canonical pair lookup where supported; implement a gated bounded signaling slice on demo emulators only; fix video lifecycle failure/cleanup without replacing the working legacy transport. Do not silently switch production clients. Explicit client rotation, policy enforcement on the old public transport, trusted media relay if forced media cutoff is required, and historical data reconciliation require separate approval.

Public product documentation describes private channel RLS and the independent public-access switch. Deployed settings were not queried. [Supabase Realtime authorization](https://supabase.com/docs/guides/realtime/authorization)

## Implemented local boundary

exchangeSessionSignal is a callable gated by the existing demo-project, emulator and loopback checks. Firebase supplies the callable identity. The pilot additionally checks subject, audience, issuer and expiration on the verified context. Deployed signature verification and IAM were not exercised. No signing key or separate identity provider exists in the slice.

Each join/read/publish transaction reads the parent, two profiles, canonical pair, two owner projections and one backend-only room document. Roles come from the parent. Direct client get/list/write has no allow clause. The generation is shared between the two identities and never grants access by itself. Every operation reauthorizes. The generation is bound to nanosecond update versions of all six authorization records; closing/reopening, blocking/unblocking or rescheduling invalidates the previous generation. This intentionally invalidates a pilot negotiation even for an unrelated profile edit. The server allows a 60-second negotiation window, further bounded by a calendar booking's end. It admits calendar signaling only during an explicitly dated live booking.

Each generation holds at most one complete offer from the owner/requester and one answer from the partner. Identical retries return success without writing. Changed packets for an occupied slot are denied. ICE candidates travel in the SDP (at most 32 candidate lines, 32 KiB per description). The validator bounds printable lines, media types, fingerprint and ICE fields; full SDP negotiation still belongs to WebRTC. No arbitrary event bus, trickle candidates, subscription token or raw IAM credential is exposed. Two devices of one identity can contend for the same slot. This is a negotiation prototype, not a complete multi-device calling product.

After a committed restriction the next authorized operation must observe the restriction. An operation already authorized in an earlier serial order may finish delivering its response. Previously delivered SDP, an established peer connection, cached old clients and remote room policies cannot be revoked by this transaction. There is no remote socket in this pilot. The production adapter still uses the legacy transport until external denial and compatible handoff can be verified. SDP expiration blocks access but does not physically erase the row. No TTL was enabled. Secure retention, per-actor cost limits, media revocation and network-level delivery remain release gates.
