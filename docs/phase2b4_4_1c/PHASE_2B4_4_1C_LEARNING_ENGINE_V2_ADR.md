# Learning Engine V2 architecture

V2 adds a local release and evidence model alongside the signed V1 service. New V2 issuance requires the exact Learning emulator project, database, loopback bindings and server flag. Every operation revalidates pilot claims and the active profile. The release control must match the checked-in immutable digest and published status. A withdrawn or mismatched pin stops new commands and reads.

| Owner or scope | Data |
| --- | --- |
| Release control | `learning_v2_releases/{release}` contains the schema, compiled digest and local status. The client carries a generated public manifest. Functions owns the versioned answer rubric. |
| Enrollment | `profiles/{uid}/learning_v2_enrollments/{release}` holds generation, digest and a bounded lesson map. It accumulates the strongest accepted criterion verdict per activity. |
| Attempt outcomes | `profiles/{uid}/learning_v2_attempts/{receipt}` stores a keyed answer fingerprint, safe acknowledgement and expiry or a cancellation marker. Submitted text is absent. |
| Throttling | `profiles/{uid}/learning_v2_limits/{issue|submit}` stores rotating time-window counters with epoch and generation. |
| Account and reward fences | Existing lifecycle record controls account erasure. A distinct reward epoch controls activation and rejects stale signed attempts independently of erasure. |

The private callable owns state; owner-scoped summaries do not allow direct client reads or writes to V2 documents. The control plane supplies keys through the existing demo's temporary signing environment. V2 uses separate HMAC domains for ticket and answer fingerprints. The signature covers owner, enrollment, generation, reward epoch, immutable release, activity revision, lesson revision, competency, purpose, evidence family, verifier, nonce and expiry. Clients supply only a token and the registered response shape at submission.

A typical read transaction checks profile, lifecycle, release, enrollment, reward epoch, lifetime and current-week projections. Issue adds the rate counter and scans at most ten expired receipts before writing the new rate count and first-attempt state. Submit adds the receipt and submit counter. Only a passing new independent or transfer result reads and writes the XP award documents. The transaction includes the narrowed criterion verdict, progress and receipt, so a late competing response cannot add a second reward. A retry after an uncertain network response returns the durable acknowledgement while its replay window remains valid. Receipt expiry also limits attempt metadata retention, with bounded cleanup on subsequent issue. A cancelled request receives a durable marker, so a late submit cannot create mastery.

The single-document projection is bounded by the compiled two-lesson pilot. Before broader rollout, independently size-test manifests and projections. Partition by competency or module if contention or the Firestore document bound becomes material. Keep per-release pinning and receipt integrity in any later partition. Existing V1 progress and ordinary route access do not need a data migration. [Mastery rules](PHASE_2B4_4_1C_MASTERY_ENGINE_REPORT.md)
