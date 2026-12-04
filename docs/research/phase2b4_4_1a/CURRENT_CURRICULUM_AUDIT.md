# Published curriculum audit

The six expanded courses contain **105 lesson revisions, 30 modules, 105 single-choice required checks and eight optional structured activities**. The lesson loader emits an objective, one explanatory passage, one worked example, a written task and a takeaway in each language. All 105 offer a practical prompt. None of the six primary releases requires submitting the resulting code, calculation, design or campaign artifact. Choosing one correct option out of three can satisfy the lesson gate.

| Expanded release | Lessons | Modules | Estimated minutes | Extra formative interfaces | Score 4 / score 5 |
|---|---:|---:|---:|---:|---:|
| cpp-fundamentals-v2 |20|5|239|1|19 / 1|
| python-fundamentals-v1 |20|5|234|1|19 / 1|
| web-fundamentals-v1 |20|5|172|1|19 / 1|
| interface-fundamentals-v2 |15|5|172|1|14 / 1|
| sql-fundamentals-v1 |15|5|150|2|13 / 2|
| marketing-fundamentals-v1 |15|5|178|2|13 / 2|
| Total |105|30|1,145|8|97 / 8|

These totals cover the six primary tracks. **Two more published pilot releases** coexist with them. Across the whole authored manifest there are eight published course releases plus four archived releases. Publication here refers to local authored release status. No remote tenant was queried.

| Other release | Status | Revisions | Educational and verification scope |
|---|---|---|---|
| cpp-expenses-v1 | Archived | calculate-expense-v1 | Eight-minute Uzbek expense calculation introduction. Original authored reading release, absent from the XP allowlist. |
| calculator-design-v1 | Archived | primary-action-v1 | Ten-minute primary action sketch. Absent from the XP allowlist. |
| cpp-fundamentals-v1 | Archived | stock-count-v1, stock-warning-v1 | Twenty minutes. Output and choice checks. Both skills have expanded successors. |
| interface-fundamentals-v1 | Archived | booking-action-v1, booking-errors-v1 | Twenty-four minutes. Single and multiple selection. Preserve existing successful evidence and both lesson mappings. |
| cpp-expenses-v2 | Published pilot | calculate-expense-v2 | Thirteen minutes. Two required checks including exact output and one optional check. Demonstrates a multi-check lesson. |
| calculator-design-v2 | Published pilot | primary-action-v2 | Fifteen minutes. A required multiple-selection check on visual hierarchy. |

## How the audit was produced

The extractor joins actual module and release metadata to the loaded content of every primary revision. It checks identity uniqueness, required flags, response kind and option count. It records the two objectives, two takeaways, authored activity, exemplar and feedback explanation, then assigns the documented contractual scores. Scores and notes distinguish structural evidence from judgments that require bilingual experts, physical devices or student pilot data. Every primary revision matched the intended six-track inventory. Optional workspace editing, mistake review and feedback can support learning even when they are outside the verified completion gate.

Run `node docs/research/phase2b4_4_1a/audit-inventory.mjs` from the repository root with the existing TypeScript-capable Node installation. Read the [lesson inventory](CURRENT_LESSON_INVENTORY.csv), [rubric](CURRICULUM_QUALITY_RUBRIC.md) and [track gaps](CURRICULUM_GAP_ANALYSIS.md). Repository evidence comes from [manifest](../../../src/features/learning/content/manifest.ts), [public lesson loader](../../../src/features/learning/content/expanded/load.ts), [authored practice](../../../src/features/learning/content/expanded/practice.ts) and [private release registry](../../../functions/src/learning/publication.ts).
