# PeerSwap Learning gamification strategy

25 November 2026 · Proposal for founder review

Use a metadata-generated journey to give the learner a visible next step. Keep review and curriculum access available. Add personal progress feedback first, then evaluate whether optional competition improves verified learning and returns. The PeerSwap loop connects a lesson to relevant peers using the learner’s own introduction and existing consent, then returns them to the pinned learning position.

Borrow short goals and a visible next step from Coddy and Duolingo, explanatory feedback from Brilliant and Khan Academy, and explicit mentoring from Exercism. The product observations establish mechanics. Their effect on PeerSwap remains a hypothesis. Reviews find generally positive but heterogeneous educational effects. These studies do not estimate PeerSwap retention. [Competitive findings](LEARNING_COMPETITIVE_ANALYSIS.md) · [Sailer and Homner meta-analysis](https://link.springer.com/article/10.1007/s10648-019-09498-w) · [Autonomy and competence meta-analysis](https://link.springer.com/article/10.1007/s11423-023-10337-7)

## XP candidates

Learning XP is personal, non-transferable and independent of PeerPoints, money, subscriptions, access, or professional mastery. Each number below is an illustrative policy pending approval.

| Model | Rules | Educational value, fairness and complexity | Decision |
| --- | --- | --- | --- |
| A. Completion | +10 first eligible server-verified lesson, +20 first completed module, +30 first completed path. 100 day total cap, including at most 50 bonus XP. The first five credited eligible lessons contribute up to 50 ranked XP per day. | Clear and auditable across disciplines. Faster learners can progress faster, but rank and cap do not affect access. Low–medium complexity. | **Recommended**. Start with private XP. |
| B. Mastery and engagement | A plus first due verified retrieval +5, second +3, further 0, and +10 for first verified weekly goal. Same daily ceiling and ranking basis. New lesson credit and milestones take priority. | Rewards knowledge retrieval and accommodates busy learners. Requires fresh verified questions, due-state rules, ordering and fairness QA. Medium–high. | Evaluate after validated retrieval banks and evidence. |
| C. Adaptive | B plus +2 for an editorially calibrated challenge-band lesson with a versioned rule and the same caps. Rankings use A. | Could recognize harder work. Early calibration can favor particular subjects and create unclear awards. High implementation and review cost. | Defer. Explainable recommendations can ship before adaptive XP. |

Verified assessment earns XP only when it transitions a lesson from incomplete to complete. Repeated attempts, extra checks after completion, foreground time, page visits, chat activity and payment earn zero. Formative practice is available for its instructional value. Make award IDs stable across approved curriculum equivalences and tied to the server-recorded day. Prior releases do not earn again where an approved equivalence exists. Activate prospectively. Do not reinterpret existing verified progress or surprise users with retroactive rewards. Reserve room for five ranked lesson awards through the 50 milestone sub-cap. Award overflow lapses with no carryover, and lessons remain open. A short “XP pending” state is appropriate for asynchronous reconciliation. [Architecture](LEARNING_GAMIFICATION_ARCHITECTURE.md)

| Learner, seven-day example | Inputs, with eligible awards and no delays | A lifetime / ranked | B lifetime / ranked | C lifetime / ranked |
| --- | --- | ---: | ---: | ---: |
| Casual | One new lesson on three days, two due reviews across those days, one C-calibrated lesson. | 30 / 30 | 40 / 30 | 42 / 30 |
| Regular | Three new lessons on four days, modules on days 2 and 4, one review each day, one weekly goal, six C-calibrated lessons. | 160 / 120 | 190 / 120 | 202 / 120 |
| Highly active | Nine lessons per day on five days, one module each day, a path on day 5, two reviews daily and one weekly goal, all C-calibrated. | 500 / 250 | 500 / 250 | 500 / 250 |
| Replayer | Repeats the same lesson or receipt 50 times, no eligible reviews or bonuses. | 10 / 10 once | 10 / 10 once | 10 / 10 once |

Seven day cap ceilings are 700 lifetime and 350 ranked XP. A multi-account farm remains a separate security threat. Example level thresholds are 0, 50, 150, 300 and 500, then increments of 250 subject to review. Keep actual verified lessons beside the personal level. Each progress indicator should explain what the learner did to earn it.

## Optional competition

| Model | Value and risk | Direction |
| --- | --- | --- |
| Single global board | Simple and dense, but easier to dominate and more sensitive to privacy. | Small opt-in experiment. Top 20 plus own rank, no direct profile links. |
| Cohort league | More attainable comparisons, with assignment, promotion, appeal and operating costs. | Defer until qualified density is stable. |
| Hybrid | Private progress for all, one community board first, cohorts only when justified. | Recommended evolution. |

- **Week.** Monday 00:00 to next Monday 00:00 in `Asia/Tashkent`, using server time and a half-open week. Show local equivalent end time. A separate week key starts fresh. Allow a 24-hour reconciliation period before final standings. Restrict season history to a proposed private eight weeks.
- **Privacy.** Default off and explicit opt-in. Require 20 eligible opted-in positive scorers this week before displaying shared ranks. If visibility removals lower the count, suppress the board. An established learner can join midweek and earns ranked points only after joining. A new or reset Learning generation starts privately and can first compete the following Monday, subject to founder approval. Opt-out hides immediately. Re-opt-in starts next week. Keep private Learning progress. Display server aliases, scores and rank alone to eligible opted-in viewers. Do not fabricate participants.
- **Rank and eligibility.** Weekly XP excludes milestones, repeats, payments and practice. Ties share competition rank (1, 2, 2, 4). A weekly opaque identifier gives deterministic display order without deciding outcomes. Use account eligibility, integrity review and opt-out rules. A week with no progress produces no rank or penalty.
- **Cohorts later.** Consider after four consecutive weeks with ≥200 eligible ranked learners plus acceptable retention, fairness and operational evidence. Candidate tiers Bronze through Diamond. Begin at Bronze. Groups 25–35, target 30, deterministic weekly balancing across intent/time windows only where cohorts stay dense. Keep an assigned cohort stable. Place newcomers after the first 48 hours in a private preview until next Monday. An undersized tier carries forward and falls back to private or global.
- **Promotion.** Candidate top 20% with positive scores in a cohort of at least 20. A tied boundary moves together up to 30% of active cohort, otherwise the affected cutoff stays put. Defer relegation. A later trial can move the bottom 10% of active participants down at most one tier with warning and cutoff safeguards. No inactivity penalty. Review appeal support before any ladder launches.

| Active learners/week | 40% opt-in with positive score | Sensitivity at 10% / 70% | Initial experience |
| ---: | ---: | ---: | --- |
| 10 | 4 | 1 / 7 | Private only. |
| 100 | 40 | 10 / 70 | One opt-in board above floor. |
| 1,000 | 400 | 100 / 700 | One board first. About 13 cohorts only after policy and capacity approval. |
| 10,000 | 4,000 | 1,000 / 7,000 | About 133 cohorts of 25–35 as density permits, with bounded settlement. |

Rates and cohort counts are illustrative. Tier, eligibility and regional fragmentation can lower the number of viable cohorts.

## Mission, habit and community decisions

| Mechanism | Learning objective | Abuse and implementation trade-off | Decision |
| --- | --- | --- | --- |
| Next verified lesson | A small concrete action. | Repeated submissions to farm XP. Use first completion and one deterministic task. | Adopt as optional personal mission. |
| Correct a mistake through delayed recall | Transfer and durable recall. | Mistakes could become a farming strategy. Needs fresh item variants and one credit per due slot. | Adapt after item bank and verification. |
| Practice an existing skill | Low-pressure revisit. | Repeated lookup or random guesses. Feedback remains useful without rewards. | Adopt practice CTA, defer reward. |
| Finish a module, weekly goal | Meaningful multi-lesson progress. | Duplicate credit across release versions. Reuse milestone identity. | Adopt private milestone, adapt weekly days goal. |
| Streak and recovery | Make a manageable habit. | Deadline anxiety, device clock manipulation and purchased forgiveness. Use the server day and a personal pause without inventing an earned day. | Optional. Offer 2, 3 or 5 days per week. Reject paid freezes. |
| Skill/path badges | Recognize actual completion. | Badge inflation or implied credential. Show discipline, release and date privately by default. | Adopt verified milestones later. |
| Helping a peer, friends and group challenges | Explanation and accountability. | Spam, collusion and consent exposure. Requires bilateral opt-in, moderation and credible evidence. | Defer rewards and groups. Preserve existing optional peer assistance. |
| Reminders and celebrations | Recover forgotten intent and provide feedback. | Over-notification and pressure. Quiet hours, easy opt-out, at most a weekly recap initially, motion preference. | Adapt. Reject paid boosts, random prizes or penalty countdowns. |

## Retention and measurement

Use consented, account-scoped data where approved. Deduplicate via trusted event IDs. Keep locale, release/objective ID, timestamp and test group. Exclude raw answers, chat text, contact data and sensitive profile properties from analytics. Keep operational audit records separate.

| Stage or metric | Candidate definition |
| --- | --- |
| First visit and registration | Learning entry viewed and signup completed. Distinguish interest from activity. |
| First practice and first verified lesson | Practice completion and server lesson verification as separate events. Activation = eligible newly registered accounts with a first verified lesson within 24 hours / eligible registrations. |
| First return and sustained participation | D1/D7/D30 = qualifying Learning action on the indexed Tashkent calendar day after activation / matured cohorts. Compare cohorts on the same basis. |
| Lesson and module completion | Unique accounts completing a verified unit / accounts opening the same lesson or entering the same module release in the same cohort window. Report new and repeat separately. |
| Weekly active and practice participation | Qualifying action is verified lesson or finished practice. Show verified-only weekly count alongside. Practice rate = weekly learners with completed practice / weekly active learners. |
| First peer connection and exchange | Track deliberate attributable handoff, accepted request within seven days and opt-in bilateral exchange confirmation as distinct steps. Current accepted chat is only a connection proxy. |
| League participation and subscription conversion | Positive ranked weekly users / eligible learners. Approved first subscription / eligible offer exposures in a defined scope and period. Report opt-out, refunds and UZ cohorts separately. |

Begin with synthetic task tests, then compare one approved pilot variant at a time. Candidate acceptance effect is +5 points first verified activation or +3 points D7 with uncertainty, power calculated using a measured baseline, and no material increases in reports or blocking. Set margin before sampling. Candidate non-inferiority limits are two points for delayed recall and abandon-after-wrong-answer. Immediate stop on consent, privacy or cross-account regression. No baseline, retention uplift or commercial conversion was measured in this phase. [Roadmap](LEARNING_IMPLEMENTATION_ROADMAP.md)
