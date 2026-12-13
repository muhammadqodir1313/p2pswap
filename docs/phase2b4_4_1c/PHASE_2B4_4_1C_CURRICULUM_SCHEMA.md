# Learning V2 curriculum schema

The pilot uses one immutable release of a structured local course. The source carries stable semantic IDs, separate revision IDs and ordered references. Array order describes presentation. XP should bind to competency identity, independent of list position and translated labels.

| Entity | Identity and content |
|---|---|
| Release | Schema version 2, release ID, locale parity version 1, English and Uzbek, XP policy version 2 and a public SHA-256 digest. |
| Track and course | Stable ID, bilingual title, course revision, summary, completion policy and explicit asset references. The pilot uses no external assets. |
| Section and module | Section module ordering and module lesson ordering. Each module revision is pinned. The pilot module requires a future qualifying checkpoint before completion. |
| Lesson and unit | Logical ID, revision, competency reference, objective, prerequisite guidance, active effort, difficulty, bilingual theory, worked example, practice, mistakes, summary, and optional review narrative. Each study unit pins a lesson revision and ordered activity IDs. |
| Activity | Stable ID, revision, evidence family, purpose, supported response kind, prompt, allowed options, criterion metadata and verifier version. The published activity ID and verifier revision together identify the private rubric. |
| Competency | Stable ID, track ID, lesson revision, prerequisite competency IDs, objective, verifier inventory, independent and transfer requirements, noncritical threshold and XP eligibility. |

Single-choice answers use an allowed option ID. Structured tasks use a bounded map from declared field IDs to that field's allowed option IDs. Criterion points are positive integers. Verified practical and transfer tasks each require critical and noncritical criteria. The pilot currently has two critical criteria and one noncritical point per graded practical or transfer task, so the 80% threshold requires the one applicable noncritical point.

The author tool fingerprints canonical object keys and ordered arrays. The separate private release lock pins both the public digest and an internal rubric digest. Publishing a public hash of the tiny private answer space would allow offline guesses, so the public digest covers public data only. The publicly emitted manifest has no answer key. Server generator emits the rubric map into Functions source. Any revision changing an approved release requires a new reviewed release identity. V1 releases retain the existing registry and format. [Authoring workflow](PHASE_2B4_4_1C_AUTHORING_FOUNDATION_REPORT.md) · [Pilot scope](PHASE_2B4_4_1C_VERTICAL_SLICE_REPORT.md)
