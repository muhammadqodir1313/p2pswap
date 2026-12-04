# Phase 2B.4.4.1A research handoff

28 November 2026 · Asia/Tashkent

**Verdict: PARTIAL due to authenticated coverage.** All six platform reports are delivered. Research reached account learning surfaces on four platforms, with six authenticated page observations. Codecademy and freeCodeCamp displayed sign-in actions. Some learning units were accessible only as public or source material. New proposals are ready for founder evaluation in Phase 2B.4.4.1B. [Executive summary](RESEARCH_EXECUTIVE_SUMMARY.md)

## Research coverage

The evidence inventory contains 64 observations across Coddy (11), Exercism (13), Codecademy (13), freeCodeCamp (9), Mohirdev (9) and EPAM (9). There are 6 authenticated interface rows, 35 public interface rows, 11 official documentation rows, 8 official open-source rows and 4 blocked rows. These counts describe observed surfaces or artifacts. Public course outlines and source definitions are weaker evidence for how account progress changes than an observed signed-in action. Coddy and Exercism supplied at least five inspectable samples of learning-unit content. For Codecademy, public guides and references supplement blocked player routes. For freeCodeCamp, curriculum definitions supplement the signed-out browser. For Mohirdev, public articles supplement the signed-in dashboard. For EPAM, public units and a public project rubric supplement the enrolled path overview. The coverage matrix identifies the actual unit or subject on each row.

Visible assessment and gating controls were observed. Attempt outcomes, private history, proprietary backend behavior, exact reward triggers and other private content beyond the permitted navigation were not established. Further authenticated evidence would require an existing signed-in Codecademy/freeCodeCamp view or already-accessible completed units. The current evidence is enough to evaluate the proposed mechanisms. [Browser report](AUTHENTICATED_BROWSER_RESEARCH_REPORT.md) · [Coverage matrix](RESEARCH_COVERAGE_MATRIX.csv) · [Mechanism matrix](COMPETITIVE_FEATURE_MATRIX.csv) · [Sources and rights](SOURCE_AND_LICENSE_REGISTER.md)

## Repository baseline and curriculum

The work began on branch `fix/stage-3-2-stabilization` at `f3c49b20f7f16ddbf924b56d64287141f7b6ce7e` with 1,780 existing tracked or untracked Git status entries. Source inspection confirmed React 19, TanStack Router/Query, Firebase and Monaco. The client gates require DEV and the exact emulator/preview opt-ins. Persistence gates Journey, Workspace and XP. The existing demo uses the synthetic project `demo-peerswap-chat-ui`, default database and `us-central1`. Auth/Firestore/Functions bind to loopback 9197/8187/5187. Signed attempts, owner/generation scoping, private evaluator definitions and receipts are available in the implementation. Browser HTML/CSS and restricted SQL are formative. Monaco supplies editing for C++ and Python. [Current assessment audit](CURRENT_ASSESSMENT_ENGINE_AUDIT.md) · [Existing runbook](../../LEARNING_DEMO_RUNBOOK.md)

The local release manifest contains six primary expanded releases, two additional published pilot releases and four archived releases. The audit covered all 105 primary lessons in 30 modules. The current authored time estimates sum to 1,145 minutes. The 0–10 contract evidence rubric gave 97 lessons 4/10 and eight 5/10. It measures what the published activities can demonstrate. It does not measure learning outcomes or independently certify all translations and technical claims. The inventory preserves per-lesson evidence, limitations and editorial notes. [Audit and release inventory](CURRENT_CURRICULUM_AUDIT.md) · [Lesson CSV](CURRENT_LESSON_INVENTORY.csv) · [Rubric](CURRICULUM_QUALITY_RUBRIC.md) · [Gaps](CURRICULUM_GAP_ANALYSIS.md)

| Track | Current lessons | Proposed lessons | Estimated hours including projects |
|---|---:|---:|---:|
| C++ | 20 | 29 | 24.4 |
| Python | 20 | 29 | 24.1 |
| HTML/CSS | 20 | 28 | 20.4 |
| Interface Design | 15 | 22 | 19.4 |
| SQL | 15 | 24 | 19.9 |
| Digital Marketing | 15 | 23 | 20.5 |
| Total | 105 | 155 | 128.7 |

Proposals span 12 courses and 42 modules with explicit objectives and prerequisites. The 18 bilingual reference lessons cover one conceptual lesson, one guided lesson and one mastery-focused lesson per track. The six project files include a module project and a separate capstone each. Answer rubrics are in a separate research directory. They are repository drafts with no runtime access mechanism. Pilot duration, learner outcomes and independent bilingual review remain unmeasured. [Curriculum map](CURRICULUM_MASTER_MAP.md) · [Reference lessons](sample-lessons/) · [Projects](projects/) · [Private research grading rubrics](private-rubrics/)

