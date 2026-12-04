# Phase 3E handoff

**Next recommended phase:** an authorized staging cutover rehearsal with a realtime owner, mobile QA and the Firebase release owner. Keep production chat activation, new learning workflows and PeerPoints work gated on the release matrix.

## Operational plan (proposed; no telemetry or TTL activated)

| Owner | Metric and initial investigation threshold | Response |
|---|---|---|
| Backend | Aggregate p50/p95/p99 latency per operation, SDK retries, final aborts and successful unique packets. Investigate p95 above 2 s or aborts above 1% for 10 min in staging. | Separate cold start, lock wait, sender limiter and parent contention. Tune polling/backoff under load before considering sharding. |
| Security | Aggregate denials by reason class, read/publish after committed restriction, generation mismatch and unrecognized legacy states. One successful post-restriction authorization is a release stop. | Correlate by short-lived synthetic trace ID; inspect policy versions and transaction ordering. No SDP/ICE, UID, tokens, room IDs, private text or browser device identifiers in retained telemetry. |
| Data/platform | Documents/bytes per active conversation, writes per unique send, notifications per recipient, receipts per operation and initialization reads per completed checkpoint. Investigate sustained doubling against an established staging baseline. | Eight ordinary DM writes, sender limiter, inbox updates, incoming ordinal records and repeated initialization dominate cost. Classify redundant retries separately. |
| Web/mobile | Active listener count after navigation/logout, mounted history rows, memory after successive page loads, reconnect latency and active media tracks after teardown. Any persistent capture after teardown is a stop. | Test physical Android/iOS keyboards, native zoom, VoiceOver/TalkBack, Firefox/WebKit, restricted networks, multi-hour threads and prolonged disconnection. |

Capacity rehearsal: use isolated identities across hot and cold rooms, vary active senders, devices and candidate counts, measure database reads/writes, retries and memory while overlapping block/close with activity. Repeat under network impairment and on physical devices. Initial alert thresholds are proposals, not production SLOs. Request budget, App Check, poll backoff, admission rate limits and maximum concurrent devices need approval and validation.

One pilot room document holds up to two bounded descriptions. Expired content is logically unreadable through the callable but remains stored until a subsequent join overwrites it. Approve prompt physical disposal for signaling separately. Consider a 24-hour retry horizon for future disposable signaling operations only after guaranteeing all older clients reject expired IDs. DM receipts, read ordinals, accepted grants, message IDs and financial evidence have different lifetimes. Acknowledged notifications are a potential retention candidate after product/legal review. Do not apply a blanket retention window.

Obtain an approved offline historical inventory, signed-token/staging IAM verification, a supported client/version policy, a real server-side public-channel denial procedure, evidence for active connection termination, maintenance approval, and a roll-forward build. Do not restore the old public room on rollback. Lessons and PeerPoints also require separately approved accounting policy, trusted attendance provenance and idempotent settlement verification.
