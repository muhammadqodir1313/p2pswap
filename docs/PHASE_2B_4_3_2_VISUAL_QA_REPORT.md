# PeerSwap immersive workspace visual QA

26 November 2026 · Windows Chrome · Synthetic learner and local Firebase emulators

## Composition and reference

The baseline captures the authenticated C++ lesson in the standard PeerSwap layout. The main navigation and curriculum consume horizontal space, and formative and verified exercises sit lower in the reading flow. The immersive version opens the same lesson under a compact header, keeps reading and activity visible together at 36:64 by default and places the lesson controls in a fixed-height footer. The separator changes that proportion without moving the header. The mobile view gives the active pane the full width and uses the bottom section controls to switch between theory, practice, reference and results.

The brief describes Coddy’s focused lesson header, contextual theory, one-question quiz, editor, results and completion. The original founder-provided images were unavailable. The comparison uses the brief’s description and the two authenticated PeerSwap layouts. PeerSwap retains its own lime and neutral palette, course hierarchy, labels, signed verification, Journey and Find a Peer flow. The side-by-side images compare reading density, quiz and editor visibility, navigation, and feedback. [Local visual comparison](evidence/phase2b4_3_2/compare.html)

## Correction cycles

| Cycle | Observation and correction | Evidence |
| --- | --- | --- |
| 1 | The Firebase local notice covered part of the lesson footer. The study rail also took too much space and quiz options compressed into a narrow area. The existing notice moved into the workspace header, the resize rail was slimmed, and answer rows now use the available quiz width. The quiz progress indicator uses the active question and the actual count. | [Initial desktop defect](evidence/phase2b4_3_2/iteration-1-footer.png) · [Corrected desktop](evidence/phase2b4_3_2/02-immersive-desktop.png) · [Quiz feedback](evidence/phase2b4_3_2/09-correct-feedback.png) |
| 2 | The resizable outer panel retained its desktop proportion on mobile because only its inner node was targeted. The inactive outer panel is now hidden and the active track fills the row. Reading content can shrink within its grid, and mobile code previews and quiz cards use less vertical space. Browser assertions check both active pane widths and the inner study scroll width. | [Mobile clipping before correction](evidence/phase2b4_3_2/iteration-2-mobile.png) · [Corrected mobile](evidence/phase2b4_3_2/20-mobile-workspace.png) · [Mobile editor](evidence/phase2b4_3_2/22-mobile-editor.png) |

## Authenticated browser captures

| Area | Evidence |
| --- | --- |
| Baseline and layout | [01 Original](evidence/phase2b4_3_2/01-baseline.png) · [02 Immersive desktop](evidence/phase2b4_3_2/02-immersive-desktop.png) · [03 Resized panes](evidence/phase2b4_3_2/03-resized.png) |
| Study and results | [04 Lesson](evidence/phase2b4_3_2/04-lesson.png) · [05 Reference](evidence/phase2b4_3_2/05-reference.png) · [06 Submissions](evidence/phase2b4_3_2/06-submissions.png) |
| Quiz | [07 Introduction](evidence/phase2b4_3_2/07-quiz-intro.png) · [08 Active question](evidence/phase2b4_3_2/08-active-quiz.png) · [09 Correct feedback](evidence/phase2b4_3_2/09-correct-feedback.png) · [10 Retry feedback](evidence/phase2b4_3_2/10-incorrect-feedback.png) · [11 Mistake review](evidence/phase2b4_3_2/11-mistakes.png) |
| Programming | [12 C++](evidence/phase2b4_3_2/12-cpp-monaco.png) · [13 Python](evidence/phase2b4_3_2/13-python-monaco.png) · [14 HTML and CSS](evidence/phase2b4_3_2/14-html-preview.png) · [15 SQLite](evidence/phase2b4_3_2/15-sql.png) |
| Applied practice | [16 Interface Design](evidence/phase2b4_3_2/16-design.png) · [17 Digital Marketing](evidence/phase2b4_3_2/17-marketing.png) |
| Progress | [18 Verified completion](evidence/phase2b4_3_2/18-completion.png) · [19 Updated Journey](evidence/phase2b4_3_2/19-journey-after.png) |
| Mobile and language | [20 Theory](evidence/phase2b4_3_2/20-mobile-workspace.png) · [21 Quiz](evidence/phase2b4_3_2/21-mobile-quiz.png) · [22 Editor](evidence/phase2b4_3_2/22-mobile-editor.png) · [23 Dark theme](evidence/phase2b4_3_2/23-dark.png) · [24 Uzbek](evidence/phase2b4_3_2/24-uzbek.png) · [25 English](evidence/phase2b4_3_2/25-english.png) |

## Accessibility and review limits

Chrome checked 320, 390, 768, 1024, 1440 and 1920 CSS px and a 390 × 422 viewport with a focused numeric exercise. Keyboard and pointer resizing changed the real panel widths. Chrome confirmed initial heading focus, Escape dismissal of the reset dialog and focus return to its trigger. The desktop reading state returned zero violations in the scoped axe WCAG 2 A/AA and 2.1 AA scan. The verified flow used native radios, text feedback and a labelled completion dialog. The test ran with reduced motion. The native phone keyboard, physical touch ergonomics, device safe-area insets, assistive technology speech, and real browser zoom require further verification. A narrow viewport checks reflow but does not reproduce those conditions.

The local redesign and screenshot capture are ready for visual review. The founder’s approval and a direct comparison with the original attachments remain pending.