The baseline draws on the earlier [Journey design](../LEARNING_JOURNEY_DESIGN_SPEC.md), [gamification strategy](../LEARNING_GAMIFICATION_STRATEGY.md) and [architecture](../LEARNING_GAMIFICATION_ARCHITECTURE.md), [implementation roadmap](../LEARNING_IMPLEMENTATION_ROADMAP.md), [founder decision proposals](../LEARNING_FOUNDER_DECISIONS.md), [competitive research](../LEARNING_COMPETITIVE_ANALYSIS.md), [business analysis](../LEARNING_BUSINESS_MODEL_ANALYSIS.md), [Learning expansion](../../PHASE_2B4_LEARNING_EXPANSION_IMPLEMENTATION_REPORT.md), [Journey](../../PHASE_2B4_3_LEARNING_JOURNEY_IMPLEMENTATION_REPORT.md), [3D Journey](../../PHASE_2B4_3_1_3D_JOURNEY_IMPLEMENTATION_REPORT.md), [Workspace](../../PHASE_2B_4_3_2_IMMERSIVE_WORKSPACE_REPORT.md), [stabilization](../../PHASE_2B4_3_3_WORKSPACE_STABILIZATION_REPORT.md) and [XP](../../PHASE_2B4_4_XP_FOUNDATION_REPORT.md). The standalone Master PRD v1.6 and a standalone prior secure-execution research document were not located. Existing PRD references and the [earlier Learning security audit](../../learning/13_PHASE_4A_SECURITY_AUDIT.md) supply the available context. The founder's latest brief records approval of the local Phase 2B.4.4 experience. Phase 1A proposals carry no implementation approval.

## Assessment, XP and execution

Learning Engine V2 pins public curriculum and private grader revisions. Critical criteria, independent practice and a different transfer task determine mastery. Staff-calibrated rubrics can cover open-ended artifacts. Proposed remediation, optional spaced retrieval and consent-based peer assistance complement graded work. [Architecture](LEARNING_ARCHITECTURE_V2.md) · [Assessment](ASSESSMENT_ENGINE_V2_PROPOSAL.md) · [Mastery](MASTERY_AND_PROGRESSION_MODEL.md) · [Review](REVIEW_AND_RETENTION_STRATEGY.md)

Policy 1's 35 XP first-pass beginner example is 10 assessment, 5 first-try, and 20 lesson. A fresh module adds 50 and a fresh course adds 100. The offline study evaluates Policy 1 and three alternatives over 17 synthetic profiles and four horizons, yielding 272 rows. For a 30-minute daily learner, 30-day totals are 1,500 for Policy 1, 147 for reduced activity, 195 for bounded mastery and 216 for difficulty-weighted evidence. Bounded mastery resists artificial activity splitting, awards zero for recognition or reviews and gives a maximum of five per competency before distinct milestone/project awards. Preserving historic amounts requires versioned awards, compatibility mapping and scaled repair beyond the current 300-event threshold. [XP audit](CURRENT_XP_ECONOMY_AUDIT.md) · [Simulation and reproduction](XP_ECONOMY_SIMULATION_REPORT.md) · [Migration](XP_MIGRATION_AND_COMPATIBILITY_ADR.md)

Recommended execution begins with current browser practice and structured grading. A future managed ephemeral runner requires egress and retention proof, bounded jobs, no authority to allocate XP, durable lease/receipt checks and a budget. The illustrative default hosted compute model estimates $6.21, $62.10 and $621 for 100, 1,000 and 10,000 learners at 90 jobs each before fixed fees and other costs. Regions, runtime compatibility, user workloads and security are unqualified. [Options](SECURE_CODE_EXECUTION_RESEARCH.md) · [Threat model](CODE_EXECUTION_THREAT_MODEL.md) · [Costs](CODE_EXECUTION_COST_ANALYSIS.md) · [Roadmap](LEARNING_V2_IMPLEMENTATION_ROADMAP.md)

## Workstream status

| Workstream | Result |
|---|---|
| Competitive Research | PARTIAL. All six investigated. Authenticated unit/submission coverage varies by platform. |
| Current Curriculum Audit | COMPLETE for the repository inventory and documented evidence rubric. |
| Original Curriculum Design | COMPLETE for research drafts. Pilot and independent bilingual QA remain separate. |
| XP Economy Research | COMPLETE for four simulated policies and migration design. |
| Secure Execution Research | COMPLETE for comparative research, threat model and estimated costs. |
| Founder Decisions | PENDING. |
| Implementation Authorization | NOT GRANTED. |
| Production Deployment | NO-GO. |

## Change verification and file inventory

Changes are confined to this research directory. Application runtime, published curriculum, Policy 1 and Rules retained their previous state. No production environment, XP ledger or Demo Day snapshot was accessed. The Chrome observations show no enrollment, submission, purchase, setting or messaging change. Server-side view telemetry is outside the available browser evidence. The follow-up scope is recorded in the [founder decision register](FOUNDER_DECISION_REGISTER.md).


The final status check recorded 1,873 entries, including all 1,780 original entries and 93 new research files. There were zero newly reported paths outside this research directory and zero existing project documents edited.

