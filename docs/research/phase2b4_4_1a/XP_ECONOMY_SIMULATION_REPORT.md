# XP sensitivity study

Run `node docs/research/phase2b4_4_1a/simulate-xp.mjs`. It deterministically recreates the [272-row CSV](XP_SIMULATION_RESULTS.csv) for 17 profiles, four policies and four checkpoints. Embedded assertions verify totals, bounded splitting and weekly exclusion. No simulator inputs or outputs interact with the app.

## Method

Track order follows the six current expanded courses, with module boundaries after four or three lessons. The modeled learner studies every day starting Monday, carries unfinished minutes forward, and completes at most the available 105 units. Default duration is 30 minutes per new competency, including its assessment. At 12/30/60/150 minutes a day the learner is casual/regular/dedicated/intensive. A beginner needing three attempts spends 45 minutes and misses the first attempt. An experienced learner spends 18 minutes. The model requires the attempt budget to fit the per-day 20-submission limit. It uses no more than five attempts per individual check. The 90-minute independent project consumes additional study time. Normal learners are assumed to demonstrate independent practical and transfer criteria. The recognition-only profile produces neither.

P1 is an arithmetic comparator: it pays for recognized questions and completion under the current contract. For the same effort traces, proposed V2 policies pay for evidence the future engine would collect. Only the single-question beginner P1 formula directly describes the expanded releases today. Extra questions or higher difficulty explicitly model a hypothetical reviewed release. A learner who only reviews, replays receipts or participates in unverified practice cannot earn fresh XP. The history case assumes one fully evidenced P1 20-lesson course with an empty prior ledger. Its 1,050 XP are carried as P1 lifetime-only under every comparison. No activity splitting, retake, or change of policy generates historical duplicate rewards.

| Scenario | P1 | A | B | C |
|---|---:|---:|---:|---:|
| Regular learner, day 1 |35|4|5|6|
| Regular, first 7 days |295|31|40|46|
| Regular, first 30 days |1,500|147|195|216|
| Regular, first 90 days |4,900|465|625|680|
| Casual, first 30 days |570|57|75|84|
| Dedicated, first 30 days |3,150|303|405|444|
| Intensive, entire modeled syllabus by day 30 |5,775|546|735|798|
| Three attempts, first 30 days |950|101|135|128|
| Experienced, first 30 days |5,400|514|690|752|
| Project maker, 90 days including six accepted projects |5,775|582|795|846|
| Five published checks per competency, regular, day 30 |3,300|177|195|216|
| Recognition-only, day 90 |5,775|105|0|210|

A four-lesson module under the default single-check scenario yields 190/19/25/28 for P1/A/B/C. A 20-lesson course with five modules and no separate project yields 1,050/101/135/148. A three-lesson module yields 155/15/20/22. A 15-lesson course yields 875/81/110/118. At day 30 the regular B learner earns 195/30 = 6.5 XP per unique unit including milestones and 13 XP per meaningful study hour. The regular P1 comparator earns 100 per modeled hour. Normal B awards allocate 315 XP to independent practical success, 210 to transfer mastery, 150 to modules and 60 to courses over the full syllabus.

**Sensitivity.** Halving unit duration from 30 to 15 minutes raises B day-30 XP from 195 to 405. Doubling it to 60 yields 90. Raising the difficulty tag from beginner to advanced leaves B at 195 while C rises from 216 to 276. Recognition-only learning yields zero B XP. Five questions in the same competency do not increase B, while splitting into five newly approved P1 grading identities increases P1 by 1,800 at day 30. These are authoring-governance risks, not a client exploit. A user re-submitting the same valid identity cannot obtain the split rewards.

The CSV records daily increments at the requested checkpoints, week-to-date increments aligned to Monday, cumulative 30/90-day results, credited quantities, effective XP/hour and distribution by reward type. Simulations describe incentives under assumptions. They do not establish perceived fairness, behavioral retention or mastery rates. Neither real student behavior nor production cohort sizes were used.

## Planning check against the proposed curriculum

The V2 map separately proposes 155 lessons, 42 modules, 12 courses and 12 evaluated project artifacts. If each lesson maps to exactly one newly eligible competency, an account starting fresh would earn at most 775 lesson-level XP, 210 for modules and 120 for courses. That is 1,105 XP before any project awards. Twelve project awards would raise this to 1,225 only if each contributes distinct approved evidence and satisfies the project cap. At roughly 128.7 authored hours including projects, these totals are about 8.6 and 9.5 XP per hour. This calculation is a conditional second scenario. The generated CSV holds the current 105-unit comparison constant across policies, and actual V2 eligibility depends on the approved competency crosswalk. [Proposed curriculum](CURRICULUM_MASTER_MAP.md) · [Policy definitions](XP_POLICY_2_ALTERNATIVES.md)
