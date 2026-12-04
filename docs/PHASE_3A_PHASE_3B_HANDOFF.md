# Phase 3A → Phase 3B handoff

Phase 3A ends at persisted, acknowledged text and bounded reads. Phase 3B requires separate approval.

## Reading and retrying

Use the typed send wrapper. Generate a caller-owned action ID before the first attempt. If the client times out or transaction contention exhausts Firestore retries, keep the same ID and normalized text for the next attempt. Show sent only after a valid server acknowledgment. A block or disabled profile can prevent later acknowledgment. Keep block details private. Quota exhaustion is a typed `resource-exhausted` error. Never fall back to a direct write or a legacy session channel.

Use `fetchPrivateMessagePage(db, conversationId, beforeSequence?, pageSize=50)` with the configured Firestore handle. This is a one-shot server read scoped to the parent, ordered by sequence descending. The next older page starts strictly after the previous page's smallest sequence. A page shorter than the requested size ends that traversal; an exactly full final page can be followed by an empty page. Concurrent appends go above the captured head. Fetch the newest page separately to see them; if more than one page has arrived, page back to a known sequence and deduplicate by immutable message ID. The existing automatic single-field sequence index suffices. Render plain text via text nodes only.

## Introduction and future ordinals

The existing `intro_{originRequestId}` is sequence 1, with original sender, submission timestamp and provenance. The first ordinary send is sequence 2. A user can already have many ordinary messages when 3B begins. Derive each recipient's incoming order from immutable sequence and the other participant's sender ID, including the introduction once for its recipient. Never duplicate the intro, renumber messages, count a sender's own messages as unread or infer a read from a fetch. Design a versioned, idempotent initialization checkpoint coordinated with new sends before enabling any cursor, ordinal or unread projections. Large histories need bounded batches and safe resumption. No initializer or migration ran in 3A.

## Remaining dependencies

The local contract is available for Phase 3B development. Production is gated. Resolve legacy session/Supabase consent and block bypasses, review receipt retention, contention/cost controls and monitoring, and validate named-database deployment and the approved historical calendar/hosting release gates. This phase changes no economic or session records. No public chat activation or rollout is authorized.