**Automated verification.** All 48 requested names and local links resolved. The 105-row lesson inventory and 272-row XP simulation regenerated byte-for-byte. The lesson-map validator checked 155 unique IDs, nonempty objective and prerequisite cells, and local prerequisite ordering. Each of the 18 samples has both language sections and a matched separate rubric. The six project files each contain a module project and capstone.

**Editorial verification.** The sample-authoring pass checked corresponding objectives, mistake feedback, transfer cases and difficulty notes in both languages. Examples and calculations were reviewed against their rubrics. This is a research authoring check. Future approval should include an independent speaker and subject expert who attempt the tasks without seeing the rubrics. No arbitrary learner submissions or externally managed jobs were executed.

### Exact research file list

Files below are relative to this report.

```text
ASSESSMENT_ENGINE_V2_PROPOSAL.md
audit-inventory.mjs
AUTHENTICATED_BROWSER_RESEARCH_REPORT.md
BILINGUAL_TECHNICAL_GLOSSARY.md
CODDY_RESEARCH.md
CODE_EXECUTION_ARCHITECTURE_ADR.md
CODE_EXECUTION_COST_ANALYSIS.md
CODE_EXECUTION_THREAT_MODEL.md
CODECADEMY_RESEARCH.md
COMPETITIVE_FEATURE_MATRIX.csv
CPP_CURRICULUM_V2.md
CURRENT_ASSESSMENT_ENGINE_AUDIT.md
CURRENT_CURRICULUM_AUDIT.md
CURRENT_LESSON_INVENTORY.csv
CURRENT_XP_ECONOMY_AUDIT.md
CURRICULUM_GAP_ANALYSIS.md
CURRICULUM_MASTER_MAP.md
CURRICULUM_MIGRATION_PROPOSAL.md
CURRICULUM_QUALITY_RUBRIC.md
DIGITAL_MARKETING_CURRICULUM_V2.md
EDUCATIONAL_SCIENCE_RESEARCH.md
EPAM_LEARNING_RESEARCH.md
EXERCISM_RESEARCH.md
FOUNDER_DECISION_REGISTER.md
FREECODECAMP_RESEARCH.md
HTML_CSS_CURRICULUM_V2.md
HYBRID_LEARNING_AND_PEER_EXCHANGE_STRATEGY.md
INTERFACE_DESIGN_CURRICULUM_V2.md
LEARNING_ARCHITECTURE_V2.md
LEARNING_JOURNEY_V2_PROPOSAL.md
LEARNING_MECHANISMS_ANALYSIS.md
LEARNING_V2_IMPLEMENTATION_ROADMAP.md
LEARNING_V2_RISK_REGISTER.md
LEARNING_WORKSPACE_UX_PROPOSAL.md
LESSON_AUTHORING_STANDARD.md
lesson-review-notes.mjs
MASTERY_AND_PROGRESSION_MODEL.md
MOHIRDEV_RESEARCH.md
PHASE_2B4_4_1A_FINAL_REPORT.md
private-rubrics/cpp-debug.md
private-rubrics/cpp-manifest.md
private-rubrics/cpp-ref.md
private-rubrics/design-portfolio.md
private-rubrics/design-research.md
private-rubrics/design-states.md
private-rubrics/marketing-budget.md
private-rubrics/marketing-funnel.md
private-rubrics/marketing-unit.md
private-rubrics/python-clean.md
private-rubrics/python-dictionary.md
private-rubrics/python-report.md
private-rubrics/sql-audit.md
private-rubrics/sql-join.md
private-rubrics/sql-null.md
private-rubrics/web-flex.md
private-rubrics/web-forms.md
private-rubrics/web-publish.md
projects/cpp.md
projects/design.md
projects/marketing.md
projects/python.md
projects/sql.md
projects/web.md
PYTHON_CURRICULUM_V2.md
RESEARCH_COVERAGE_MATRIX.csv
RESEARCH_EXECUTIVE_SUMMARY.md
REVIEW_AND_RETENTION_STRATEGY.md
sample-lessons/cpp-debug.md
sample-lessons/cpp-manifest.md
sample-lessons/cpp-ref.md
sample-lessons/design-portfolio.md
sample-lessons/design-research.md
sample-lessons/design-states.md
sample-lessons/marketing-budget.md
sample-lessons/marketing-funnel.md
sample-lessons/marketing-unit.md
sample-lessons/python-clean.md
sample-lessons/python-dictionary.md
sample-lessons/python-report.md
sample-lessons/sql-audit.md
sample-lessons/sql-join.md
sample-lessons/sql-null.md
sample-lessons/web-flex.md
sample-lessons/web-forms.md
sample-lessons/web-publish.md
SECURE_CODE_EXECUTION_RESEARCH.md
simulate-xp.mjs
SOURCE_AND_LICENSE_REGISTER.md
SQL_CURRICULUM_V2.md
XP_ECONOMY_SIMULATION_REPORT.md
XP_MIGRATION_AND_COMPATIBILITY_ADR.md
XP_POLICY_2_ALTERNATIVES.md
XP_SIMULATION_RESULTS.csv
```
