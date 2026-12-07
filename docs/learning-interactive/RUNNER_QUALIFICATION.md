# Execution qualification gates

| Gate | Status | Evidence needed to advance |
| --- | --- | --- |
| A · Research | PARTIAL | Public [candidate](RUNNER_RESEARCH.md) and [cost](RUNNER_COST_MODEL.md) comparisons. Confirm exact runtime releases, security review, data handling and provider terms. |
| B · Browser formative runtime | PARTIAL | Review and approve a pinned Pyodide artifact set and isolated runtime origin. Demonstrate bounded runs and cancellation, fail-closed browser networking and storage, sane output and mobile stability. 4 December 2026: a pinned Pyodide 314.0.8 set (hashes listed), an opaque-origin runtime, bounded runs, cancellation, fail-closed networking and storage, and output caps are demonstrated on desktop Chrome behind `VITE_LEARNING_RUNNER` ([learning-code-runners](../learning-code-runners/FINAL_REPORT.md)). Founder approval of the artifact set and mobile stability remain open. |
| C · Trusted provider | BLOCKED | Approve a sandbox account with a spend cap, data terms and isolated synthetic project. Demonstrate authenticated broker, quotas, isolation, cancellation, result integrity and cleanup. |
| D · Mastery and XP | BLOCKED | Complete C and prove verified release binding, receipt idempotency, consent and erasure fencing, replay rejection and Policy 2 regressions. |
