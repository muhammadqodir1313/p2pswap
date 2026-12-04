# Execution threat model

| Asset or risk | Required control before activation |
| --- | --- |
| Application tokens, browser storage and Firebase bindings | Separate runtime context with no app credentials or first-party storage, explicit message protocol and independently verified egress denial. |
| CPU, memory and UI availability | Bound source and output, deny uncontrolled package access, enforce quotas and timeout, destroy the worker or executor and ignore late responses. |
| Private grading assets and other accounts | Keep expected results outside learner-visible output. Use disposable jobs, least privilege, no shared learner volumes and owner-scoped status. |
| Progress, replay and erasure | Server-sourced identity, signed and revision-bound provenance, transactional receipt and epoch checks, idempotency on retry and stale completion rejection. |
| Provider and ops exposure | No learner identity or tokens in a job. Approve region, retention, subprocess restrictions, network controls, sandbox limits, auditing and disposal before sending data. |

The local Python editor constructs no execution worker and makes no Python run or grading call. The existing Chrome emulator guard is evidence about the demo, and a future learner runtime needs its own containment qualification.
