# Current assessment engine

The authoring data distinguishes formative activities with public matching rules from a required versioned check with a server-private rubric. Each of the 105 expanded revisions produces one required three-option single selection. The immutable pilot registry additionally demonstrates multiple selection, required and optional activities, and exact-output comparison. An authored output answer exercises reasoning about execution. The backend does not compile the learner’s program.

| Step | Existing owner and behavior | V2 design consequence |
|---|---|---|
| Authoring and enrollment | Checked publication digests and exact lesson/release IDs. Archived enrollments can retain earlier work. | Validate prerequisite and competency graphs before enabling a release. Keep old IDs resolvable. |
| Start | Eligible authenticated pilot obtains a signed ticket after exact binding and lifecycle checks. Token lifetime 15 minutes, maximum 12 issues per minute. | Bind each variant to trusted difficulty, rubric revision and competency identity. |
| Submit | Server verifies ticket and validates the answer against its private evaluator. Up to five graded attempts per activity, 20 per day. A receipt lives 24 hours with cleanup grace. | Introduce fresh diagnosis and transfer variants. A help request or local experiment need not consume a verified attempt. |
| Persist | Receipt, result, enrollment transition and any new XP share the transaction. Duplicate receipts suppress repeated awards. | Verified progress, practice history, review due dates and peer feedback need separate state. |
| Learner feedback | Existing local feedback, sound preference, mistake review and public practice hints can guide retries. Each expanded graded item has one common correct explanation. | Distinguish parse, concept and boundary errors without revealing trusted answers. Allow revision and delayed retrieval. |
| Execution | Monaco supports editing. Isolated preview supports HTML/CSS. SQL runs in a restricted local worker. C++ and Python production execution is absent. | Keep preview output advisory. A server-trusted independent verdict is necessary for code-based mastery. |
| Privacy and lifecycle | Private owner data, direct client mutation denials, account erasure and gate-off behavior were exercised in the prior local XP suite. | Extend erasure and stale-response fencing to new submissions and artifacts. Send only consented learner-selected context to a peer. |

Inspection here was static. Prior local tests are traceable in the [XP security report](../../PHASE_2B4_4_XP_SECURITY_REGRESSION_REPORT.md). The [service](../../../functions/src/learning/service.ts), [publication limits](../../../functions/src/learning/publication.ts), [lesson inventory](CURRENT_LESSON_INVENTORY.csv) and [client verified panel](../../../src/features/learning/persistence/ProgressPanels.tsx) own the observed contracts.
