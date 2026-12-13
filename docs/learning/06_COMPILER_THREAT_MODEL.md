# 06 · Compiler threat model

## Trust boundaries

Learner source, stdin, produced files and process output are untrusted. Treat even source that fails to compile as untrusted input to a complex tool. The Firebase callable broker owns authentication, quotas and execution job states. A dedicated control plane owns the runner template, trusted evaluation and result publication. Compile and execution occur inside short-lived sandboxes. The browser displays a sanitized result and has no sandbox token or endpoint credentials.

Protected assets include cloud and Firebase credentials, product availability, queue budget, other learners' data, source and diagnostics, hidden tests, and verified progress. Author-provided cases are private, including when sent to the controller. For each hidden case feed only necessary stdin to the sandbox, compare output in the trusted controller and never deliver hidden inputs, expected values or raw hidden-case output to learners.

| Risk | Required design and evidence |
| --- | --- |
| Sandbox boundary failure | Verified runtime boundary for both compile and run. Isolate host/project from app and data planes. No host mounts, devices, ambient secrets or direct Firebase identity. Patch runtime, OS, kernel and base images under named ownership. Evidence includes configuration and independent isolation review. |
| Unexpected network access | Deny inbound public exposure and all egress from jobs, including internal and metadata services. Controller uses narrow authenticated connections outside guest. Validate with dedicated synthetic endpoints and inspect policies. |
| Excessive compute, storage, process or output use | Enforce independent CPU, memory, wall time, process, disk, stream and queue limits. Dispose of the entire job on limit or timeout. Check cost ceilings and graceful failure under bounded representative load. |
| Cross-user or cross-test exposure | Fresh workspace per job, isolated per-case run environments for hidden assessments, read-only compiler image, no shared writable volumes or reuse of learner state. Validate cleanup and unrelated job isolation with synthetic sentinels. |
| Forged or replayed results | Authenticate broker-to-control-plane and results transport. Bind results to immutable job ID, owner, challenge/runtime version, purpose and attempt generation. Allow only legal state transitions. Discard stale results and make finalization idempotent. |
| Hidden assessment disclosure | Private expected outputs and case identifiers. Collapse hidden results to bounded verdicts and vetted feedback. Review repeated-use inference, failure granularity and attempt budgets. |
| UI injection via diagnostics | Treat output as text, strip or encode unsafe controls, cap bytes and avoid untrusted links or HTML rendering. Never feed diagnostic streams into privileged commands. |
| Excessive logging or retention | Minimize source, stdin and outputs. Limit raw payload to bounded encrypted ephemeral job storage. Redact logs and errors. Use synthetic data in staging and document provider retention. |
| Queue and provider outage | Bound admission and enqueue retries. Reconcile expired jobs, keep app functions responsive, make execution availability independent from study and chat. Fail closed when policy or runtime identity fails. |
| Abuse and account churn | Per-UID and global budgets, bounded in-flight work, server-side request validation and kill switch. On termination of an account revoke access and prevent late result writes. |

Residual risks include dependence on the runtime and provider, newly disclosed flaws, hidden-test inference, maintenance and shared infrastructure cost. Approval requires documented controls, named operations and incident ownership, a patch schedule, successful staged verification, and an approved budget. Public execution remains gated while any critical control lacks evidence.

Use ordinary deterministic programs, bounded resource fixtures and synthetic isolation canaries to verify the security controls on authorized disposable infrastructure. This document specifies release assertions and boundaries.
