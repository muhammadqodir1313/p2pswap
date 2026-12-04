# Phase 3G settlement architecture

## Lifecycle and effects

| Transition | Actor / authority | Current reads and writes | Replay / historical concern |
|---|---|---|---|
| Create open | Owner, Rules | New calendar slot, false flags, unbooked | No financial effect |
| Request | Nonowner on open slot | partner_id/status | No reservation or debit |
| Accept / progress | Owner/admin under Rules | Status | No callable-enforced lesson start |
| Reschedule | Owner/admin, active status | starts_at/ends_at | Flags remain; no epoch |
| Cancel | Owner/admin or named partner | Status | Race serializes slot but cannot reverse committed transfer |
| Confirm | Named participant | Slot/ledger; actor flag | Unversioned true accepted |
| Settle | Second participant confirmation | Slot/ledger/two profiles; all four updated atomically | deterministic calendar_<id>; one transfer under concurrent retry |
| Dispute / refund | Calendar contract incomplete; swap resolver separate | No calendar compensation API established | Approval required |

## Recommended design, inactive

Use server-controlled monotonic integer booking revision, agreed roles and normalized start/end instants. Accept confirmation with expected revision; persist actor UID, server timestamp and revision. Read slot, deterministic ledger and profiles before writing. Require current approved status/time/dispute contract. Reject mismatched or ambiguous evidence without mutating history. Settle only matching current-revision attestations; assert valid amounts, matching roles and exact debit/credit conservation. Repeated requests return consistent result from validated ledger.

Integer revision defeats schedule A→B→A replay, unlike schedule fingerprint alone. Fingerprint captures roles, cost and schedule but cannot prove ordering. A server revision timestamp requires server-only writes and careful precision. Immutable events improve provenance at higher storage/migration cost. None is added to the active schema here. Current client Rules permit schedule changes, so version deployment requires coordinated server lifecycle and Rules changes.

Retain existing collection/key identity. Existing valid ledger suppresses repeat transfer. Contradictory ledger, completed without ledger, bare flags and missing provenance require separately approved offline review. Never charge historical completion retroactively or derive settlement authority from presence/media. Missing booking version cannot silently mean current revision. Proposed new-record path must be gated and compatibility reviewed before activation.

Minimal patch proposal after approval: confirmed/in_progress plus agreed server-time boundary, server-owned revision, actor/revision attestations, version-checked lifecycle, ledger consistency and exact numeric-domain validation. Product must choose end-time policy, expiry, disabled-user behavior, moderator exceptions and reversal contract.
