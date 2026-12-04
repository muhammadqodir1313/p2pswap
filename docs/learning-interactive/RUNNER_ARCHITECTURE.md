# Proposed separation of execution paths

**Formative path.** The authenticated UI passes bounded source and public examples to an isolated browser runtime boundary with no application credentials, shared storage, or external network. A disposable worker returns bounded plain-text output and a run identifier. Stop and route/account transitions invalidate the job and its results. A missing runtime or failed containment check leaves Run disabled.

**Trusted path.** An authenticated broker checks pilot eligibility and enrollment, derives owner and scope from the session, binds the immutable lesson and grader revisions, applies quotas and gives an ephemeral executor only the job data it needs. Server-controlled grading and privacy-safe results feed an audited receipt service. The browser receives progress and feedback through an owner-scoped interface. See [broker](EXECUTION_BROKER.md) and [test cases](TEST_CASE_ARCHITECTURE.md).
