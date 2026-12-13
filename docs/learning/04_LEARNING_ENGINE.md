# 04 · Lesson and assessment engine

## Flow and renderer

Catalog → course → lesson → activity → feedback and optional hint → acknowledged save → first unfinished required activity. Static content browsing takes place before assessments ship. The renderer dispatches to a block registry. Its components handle focus and display, while assessment behavior belongs to an adapter selected by activity kind and assessment mode. Non-programming lessons use the same framework with form or rubric renderers.

| Activity | Answer contract | Evaluation and feedback |
| --- | --- | --- |
| Single choice | One allowlisted option ID | Exact equality and authored explanation |
| Multiple select | Bounded set of allowlisted option IDs, unique, order-independent | Exact set match for the first release. Partial credit requires its own rubric/version. |
| Code-output prediction | Choice ID or bounded expected-format text, according to the activity | Compare to a trusted expected result where verified. No compiler invocation. |
| Short structured answer | Explicit integer, enum or narrowly documented string form | Whitelist normalization only. Reject unsupported formats and avoid locale-dependent numeric ambiguity. |
| Practical assignment / reflection | Bounded text or private reference, plus rubric | Authored feedback or voluntary self-report first. Peer assessment requires a separately authorized review flow. |
| Real coding | Bounded source and selected challenge version | Only a trusted Submit result can verify. See [compiler contract](07_COMPILER_ARCHITECTURE.md). |

## States and semantics

Use separate fields for transport state, evaluation mode and confirmed result. Unanswered, submitting, failed-to-save and saved are transport/UI states. Correct/incorrect apply to a deterministic assessment. Practice-only output, self-reported completion, awaiting review and peer-reviewed outcomes are explicit distinct values. An infrastructure error never becomes an incorrect answer.

The manifest specifies a satisfying outcome for each required activity. A verified assessment requires a trusted pass. A self-report may satisfy a declared self-report requirement and remains labeled as such. Pending review never satisfies a reviewed requirement. Practice-only and optional activities do not increase a verified score. A course without any required activities has no numeric assessed percentage. Lessons containing only informational blocks remain readable and present a clear next action.

## Hints and retries

Author ordered hint copy and explain what to try next. Read-only hints are safe to include in a public DTO if they do not expose protected answers. A solution reveal for a graded activity is a separate authenticated operation, with explicit assisted status and defined eligibility. The immutable grading payload and hidden cases stay private. A deliberately revealed worked example is published only as separate learning material. Solution reveal alone does not complete anything.

Treat valid retry attempts independently from network retries. Use the same operation ID for retrying a request with identical input, and a new one after an edited answer. Render the server's acknowledged state as saved. Retain an unsent answer only in scoped local state during interruption. Clear it on account switch.

## Completion and concurrency

- A course release defines its required activity order, denominator and completion policies. Resume scans for the first unsatisfied requirement, even when the learner viewed a later lesson. Cache only a cursor that is reproducible from results.
- In one transaction, check receipt and quota, verify eligibility and release version, record the valid attempt, and advance the result once. Pure grading may occur before the transaction using the pinned definition, with the actual authorization, quota and version state checked at commit. Vendor calls never run inside a Firestore transaction.
- An identical retry returns the existing receipt. A different answer with the same operation ID is rejected. Concurrent passes cannot increment completion twice. Repeating an already completed optional or required activity cannot lower prior completion.
- Release changes leave older enrollments readable. New enrollments use the latest eligible release. Explicit opt-in can start a newer release and only an approved equivalence mapping can transfer existing results.
- Optional XP, streaks, projects and achievements may derive later from confirmed events and versions. Keep these records and incentives isolated from PeerPoints and settlement.
