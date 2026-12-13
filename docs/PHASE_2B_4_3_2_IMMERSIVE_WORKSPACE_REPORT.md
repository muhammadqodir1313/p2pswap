# PeerSwap Phase 2B.4.3.2 · Immersive Learning Workspace

26 November 2026 · Local Windows pilot

## Summary and baseline

An opt-in lesson workspace uses the existing authenticated route and pinned releases. It removes the ordinary app navigation inside lessons, presents structured theory alongside active study, and restores the Journey or Curriculum on exit. The resize separator and selected workspace sections use the existing accessible React primitives. Verification, progress, and Find a Peer share the existing application logic.

Work began on `fix/stage-3-2-stabilization` at `f3c49b20f7f16ddbf924b56d64287141f7b6ce7e`, with 1,626 existing Git status entries. The prior implementation used the ordinary AppShell and side-by-side curriculum and reading, with formative and verified checks further down the lesson. The founder’s visual attachments were unavailable. The baseline uses a fresh gated-off PeerSwap capture and the existing Learning reports. The standalone Master PRD v1.6 was unavailable. [Scoped product architecture](learning/02_UNIVERSAL_ARCHITECTURE.md) · [Previous curriculum implementation](PHASE_2B4_LEARNING_EXPANSION_IMPLEMENTATION_REPORT.md) · [Previous 3D Journey](PHASE_2B4_3_1_3D_JOURNEY_IMPLEMENTATION_REPORT.md)

## Implementation

| Workstream | Status | Implementation |
| --- | --- | --- |
| 1. Immersive lesson | PASS | Existing protected lesson paths, compact title and module context, language and theme controls, and pinned return and next actions. |
| 2. Split panes | PASS | Existing resizable-panels package, default 36:64 desktop ratio, accessible separator and independent panel scrolling. A non-sensitive width preference can persist. |
| 3. Study tabs | PASS | Lesson reads authored blocks, Reference searches the current lesson and exposes the pinned course outline and peer help, and Submissions reads the owner’s latest results with attempt counts. The existing backend stores one summary per activity. |
| 4. Monaco | PASS | Local ESM editor with selected C++, Python, HTML, CSS and SQL grammars, local worker wiring, reset confirmation, copy, resize, theme switching and textarea fallback. |
| 5. Verified quiz | PASS | The existing signed question component and owner result query are reused for question-by-question navigation. The displayed length comes from the assessment. The existing formative components handle numeric, text, ordering, multiple-choice and checklist formats. |
| 6. Mistake review | PASS | Current-session wrong attempts show retry guidance and eventual correction. The original attempt remains counted and the evaluator keeps its private responses. |
| 7. Completion | PASS | The dialog observes the existing enrollment query after authoritative verification. It shows required checks, next action, review, Journey return and peer help. |
| 8. Code execution research | PASS | Compared runner options and documented a broker proposal that requires separate approval. [Research](PHASE_2B_4_3_2_CODE_EXECUTION_RESEARCH.md) · [Proposed ADR](PHASE_2B_4_3_2_EXECUTION_ARCHITECTURE_ADR.md) |
| 9. HTML/CSS | PASS | Local source buffers, an opaque sandbox, allowlisted reconstruction, deny-by-default CSP, bounded input and responsive preview. |
| 10. SQL | PASS | Read-only compiled query grammar, SQLite worker, sample database, tabular results, cancellation and timeout. |
| 11. Non-programming | PASS | Existing design comparison, activities and self-checks, and marketing formative and verified exercises. |
| 12. Mobile | PASS | The active pane uses the viewport width and retains its practice and code state. This decision covers responsive Chrome checks. |
| 13. Themes and locales | PASS | Existing design tokens, theme preference and bilingual app infrastructure. Published Uzbek-only material retains its authored language. |
| 14. Inventory | PASS | Six expanded paths, 30 modules and 105 bilingual lesson addresses checked against their pinned releases. |
| 15. Progress | PASS | The authenticated course scope remains authoritative. Resume and Journey share the existing release and verification-query data. |
| 16. Visual QA | PARTIAL | Two correction cycles and 25 authentic captures are complete. The original Coddy attachments and founder approval remain outstanding. [Visual report](PHASE_2B_4_3_2_VISUAL_QA_REPORT.md) |

## Files and dependencies

