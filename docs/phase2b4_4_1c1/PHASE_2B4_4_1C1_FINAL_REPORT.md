# PeerSwap Learning V2 refinement

**Phase 2B.4.4.1C.1 · 28 November 2026 · Local vertical slice**

The local pilot now has a compact catalog, a separate course overview, a WebGL Journey with an accessible outline, and an adaptive study workspace for the two existing HTML/CSS competencies. The new English and Uzbek study edition adds an interactive cascade lab, a flexbox lab, and a formative toolbar project. The separate offline reviewer opens from a generated file. Production deployment remains **NO-GO** and founder acceptance remains **PENDING**.

## Learning and reward compatibility

The locked `web-layout-study-r2` instructional edition extends the teaching material. Direct r1 study links retain the original copy and the r1 release continues to own assessment, progression and rewards. The pinned r1 manifest and private rubric matched their recorded hashes. The learner earned 10 XP for two distinct mastered competencies. Revisiting r1 preserved that total, and the formative project remained at zero XP. The project opens after both competency gates, uses a bounded sandboxed preview, and offers local formative feedback. Authoritative verification of arbitrary project code and module milestone rewards remain unavailable. [Release compatibility](PHASE_2B4_4_1C1_IMMUTABLE_RELEASE_COMPATIBILITY.md) · [Mastery and XP](PHASE_2B4_4_1C1_MASTERY_AND_XP_REGRESSION.md)

## Verification

| Check | Result |
| --- | --- |
| Study authoring, release locks and visualization models | 40 unit tests passed |
| Learning V2 callable and Firestore Rules regression | 3 emulator tests passed, including mastery, pinning, replay and authorization |
| Learning XP Policy 2 | 3 emulator tests passed, including synthetic reset continuity, generation fences, concurrent replay, paginated repair and erasure |
| Authenticated learner in Chrome | Passed the two signed competencies, guided feedback, locks, labs, project, review, exact XP, r1 revisit and same-browser account switch |
| V2 rollback in Chrome | Passed with refinement disabled, including existing V2 progression |
| Studio WebGL in Chrome | Passed renderer, manual Outline, keyboard focus, forced context loss, reduced motion and narrow layout. 15 semantic nodes, 5 active WebGL slots, 19 sampled draw calls and zero extra frames over a 600 ms idle interval |
| Classic Journey renderer regression | Passed existing Chrome rendering, idle, recovery and accessible interaction assertions |
| Offline visual reviewer | Passed keyboard controls, bilingual presentation, no remote requests and zero scoped axe findings |
| Local demo smoke | Passed host preflight, exact emulator binding, browser containment and owned stack shutdown |
| TypeScript and lint | Application and E2E TypeScript passed. Scoped ESLint passed after fixing one formatting error in the benchmark test |
| Performance measurement | 5 fresh and 10 warm route sets per condition. Warm course heading improved from 1,437 ms to 928 ms. Confirmed XP and first theory remained above 1 second. One genuine WebGL sample reached semantic content at 2,068 ms and first frame at 2,954 ms |
| Production artifact gate | Passed the emulator-mode rejection and isolated production build. Public scan checked 775 assets, 2,596,939 bytes. The private marker appeared only in Functions artifacts |

Verification ran on the Windows host with installed Chrome and disposable, loopback-owned stages. The 23 screenshots include English, Uzbek, light and dark presentation, manual Outline and desktop WebGL. Responsive checks covered six emulated viewport widths. Early WebGL runs found a stale renderer status after switching to Outline. The fix reset that state and the rerun passed. The course capture was repeated after fixing its heading readiness assertion. Physical device, screen-reader and independent bilingual learner evaluations remain open. Single-sample WebGL timings do not establish a repeatable performance target. [Browser evidence](PHASE_2B4_4_1C1_E2E_QA_REPORT.md) · [Comparison gallery](evidence/compare.html) · [Measurements](PHASE_2B4_4_1C1_PERFORMANCE_REPORT.md)

## Implementation files

