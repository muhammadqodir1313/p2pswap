# Execution architecture decision for Phase 1B

**Proposed.** First ship deeper work with the existing bounded formative tools and structured verified responses. Qualify a managed ephemeral runner behind a dedicated assessment service before enabling verified C++ or Python. Pinned C++ and Python are the first two languages. Consider a dedicated gVisor or microVM worker pool if procurement cannot prove egress, storage and region controls. Execution remains a separate approval and budget.

```mermaid
flowchart LR
    Browser -->|signed attempt and source| Assessment
    Assessment -->|fenced job| Queue
    Queue -->|pinned toolchain and scoped inputs| Runner
    Runner -->|bounded raw results| Verifier
    Verifier -->|authenticated criterion verdict| Assessment
    Assessment -->|atomic receipt, progress and XP| PrivateStore[(Firestore)]
```

The assessment service owns quota, version, generation and idempotency. Use an authenticated worker channel with a one-job result capability, audience binding and expiry. Address a result by job ID, attempt nonce, source digest, verifier revision and run mode. Validate final outcomes, resource statuses and expected criterion bitset server-side. A learner-visible run uses public inputs. A verified job retrieves private fixture data via the controller. Keep the oracle and expected results outside the learner process. Route stdout only to bounded private comparison. Show hidden-test category and aggregate verdict, with fixed schemas and rate limits.

Differentiate queued, compiling, running, completed, failed, timed out and cancelled. Handle lease expiry, discarded stale verdicts, retry and cancellation through explicit transitions. Version compile and run policies. Store at most a reference and sanitized diagnostics in usual submission history. Short-lived source and output are owner-only and subject to erasure. Give accessible text feedback for syntax, toolchain failure, runtime error, timeout and incorrect output.

Pilot qualification requires region/data terms, resource-control evidence, redacted logs, no production credentials, verified no egress, containment across tenants, cancellation/erase fencing, accessibility, benchmark and spending ceiling. Disabling the execution gate leaves authoring, previous receipts and formative activities available. [Operating model](CODE_EXECUTION_COST_ANALYSIS.md)
