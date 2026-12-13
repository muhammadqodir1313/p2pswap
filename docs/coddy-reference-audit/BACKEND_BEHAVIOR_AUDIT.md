# Backend behavior audit

This report enumerates user-visible states. Coddy internals are outside the evidence boundary.

| Mechanism | Classification and evidence | Original PeerSwap interpretation |
| --- | --- | --- |
| Enrollment and course choice | OBSERVED at R1/R2. An existing Journey destination and the browsed course can differ. New enrollment, validation and persistent default-course change NOT VERIFIED | Existing local course choice and explicit navigation. For signed releases use the current owner-scoped enrollment |
| Progression | OBSERVED at R1/R2. Done, active and locked assets coexist and section progress gates a disabled certificate action | Derive map state from actual curriculum and owner-scoped data. Keep practiced and mastered distinct |
| Prerequisites and jumps | OBSERVED labels/lock art at R1, INFERRED prerequisite use. Preconditions and whether jumps grant eligibility NOT VERIFIED | Use existing correctness checks where authoritative and give learners scoped reasons |
| Resume | OBSERVED active context and Continue at R1/R2. Server selection, persistence across sessions and exactly-once behavior NOT VERIFIED | Choose the next actionable lesson from known state. Persist server state only through existing signed paths |
| Study/assessment lifecycle | OBSERVED public challenge and separate quiz at R3, distinctions in syllabus at R4. Start, attempt signing, retry and completion rules NOT VERIFIED | Keep Learn and Try formative. Use existing signed begin, submit, cancel and receipts for supported verified activities |
| Execution/output/test cases | OBSERVED Run control at R3. Runtime, test selection, output, errors and isolation NOT VERIFIED | Preserve disabled Run. New engine requires separate qualification |
| Hints and review | OBSERVED advertised help at R4 and a separate History link at R1/R2. Actual reveal order and learner persistence NOT VERIFIED | Reuse curated hints and retakeable zero-XP review. Retain private answers on trusted side |
| Feedback/retry | UNAVAILABLE in this read-only tour. A real attempt or already-open result would be needed | Publish useful formative feedback and explicit retry. Do not simulate an execution result |
| Projects | OBSERVED separately tagged syllabus blocks at R4 and project icon at R1. Unlocked project paths and achievement rules NOT VERIFIED | Keep original book-loan project with criterion checklist. Model B rewards still depend on trusted evidence |
| Rewards | OBSERVED certificate progress and separate goals in map shell. Exact counting and settlement NOT VERIFIED | Preserve XP Policy 2. Commercial rewards, leagues and certifications do not enter this slice |

**INFERRED model for planning.** Course, chapter, lesson, activity, practice mark and verified result are useful PeerSwap concepts grounded in visible UI and current source. They say nothing about Coddy’s schema or executor. New progress storage is unnecessary for visual improvements in the current Python formative scope. 