- `src/features/learning/LearningLesson.tsx`, `LearningShell.tsx`, `LearningCourse.tsx`, `learning.css`, and `preview.ts` integrate the layout and flag and fix curriculum status wrapping.
- `src/features/learning/workspace/` contains `ImmersiveLesson.tsx`, `ProgrammingLab.tsx`, `MonacoSource.tsx`, `monaco.worker.ts`, `SqlPractice.tsx`, `sql-query.ts`, `sql.worker.ts`, `sql-inline.d.ts`, `preview-document.ts`, `drafts.ts`, and `workspace.css`.
- `src/features/learning/persistence/ProgressPanels.tsx`, `scope.ts`, and `session.tsx` reuse verification and scoped result queries and clear session drafts during Learner erasure.
- `src/lib/i18n/locales/{en,uz}.json` adds interface translations.
- `scripts/learning-demo/{launch.mjs,runner.cjs,session.mjs,vite.config.mts.template}` forwards the opt-in, selects the relevant browser tests, verifies the pinned lesson in Smoke, and prebundles the worker dependency in the disposable stage.
- `e2e/learning-immersive.browser.mjs`, `e2e/learning-journey-3d.browser.mjs`, `test/learning-immersive.unit.test.mjs`, the updated demo runbook, five reports and `docs/evidence/phase2b4_3_2/` provide verification and evidence. The existing 3D test allows a bounded wait for the mobile Sheet or desktop Popover to replace its trigger after a breakpoint transition. Its WebGL, layout, sizing and interaction assertions are unchanged.
- `package.json` and `package-lock.json` pin MIT-licensed `monaco-editor@0.58.0`, `sql.js@1.17.0`, and dev-only `@types/sql.js@1.16.1`. The existing `react-resizable-panels@4.14.5` is reused. Monaco runs without a React loader or CDN. The new dependency closure added eight lockfile entries and changed no existing package versions. [Security and performance](PHASE_2B_4_3_2_SECURITY_PERFORMANCE_REPORT.md)

The workspace starts with `VITE_LEARNING_WORKSPACE=true` and the existing preview and emulator gates. Remove the flag and relaunch to restore the previous lesson experience without a database migration. [Exact demo commands](LEARNING_DEMO_RUNBOOK.md)

## Verification

The authenticated browser flow visited all six disciplines. It tested direct entry, heading focus, Back and Forward, pinned return and next actions, separator input, searchable Reference, draft recovery and reset, scoped Submissions, verified grading after a simulated disconnect, and genuine SQLite and sandboxed preview behavior. Keyboard and pointer checks and an axe scan covered the primary desktop workspace. Responsive and locale evidence includes mobile portrait and a shortened viewport with a focused field. [Screenshots and visual findings](PHASE_2B_4_3_2_VISUAL_QA_REPORT.md)

The application and E2E TypeScript checks, scoped ESLint, isolated production build and Functions build passed. The independent results total **37 passed**.

| Verification | Passed |
| --- | ---: |
| Application units for content, journey, renderer, manifest, SQL and drafts | 13 |
| Functions units for published releases, eligibility, grading, receipts and progression | 7 |
| Authenticated callable HTTP subcases | 6 |
| Firestore Rules | 2 |
| Authenticated Chrome, including the immersive workspace, original expansion in rollback mode, Journey, 3D Journey and fallback, three persistence cases, Discovery and chat consent | 9 |

One 3D run hit a transient detached locator while crossing the responsive breakpoint. The corrected test passed end to end. The callable result count excludes the parent test wrapper, and retry runs add no independent cases.

`demo:preflight`, `demo:smoke`, `demo:verify` and `demo:learning` all exited 0 in their final applicable runs. The Windows host had 7,467 MiB available and 55.9% commit at headed Demo launch. The isolated Chrome session verified the pinned lesson and opened the authenticated catalog. The stage’s stop signal closed its own Chrome session and Firebase emulator lifecycle. Removing both presentation flags and rerunning the original expansion browser suite verified rollback.

The new compatibility check resolves and verifies the 105 pinned lesson addresses and bilingual content, confirms their required check metadata, and compiles authored SQLite queries where present. The original and historical release tests verify the frozen release hashes and compatibility. Browser visits represent the course disciplines and historical release, while the inventory check covers every expanded lesson programmatically.

## Boundaries and limitations

Submissions uses the existing latest result and attempt count. Mistake review tracks current-session wrong answers; the system does not retain a new long-term history of individual mistakes. All 105 expanded lessons publish one verified check each, so the browser tested the question-to-summary path while intermediate transitions across newly authored multi-question sets remain outside the existing inventory. General C++ and Python compilation or execution was outside approved scope. This phase chose a bounded SQLite grammar and synthetic tables locally and used an emulator-only opt-in for rollout. Device keyboards, safe-area hardware, screen-reader speech, independent zoom checks and Monaco background-worker startup remain unverified. [Security and performance results](PHASE_2B_4_3_2_SECURITY_PERFORMANCE_REPORT.md)

Learning records and assessment answers in production were outside the test environment. Only disposable emulator fixtures were created, graded and erased. The baseline worktree had 1,626 status entries and all were retained. Existing published releases, Firebase rules and Functions source were preserved. No Git commit or deployment was made. Public documentation and npm registry access supported implementation research and the dependency review.

## Readiness

| Area | Decision |
| --- | --- |
| Local implementation | PASS for the opt-in emulator pilot |
| Local demo | PASS on the Windows host |
| Security | PASS for tested local isolation, verification and production build gates |
| Visual QA | PARTIAL with two corrections and 25 captures delivered. The founder’s original comparison images and physical-device and assistive-technology review remain outstanding. |
| Founder visual approval | NOT TESTED. Approval remains pending. |
| Remote deployment | BLOCKED. Remote activation is unauthorized and the production gate excludes the workspace. |

The planned next phase is the Learning XP Foundation, Phase 2B.4.4, after separate approval. The verified evaluation flow remains the source for any future server-authoritative learning events.
