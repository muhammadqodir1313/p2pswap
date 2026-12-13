# Phase 3F handoff

Completed locally: baseline replay, protocol/expiry checks, deterministic legacy retirement model, Firebase emulator and Chromium regression, financial-source review and staging approval package. No staging validation or subsequent phase has begun.

Next proposed work is a **separately authorized staging rehearsal**. The user must supply the target and permission scope. The realtime, security, Firebase, data/finance, hosting and release owners must approve the relevant controls before anyone obtains data, changes infrastructure or drains a service.

## Offline legacy inventory specification

Input: a separately approved, read-only, versioned offline export or synthetic fixture with an explicit schema and manifest, collection coverage, export time and checksum. Reject missing collections as unknown; absence in a partial export is not evidence of absence. No credentials, SDKs, SQL connections or remote queries. Minimize PII, exclude DM bodies, SDP, tokens and recordings. Process locally; retain only aggregate counts and a separately access-controlled exception manifest with pseudonymous references.

1. Record swap/calendar collection and ID-prefix agreement. Count state by schema version, role pair and collection, including foreign, malformed, unknown and missing states. Validate distinct requester/partner or owner/partner, allowed UID shape and profile existence.
2. Check paired profile activity flags separately for explicit true, false, absent, malformed and demo. Recompute canonical key using project chatPairKey semantics. Compare sorted membership, canonical blockedBy and both owner projections; classify never-created, orphan and contradictory evidence separately.
3. For bookings, validate schedule, timezone, rescheduling/version history, status transition provenance and attendance flags. Cross-reference deterministic ledger references and amounts with confirmed actors, attestation timestamps and roles. Keep missing evidence unresolved; never infer attendance from presence or media.
4. Enumerate moderator exceptions, privileged history access and historical client versions where recorded. Include manifest coverage for old hosting origins/builds; label unknown active tabs/service workers explicitly.
5. Report counts per anomaly with provenance and owner for manual adjudication. Require data/finance/security review. No repair, deletion, backfill, settlement, inferred version floor or automatically approved records.

## Operational handoff

Capture per-operation p50/p95/p99, aborts, retries, denials, duplicate writes, active listeners, churn and teardown. Compare cold/warm and bounded polls across hot/cold rooms. Use aggregated telemetry without identity, SDP or private text. Investigate p95 over 2 s or terminal aborts over 1% for 10 min as proposed staging thresholds, pending owner approval. Treat any confirmed post-restriction access as a stop. Define physical deletion for expired SDP and budget notifications/receipts separately before enabling the feature. Lessons, booking expansion and PeerPoints remain gated on all P0s, independently approved completion evidence and server settlement tests.
