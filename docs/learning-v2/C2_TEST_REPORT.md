# C.2 test report

## Automated checks

| Scope | Result |
| --- | --- |
| Python formative integrity and existing V2 authoring, refinement and visualization | PASS · 41 tests, 0 failures |
| V2 signed learning and XP HTTP integration | PASS · 6 tests, 0 failures, with the existing synthetic loopback stage |
| Scoped ESLint | PASS |
| Earlier Chrome pilot regression in the C.2 stage | PASS · Existing two signed competencies, retry, forced colors, rollback and account switching |

The authenticated Python suite uses installed Chrome and isolated Playwright contexts from the repository launcher. It covers catalog, course, lesson order, incorrect and correct predictions, progressive hints, draft text, disabled runner, formative project, reloading and duplicate study marks, account isolation, and zero reward-call traffic. The browser checks 320, 390, 768, 1024 and 1440 px, keyboard activation and focus, Uzbek mobile layout, forced colors and scoped axe. Full results and any earlier failures are recorded below.

Loopback-only Auth, Firestore, Functions and Vite ownership and the exact Firebase project/database/region were checked by the existing launcher. Privacy boundaries were retained. All test users and progress were synthetic. Physical phones and a standalone screen reader were not available. No backend policy or schema changes were needed.

## Final browser results

The final contained Chrome run passed all three selected suites. Python passed 320–1440 px overflow checks, scoped WCAG axe, forced-colors focus, Uzbek, repeatable local marks, and account isolation without an enrollment or award request. The V2 Journey passed WebGL demand rendering, manual Outline, context loss, reduced motion and five repeat reloads. The signed HTML/CSS learner flow passed with the new catalog card present.

A trial run exposed horizontal overflow with the new native radio fieldset at 320 px, and a Journey resize assertion could sample between CSS viewport states. The fieldset now permits reflow and both assertions wait for a matching viewport and verify zero document overflow. Both passed during the final rerun. [Browser exit evidence](evidence/browser-results.json) · [Exact binding](evidence/chrome-containment.json) · [Port ownership](evidence/loopback-ownership.json)

Screenshots cover [catalog](evidence/catalog.png), [course](evidence/course.png), [theory](evidence/theory.png), [challenge](evidence/challenge.png), [feedback](evidence/feedback.png), [hints](evidence/hints.png), [project](evidence/project.png), [WebGL Journey](evidence/journey-v2-3d.png), and [Uzbek mobile](evidence/mobile-uz.png).

## Build and final safety gate

Application and E2E TypeScript passed. The isolated production build passed with emulator mode disabled and V2 flags requested. The existing privacy scanner inspected 775 app artifacts. Private evaluation markers stayed in Functions and the new Python study route marker was absent from public output. Git HEAD remained at `f3c49b2`, and all 2,019 starting status entries were retained. The working pass did not change runtime dependencies, Firestore Rules, indexes, Firebase data, or XP policy. No deployment, commit or push was made.
