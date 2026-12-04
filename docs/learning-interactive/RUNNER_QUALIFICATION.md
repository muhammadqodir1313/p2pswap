# Execution qualification gates

| Gate | Status | Evidence needed to advance |
| --- | --- | --- |
| A · Research | PARTIAL | Public [candidate](RUNNER_RESEARCH.md) and [cost](RUNNER_COST_MODEL.md) comparisons. Confirm exact runtime releases, security review, data handling and provider terms. |
| B · Browser formative runtime | BLOCKED | Review and approve a pinned Pyodide artifact set and isolated runtime origin. Demonstrate bounded runs and cancellation, fail-closed browser networking and storage, sane output and mobile stability. |
| C · Trusted provider | BLOCKED | Approve a sandbox account with a spend cap, data terms and isolated synthetic project. Demonstrate authenticated broker, quotas, isolation, cancellation, result integrity and cleanup. |
| D · Mastery and XP | BLOCKED | Complete C and prove verified release binding, receipt idempotency, consent and erasure fencing, replay rejection and Policy 2 regressions. |
