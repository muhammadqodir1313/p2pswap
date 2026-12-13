# Proposed decision · isolated execution broker

26 November 2026 · Research only · Approval pending

## Decision

Keep arbitrary C++ and Python execution outside PeerSwap’s UI host, ordinary Functions, and Windows demo. Evaluate a separate execution broker and isolated worker pool after explicit approval. The existing signed evaluator continues to own verified Learning progress. A runner response cannot directly write progress.

## Request lifecycle and trust boundaries

1. The app submits a bounded source payload to an authenticated broker. The broker derives the actor from verified Auth, checks eligibility and course or usage policy, accepts an allowlisted language profile, and applies per-user rate, concurrency and payload limits.
2. The broker records an opaque request ID with an owner, a bounded retention policy and a normalized state. It applies idempotency, queue depth, deadline and cancellation rules before admitting work.
3. A worker receives only the source, allowed configuration and approved input. It builds and runs in a fresh environment with an isolated work directory, no application credentials, and default-denied egress. Worker and toolchain identities are reviewed and pinned.
4. CPU, elapsed time, memory, process count, file size, descriptors, I/O, and output have hard limits. Compiler limits apply independently from execution. Wall deadlines and cancellation terminate the owned workload and close its environment.
5. The broker maps outputs to a bounded structured response. Use pass/fail/status and sanitized diagnostics with controlled truncation. Avoid raw environment details, hidden test contents or output-driven control actions. Only the owning session can retrieve or cancel a request.
6. Cleanup covers successful, failed, abandoned and cancelled work. Logs carry operational metrics and request IDs without unnecessary learner source. Retention, deletion, and alert thresholds require review before activation.

## Threat model

| Threat | Proposed control |
| --- | --- |
| Arbitrary or remote code execution and sandbox escape | Treat source, inputs and toolchain outputs as hostile. Isolate compilation and execution under a separately reviewed least-privilege service. Keep the application, Firebase credentials and worker administration outside the execution boundary. Patch worker dependencies and verify isolation independently. |
| Loops, CPU, memory, process and output exhaustion | Enforce per-stage CPU and wall limits, memory ceiling, process caps, bounded file and output limits, cancellation and an owned cleanup lifecycle. |
| Filesystem and credential access | Write work to isolated disposable storage. Evaluate read-only toolchain mounts and least-privilege process identities. Inject no production credentials or user secrets. |
| Network abuse and SSRF | Deny worker outbound connectivity, including routing to internal endpoints and metadata. Run HTTP-facing authentication and networking in the broker. Permit no user-selected worker URL or callback target. |
| Cross-user data exposure and hidden evaluator leakage | Use new work areas, owner-validated retrieval, bounded retention and redacted responses. Plan hidden tests as protected evaluator inputs. Keep receipts and published rubrics under the existing verifier. |
| Malicious compiler inputs and dependencies | Apply compilation-specific limits and file policy. Review pinned language profiles, runtime images and patch cadence. Use synthetic canaries and routine image validation. |
| Spam, denial of service and cost amplification | Admit requests under per-user and global quotas, bounded queues and concurrency. Observe rejections, timeouts and resource use. Enforce budget controls independent of UI. |

## Approval gates

Separate approval is required for provider choice, network topology and egress, worker isolation, infrastructure procurement, regional and retention terms, permitted languages, cost ceiling, synthetic test scope and any integration with trusted verification. Evaluate abuse and isolation with approved synthetic data before real learner code. Plan rollback by disabling the broker and retaining existing exercises and progress. [Execution alternatives](PHASE_2B_4_3_2_CODE_EXECUTION_RESEARCH.md)