- `src/features/learning/v2/` contains `LearningV2.tsx`, `JourneyMapV2.tsx`, `ProfileXpV2.tsx`, `WorkspaceV2.tsx`, `StudyVisualization.tsx`, `journey-v2.css`, `workspace-v2-refinement.css`, `refinement.json`, `refinement.ts`, and `visualization-model.ts`.
- Shared renderer and gates live in `src/features/learning/JourneyScene.tsx`, `src/features/learning/journey-assets.ts` and `src/features/learning/preview.ts`. The affected routes are `src/routes/profile.tsx` and `src/routes/learn.courses.$courseId.lessons.$lessonId.tsx`.
- Authoring and packaging changed in `scripts/learning-v2/author.mjs`, `scripts/learning-v2/private/refinement-lock.json`, `scripts/learning-v2/refinement-source.mjs`, `scripts/learning-v2/validate-refinement.mjs`, `scripts/learning-v2/visual-reviewer.mjs`, `scripts/check-learning-private-artifacts.mjs` and `vite.config.ts`.
- Harness and coverage changed in `scripts/learning-demo/launch.mjs`, `scripts/learning-demo/runner.cjs`, `e2e/learning-v2.browser.mjs`, `e2e/learning-v2-3d.browser.mjs`, `e2e/learning-v2-refinement-performance.browser.mjs`, `e2e/learning-v2-reviewer.browser.mjs`, `test/learning-v2.http.mjs`, `test/learning-v2-refinement.unit.test.mjs` and `test/learning-v2-visualizations.unit.test.mjs`.
- Documentation and captured evidence are under this phase directory and in `docs/LEARNING_DEMO_RUNBOOK.md`.

The work reused the installed React, Three.js and React Three Fiber stack. Database schema, Firestore Rules, indexes, scoring and XP policy retain their earlier definitions. The refinement is gated behind local V2. Set `VITE_LEARNING_V2_REFINEMENT=false` to restore the earlier V2 presentation. The legacy V1 path is also preserved. [Rollback](PHASE_2B4_4_1C1_ROLLBACK_RUNBOOK.md)

## Local security

The isolated target was `demo-peerswap-chat-ui`, database `(default)`, Auth `127.0.0.1:9197`, Firestore `127.0.0.1:8187`, Functions `127.0.0.1:5187` in `us-central1`, and Vite `127.0.0.1:3000`. The harness checked exact SDK binding, owned ports, blocked external HTTP, HTTPS and WebSocket probes, and used synthetic accounts in isolated Chrome contexts. The reviewer has no service, login or network dependencies. Demo Day data, remote infrastructure, real Policy 2 balances and PeerPoints were untouched. The original working-tree status entries remained present. There was no deployment, commit or push. [Containment evidence](evidence/chrome-containment.json)

## Skill Utilization

The follow-up inventoried 1,319 local skill files and applied eight skills to a focused mastery-readout correction. The design skills guided the palette, hierarchy and status text. React and TypeScript guidance kept the readout derived from the existing verified snapshot. Accessibility guidance kept the native meter, status announcements and keyboard recovery. Browser QA and security guidance informed the exact loopback-only test of loading, failure, retry and completion. The change affects `LearningV2.tsx`, `v2.css` and `e2e/learning-v2.browser.mjs`. The existing assessment, XP and renderer evidence is retained. [Installed skills audit](PHASE_2B4_4_1C1_INSTALLED_SKILLS_AUDIT.md) · [Full inventory](PHASE_2B4_4_1C1_SKILL_INVENTORY.csv)

The revised learner suite passed in contained Chrome, including confirmed `0/2` and `2/2`, forced-colors rendering and keyboard retry after a blocked synthetic read. Application and E2E TypeScript, scoped ESLint, the isolated production build and the 775-asset private artifact scan passed. The follow-up did not add a dependency or modify any database, feature gate, assessment, XP, or deployment settings. [Desktop course](evidence/skills-course-confirmed-zero.png) · [Mobile dark course](evidence/skills-course-mobile-mastered.png)

## Workstream decisions

| Workstream | Decision |
| --- | --- |
| Learning Catalog | GO locally |
| Course Overview | GO locally |
| Premium 3D Journey | PARTIAL. Desktop WebGL verified, physical-device rendering and repeated timing remain open |
| Accessible Journey Fallback | GO for tested local browser scope |
| Adaptive Workspace | GO for the two-lesson pilot |
| Interactive Educational Content | GO for the bounded cascade and flexbox demonstrations |
| Revised Curriculum | PARTIAL. Two bilingual lessons validated, independent learner and language review pending |
| Mini-Project Learning Experience | GO for formative practice |
| Mini-Project Authoritative Verification | NO-GO |
| Module Milestone Eligibility | NOT ELIGIBLE |
| XP Policy 2 Regression | GO locally |
| Visual Reviewer Preview | GO locally |
| Reviewer Security | GO for the offline preview |
| Performance | PARTIAL |
| Accessibility | PARTIAL. Scoped automated and keyboard evidence is available |
| Local Security | GO for the verified loopback workflow |
| Founder Acceptance | PENDING |
| Managed Execution Integration | NOT AUTHORIZED |
| Full Curriculum Expansion | NOT AUTHORIZED |
| Production Deployment | NO-GO |

[Founder walkthrough](PHASE_2B4_4_1C1_FOUNDER_ACCEPTANCE_GUIDE.md) · [Qualified execution handoff](PHASE_2B4_4_1C1_NEXT_PHASE_HANDOFF.md)
