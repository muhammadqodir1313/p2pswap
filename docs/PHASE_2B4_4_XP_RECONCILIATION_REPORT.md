# Historical Learning XP reconciliation

An authenticated, eligible owner chooses **Add previous learning XP** from Learning. One request scans one enrollment with a look-ahead row and at most 64 result documents per reviewed release. A paired release can contribute up to 64 additional proofs. The checkpoint and any missing events are committed in the same transaction. The owner can resume with no client-supplied cursor, history, target UID or XP values. The active generation is checked in the transaction. Calls are rate-limited to one batch per 750 ms.

A version-matched successful result can earn assessment XP. Ordered enrollment evidence determines lesson, module and course completion. Historical first-attempt credit requires trusted first-attempt correctness evidence. Competing release evidence with insufficient chronology suppresses the perfect bonus. Missing trusted timestamps remain null. Rows with inconsistent provenance or unavailable published release control are counted as skipped. Previously verified work adds lifetime XP only. It produces no week increment or celebration.

Concurrent submissions and reconciliation share the deterministic event identity and generation fence. A bounded owner-only summary repair rebuilds lifetime from up to 300 existing ledger records and has a one-minute rate limit. The repair takes no caller-supplied amounts. Weekly totals are atomically written with their events. The existing Learning erasure protocol removes all XP collections before releasing its generation fence.

## Local emulator results

- A multi-release historical fixture converged to 345 lifetime XP after resumable batches and retries. The history created zero weekly documents. Source proof survived reconciliation, and equivalent release evidence could not pay twice.
- With a controlled server clock and real Firestore transactions, a live submission raced a reconciliation batch across Monday UTC. The expected lifetime total was 335 XP. Week `2026-W01` contained 15 XP and week `2026-W02` contained 135 XP. The remaining 185 XP came from four historical events.
- A summary repair recovered the ledger-backed value, and erasure raced grading without leaving stale-generation XP. Disabling issuance against the existing database preserved the ledger and verified progress.

## Migration prerequisites

Production would require separate authorization, finalized lineage and reward governance, an approved and stable activation identity, a privacy-reviewed operational migration with an audit and retry plan, and independent rollback testing. If a future authorized rollout resumes after a disabled interval, re-run the existing bounded reconciliation under a new checkpoint version or an approved per-owner reset of the reconciliation cursor. Leave ledger identities in place and credit missed verified work to lifetime. No production backfill ran for this phase.
