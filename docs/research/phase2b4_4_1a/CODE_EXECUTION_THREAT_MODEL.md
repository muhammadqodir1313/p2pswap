# Defensive threat model for a future execution service

Assets include source, assessment rubrics, credentials, owner-specific results, queue capacity, XP integrity and data deletion guarantees. Trust boundaries exist between browser, assessment control plane, job queue, runner host and short-lived workload. Treat compiler input, stderr, stdout and result envelopes as untrusted.

| Threat | Prevention and acceptance evidence |
|---|---|
| Host exposure through submitted code, compiler input or faulty images | Fresh restricted environment per job. Pin images and packages, remove ambient capabilities and host mounts, require patched isolation and explicit software inventory. Acceptance uses standard benign resource probes and independent defensive review. |
| Filesystem or network access | Ephemeral job storage, immutable root/toolchain, default-deny network including metadata and IPv6. Runner contains only job-scoped data. Check documented isolation and egress telemetry with synthetic destinations before approving. |
| CPU, memory, process and output abuse | Bound source size, compile and run CPU/memory, process count, wall clock and output separately. Cap storage. Cancel early and destroy resources on every terminal path. |
| Queue flooding and exhaustion | Authenticate before enqueue, one pending verified job per enrollment as a pilot starting point, per-user and global budgets, fair scheduling, bounded queue and retry backoff. Roll back admission if deadlines or cost alarms trigger. |
| Cross-tenant read or stale result | Owner check on every request and result fetch, opaque identities, least-privilege service accounts, separate workdirs and private job channels. Erasure fence invalidates jobs and source access. |
| Forged results, replay, inconsistent score or XP farming | Validate authenticated job result and pinned contract. Commit verdict and reward only at the assessment boundary, with a deterministic evidence identity and atomic receipt. A public run cannot carry verification authority. |
| Hidden fixture extraction or log poisoning | Private oracle, bounded stdout/stderr, diagnostic allowlists, HTML escaping, redacted metadata and short TTL. Review repeated submissions by coarse criterion categories. |
| Isolation failure and outage | Disable admission, retire affected runners, invalidate job credentials, quarantine results, retain minimal audit metadata and restore bounded queues under incident review. Grade-infrastructure failures preserve the learner's retry entitlement. |

Subsequent approval must define acceptable retention, provider audit access, incident owner, budget and job-size/latency SLOs. Current Windows and Functions environments are used for existing controlled application paths only.
