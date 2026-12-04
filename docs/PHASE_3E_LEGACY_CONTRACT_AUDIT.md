# Phase 3E legacy contract audit

| Parent state | History get/list | New text and logistics | Proposed signaling and media admission |
|---|---|---|---|
| Swap pending | Existing participants/moderator | Deny | Deny |
| Swap accepted | Same | Eligible pair only | Separate active room grant |
| Swap cancelled, disputed, completed or unknown | Same for a valid existing parent | Deny | Deny |
| Calendar open, requested | Existing owner/named partner/moderator | Deny | Deny |
| Calendar confirmed, in_progress | Same | Eligible pair only | Separate active room grant |
| Calendar cancelled, completed, unrecognized or missing status | Same for a valid existing parent | Deny | Deny |
| Missing parent or outsider | No participant access; pre-existing moderator history policy separate | Deny even for an admin outsider | Deny |
| Either direction blocked or explicitly disabled | Historical read policy retained | Deny | Deny |

Swap participant IDs are fixed for ordinary updates; pending partner accepts, either party may cancel under the existing rules. Calendar creation starts open with no partner. A different user requests, owner confirms or progresses, cancellation and rescheduling have separate guards. No automatic wall-clock transition in the message rules. Real expired-but-still-confirmed slots, legacy role reversals and the set of historic status spellings are UNKNOWN. A reschedule should invalidate room leases; calendar availability, billing and expiry policy must be approved.

The session grant is independent of DM consent. Legacy history includes the existing moderator exception; neither a moderator claim nor an accepted DM authorizes a new room. Legacy text allows extant profiles missing is_active (compatibility assumption). New signaling can require explicitly active identified profiles. The canonical pair key hashes a JSON-encoded sorted pair of restricted UIDs. Block/unblock updates the pair and acting owner's projection together; untouched owners need not have a projection. Requiring two projection documents for every historic session would lock out ordinary pairs. Prefer canonical check plus fail-closed malformed/positive projections. An entirely missing set of records is indistinguishable from a never-blocked pair without independent provenance.

Before release, inventory session IDs/prefixes, states, both roles, dates, profile IDs/activity flags, pair key/member agreement and block projection parity via a separately approved offline export. Preserve counts of unknown shapes; do not invent a conversion. Review trusted moderator history/deletion authority separately.

Calendar attendance callable accepts an authenticated named party's own confirmation including on requested slots, reads stored owner_done/partner_done, and settles once via deterministic ledger. Browser room presence and local markUserAttended do not call the ledger. Pre-existing flags have unknown provenance and the server does not prove physical attendance. This is a P0 evidence/policy gate. Audit offline flag origins and obtain policy approval before any separate settlement change.

## Final local rules and provenance

Firestore Rules now check both ordered SHA-256 candidates for the canonical restricted-ASCII UID pair. Existing pair documents must match the ordered members and have an empty block list. Both owner projections must individually permit contact. An orphan projection cannot grant access. A never-blocked session can legitimately have no pair and no projections. Evidence lost from every source still requires offline reconciliation. Histories and pre-existing admin moderation remain unchanged. needs_review, no recognized active state and closed sessions grant no new communication under the status checks. The pilot additionally rejects explicit no-show/review flags, missing eligible profiles and missing/out-of-window calendar dates. No time-based migration or invented state mapping is applied to historical Firestore chat.

Swap settlement validates accepted status, distinct valid roles and no-show/dispute restrictions. Calendar settlement uses authenticated role confirmations and an existing ledger, not possession of a room credential. Two authenticated attestations are evidence of confirmation, not independent proof a lesson took place. Historical flags and any legacy authorized writes to those flags still require provenance review.
