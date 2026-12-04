# Phase 3G security audit

HEAD f3c49b20f7f16ddbf924b56d64287141f7b6ce7e. Working-tree snapshot saved before edits in the local ps3g-status.txt temporary file. Existing modifications preserved. Reviewed AGENTS, Phase 1B economy/learning/target architecture, Phase 3F reports and earlier Phase 2–3E calendar/settlement evidence. Current code corroborates the Phase 3F findings. No new approval appears in those reports.

## Calendar trust boundary

src/routes/calendar.tsx edits schedule through the shared adapter. firestore.rules calendar_slots allows open creation, outsider request, owner acceptance/progression, owner/admin time edits, participant cancellation, and selected open/cancelled deletion. Direct attendance and balance changes are excluded. Owner time edits preserve existing attendance flags. No server revision or immutable reschedule event is enforced.

functions/src/index.ts confirmCalendarSessionAttendance forwards authenticated identity to calendar.ts. That handler derives owner/partner roles from the slot inside a transaction. It checks deterministic point_transactions/calendar_<id>, permitted status, distinct participants, teach/learn kind and cost exactly one. First confirmation writes only the actor flag. Second confirmation reads profiles and transfers learner -1, teacher +1, marks completion and creates ledger atomically.

## Confirmed findings

P0 release gate: requested and future bookings can settle. There is no start/end validation, timestamp parse, duration or expiry check. Synthetic emulator characterization confirms future requested booking plus bare owner_done transfers one point on partner confirmation.

P0 release gate: owner_done/partner_done have no actor/time/revision provenance. Rules allow schedule changes without invalidating them. A materially changed booking can reuse a previous flag. Role changes by ordinary clients are restricted, but imported/admin state has no attestation binding.

P1 integrity: existing ledger content is never checked before returning settled. A contradictory synthetic ledger yields success with no additional transfer. This does not establish a new double debit.

P1 policy: activity flags are not checked. Missing profiles are checked only when the second confirmation reaches transfer. Finite balances permit fractional or negative teacher balances and numbers beyond safe integer precision. Exact numeric-domain policy requires approval; finite checks do not guarantee exact one-point arithmetic at all magnitudes.

Cancelled, disputed, no_show and unknown status reject absent ledger. Separate boolean dispute/no-show metadata is not inspected. Existing ledger bypasses current status checks. No automatic calendar refund handler was found. An action ID is ignored; booking ID defines replay identity.

## Separate financial paths

Legacy swap executeSessionSettlementTransaction validates accepted status and roles, requires ordinary dual attendance, updates both profiles and session and adds its ledger in one transaction. Already completed/is_settled sessions short-circuit. Admin resolution has separate exceptional dispute/review authority. Weekly counters/reset, request quotas and subscription operations are separate from the calendar transfer. Browser presence and WebRTC connection provide no independent completion evidence. The Phase 1B economy report identifies scalar balance/provenance limitations. No swap, admin, quota, refund or payment semantics were changed.

Existing stabilization tests explicitly permit requested settlement. Activating a new timing/status/version policy would contradict the request's approval requirement. All such patches remain proposed in the decision matrix.
