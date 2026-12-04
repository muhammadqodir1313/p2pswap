# Policy 1 educational economy

[Policy 1](../../../functions/src/learning/xp-policy.ts) awards 10 for a first verified assessment pass, 5 additional for a legitimate first graded attempt, 20 for completing the required checks of a lesson, 0/10/20 extra for reviewed beginner/intermediate/advanced course metadata, 50 per eligible module and 100 per course. All six expanded courses use beginner metadata. A mistaken first answer earns zero. A later pass can still complete the lesson for 30. A standalone perfect assessment component is 15. Because all primary lessons have one check, the first eligible success ordinarily awards **35**. At the end of a module that award becomes 85. At the end of a course the same response can display 185.

| Scope | Maximum, all checks perfect | Every success follows a miss |
|---|---:|---:|
| One ordinary beginner lesson |35|30|
| One four-lesson module, excluding course bonus |190|170|
| One three-lesson module, excluding course bonus |155|140|
| C++, Python or HTML/CSS, 20 lessons and five modules |1,050|950|
| Design, SQL or marketing, 15 lessons and five modules |875|800|
| All six expanded courses |5,775|5,250|

The six-track maximum comprises 1,050 assessment, 525 perfect, 2,100 lesson, 1,500 module and 600 course XP. It assumes an empty ledger, distinct eligible identities, active server gate and 105 verified successes. At the declared 1,145 minutes this is about **303 XP per authored hour**. Actual independent work is optional, so the denominator can shrink substantially for recognition-only play. The flaw is the available proof, not the fact that 35 is a particular number. A uniform tenfold reduction would preserve the incentive to guess and hurry.

An optional pilot activity can earn assessment credit even when it does not advance required progress. The six-track total excludes both extra pilot releases. On a fresh learner completing only the two published expense-calculator pilot courses, the C++ course has three first-passed assessments including its optional check, one lesson, no reward module and one course, giving 165. The design pilot has one assessment, one lesson, one module and one course, giving 185. Together these add 350 to a full expanded-six maximum for the eight currently published course releases. Archived paired work must be deduplicated against equivalents before adding any historical total.

The signed grading transaction deduplicates SHA-256 tuple identities within each owner. Two simultaneous submissions for the same outcome produce one reward set. Stored receipts can replay an acknowledgement. Refreshing, reattempting or reloading yields zero additional XP. Historical assessments with trusted evidence can add assessment XP, and verified enrollment can establish milestones. Missing chronology can suppress a perfect bonus. For example, a qualifying historical first-pass beginner lesson can add 35 lifetime XP and zero weekly XP. Consecutive live Monday-UTC weeks use separate buckets. A completed course's historical and live events still converge on the same lifetime identities.

Students cannot submit XP amounts. The opt-in server checks the precise local Firebase project, database, region, endpoints, pilot identity and trusted activation time. The UI also gates XP on development and preview settings. Learning erasure fences the generation and purges XP collections. No financial or PeerPoints records participate. See [ledger](../../../functions/src/learning/xp-ledger.ts), [eligibility](../../../functions/src/learning/xp-curriculum.ts), [issuance and repair](../../../functions/src/learning/xp-learning.ts), and [migration risks](XP_MIGRATION_AND_COMPATIBILITY_ADR.md).
