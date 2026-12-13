# PeerSwap quiz feedback visual QA

Phase 2B.4.3.3 · 26 November 2026 · Authenticated Windows Chrome

## Before and after

The baseline wrong answer used the same lime border as an ordinary selection. The corrected wrong answer keeps its own red border, tint and cross. The corrected right answer uses a separate green tint and check. Explicit Continue preserves the visual result before the completion dialog opens. English and Uzbek and dark and light surfaces use the same layout and meaning. The original Coddy screenshots were unavailable. [Interactive local comparison](evidence/phase2b4_3_3/compare.html)

## Correction rounds

1. The first iteration revealed that Try again could replace its own DOM button with a submit button during the same browser click. The click’s default action then submitted the old selection. The handler now cancels that default action. A distinct retry screenshot and browser assertions exercise a fresh selection and deliberate resubmission. [Retry defect](evidence/phase2b4_3_3/iteration-1-retry-default.png)
2. A 390 px capture showed the result text below the scroll viewport, and Playwright’s screenshot masks extended into the mobile footer. The header and quiz spacing were compacted, and the live outcome now appears directly below the question prompt. Capture styles redact option text inside its actual clipping container. Short-screen testing checks viewport resizing and scroll access to the existing controls. [Mobile clipping](evidence/phase2b4_3_3/iteration-2-mobile-clipping.png)

## Captures

| Flow | Evidence |
| --- | --- |
| Original and semantic colors | [01 Baseline](evidence/phase2b4_3_3/01-baseline.png) · [02 Correct](evidence/phase2b4_3_3/02-correct.png) · [03 Incorrect](evidence/phase2b4_3_3/03-incorrect.png) |
| Network and retry | [04 Checking](evidence/phase2b4_3_3/04-checking.png) · [05 Recoverable error](evidence/phase2b4_3_3/05-network-error.png) · [06 Retry](evidence/phase2b4_3_3/06-retry.png) |
| Sound and dark theme | [07 Sound on](evidence/phase2b4_3_3/07-sound-enabled.png) · [08 Sound off](evidence/phase2b4_3_3/08-sound-disabled.png) · [09 Dark correct](evidence/phase2b4_3_3/09-dark-correct.png) · [10 Dark incorrect](evidence/phase2b4_3_3/10-dark-incorrect.png) |
| Bilingual and mobile | [11 Uzbek](evidence/phase2b4_3_3/11-uzbek.png) · [12 English](evidence/phase2b4_3_3/12-english.png) · [13 Mobile correct](evidence/phase2b4_3_3/13-mobile-correct.png) · [14 Mobile incorrect](evidence/phase2b4_3_3/14-mobile-incorrect.png) |
| Editor and review | [15 Monaco](evidence/phase2b4_3_3/15-monaco.png) · [16 Mistake Review](evidence/phase2b4_3_3/16-mistake-review.png) · [17 Restored draft](evidence/phase2b4_3_3/17-restored-draft.png) |
| Progress and applied study | [18 Completion](evidence/phase2b4_3_3/18-completion.png) · [19 Journey](evidence/phase2b4_3_3/19-updated-journey.png) · [20 Interface Design](evidence/phase2b4_3_3/20-design-activity.png) |

Native Android and iOS touch keyboards, physical sound output and screen-reader speech remain unverified. The captures use synthetic local learners and include no private evaluator answers.
