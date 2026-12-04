# Proposed broker and job lifecycle

The future broker accepts lesson and exercise references, a bounded source payload and idempotency key. It derives identity, pilot access, generation, enrollment and approved runner from server-side state. Bind the source digest, immutable release, exercise revision, grader version and reward epoch to the job. Never accept the learner's score, provider URL or expected verdict.

Issue an owner-bound job ID and expose queued, running, completed, failed, cancelled and expired states. A deadline bounds the job even if the owner disconnects. A trusted terminal event is accepted at most once for an active epoch and current job. Recheck eligibility at completion, suppress callback and output data after erasure, and retain only approved metadata. Redact private-case input, raw grader output, stack internals and credentials. No broker runs in this preview.
