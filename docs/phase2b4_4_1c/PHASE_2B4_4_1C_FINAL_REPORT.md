# Learning Engine V2 pilot handoff

Phase 2B.4.4.1C · Windows host · Disposable local Firebase emulators

The pilot serves an original bilingual catalog, course overview, Journey, immersive Workspace and Profile XP. Its 89 minutes of authored activity span two HTML/CSS lessons, two stable competencies and eight verified activities. Mastering the cascade lesson unlocks the responsive toolbar lesson. Server verification checks structured decisions about precedence, wrapping and source order. The isolated browser preview supports formative CSS practice.

## Product and architecture

- The latest founder brief approves Model B and supersedes the research recommendation to retain historical XP. The reset applies only to an exact, disposable synthetic stage.
- Learning V2 keeps the existing authenticated account and erasure generation. A separate reward epoch fences legacy writes and stale V2 attempts. The immutable public manifest and private evaluator revisions are independently pinned.
- Each mastery requires the required knowledge checks, independent practical and distinct transfer evidence, all critical criteria and an exact 80% minimum on applicable noncritical points. The pilot requires the learner to pass both competencies separately.
- Knowledge, first try, guided work and review grant zero XP. Valid independent and distinct transfer evidence grant 3 and 2 capped at 5 per competency. A full pilot learner earned 10 XP. The ledger supports 5/10/10 for independently eligible module/course/project milestones. The real pilot does not certify those milestones.
- The existing V1 lessons and pinned progress remain readable. V2 uses a semantic outline as its Journey renderer. V1 retains its 3D mode and fallback.

[Traceability](PHASE_2B4_4_1C_REQUIREMENTS_TRACEABILITY.md) · [Architecture](PHASE_2B4_4_1C_LEARNING_ENGINE_V2_ADR.md) · [Vertical slice](PHASE_2B4_4_1C_VERTICAL_SLICE_REPORT.md) · [UI design](PHASE_2B4_4_1C_LEARNING_UI_DESIGN_SPEC.md)

## Verification and disposition

Forty-two independent checks passed across authoring (19), V2 assessment (3), reset/repair/erasure (3), existing XP (7), existing Learning persistence (6), existing Learning Rules (2), and Chrome with V2 enabled and disabled (2). Parent wrappers and repeated runs are excluded. App and E2E type checks, Functions type check and compile, scoped ESLint, headed and headless demo smoke, and the staged production build also passed. The headed smoke opened the authenticated V2 catalog at zero XP, closed its owned stack and passed the post-shutdown preflight with 5,142 MiB available. The build rejected emulator mode, excluded the pilot runtime and kept both evaluator markers outside 775 application assets.

| Workstream | Local disposition |
| --- | --- |
| Learning Engine V2 | GO for the verified structured pilot |
| Curriculum authoring | GO for local CLI validation and preview |
| Vertical slice | GO for authoritative structured CSS reasoning |
| Mastery Engine | GO for the two competencies |
| XP Policy 2 | GO for ordinary competencies. Milestone activation awaits qualifying curriculum. |
| Synthetic Clean XP Reset | GO on disposable fixture owners |
| Learning UI redesign | GO for the exercised local pilot |
| Local security | GO for the exercised local threat boundary |
| Performance | PARTIAL. Browser visibility observations are single-session measurements. |
| Founder acceptance | PENDING |
| Managed execution and full curriculum expansion | NOT AUTHORIZED |
| Production XP reset | NOT AUTHORIZED |
| Production deployment | NO-GO |

The reset removed 61 synthetic Policy 1 event records, one balance, one week and two private checkpoints. A genuine V1 result, receipt, enrollment and profile were compared before and after. A stale receipt replay preserved the grade and issued no XP. The repair test rebuilt lifetime and weekly totals from 751 events, including an award during paging, and verified that intermediate totals stayed private. The erasure test retained legacy reward suppression through a changed account generation.

Authenticated Chrome checked both lessons, locked-prerequisite behavior, private-source denial, criterion-level recovery, XP grants and persisted mastery. The gate-off case opened the legacy catalog and Journey. Browser sizes covered 320 to 1920 px, with a narrow Uzbek dark-theme capture and keyboard tabs. Axe reported zero violations in its scoped Workspace scan. Native device and assistive-technology validation remain open. The public/private rendering boundary does not certify arbitrary layout or keyboard behavior in learner-submitted work.

[Reset](PHASE_2B4_4_1C_CLEAN_XP_RESET_REPORT.md) · [Repair](PHASE_2B4_4_1C_XP_REPAIR_REPORT.md) · [Browser](PHASE_2B4_4_1C_E2E_QA_REPORT.md) · [Visual evidence](PHASE_2B4_4_1C_VISUAL_QA_REPORT.md) · [Performance](PHASE_2B4_4_1C_PERFORMANCE_REPORT.md)

## Safety and handoff

Verification uses project `demo-peerswap-chat-ui`, database `(default)`, region `us-central1` and loopback Auth, Firestore and Functions on 9197, 8187 and 5187. Google Chrome uses isolated Playwright contexts on Windows. Rules deny direct access to V2 assessment, XP and private maintenance collections. No indexes or dependencies were added. External execution, production Firebase, Demo Day data, PeerPoints and unrelated features were untouched. No deployment, Git commit, push or branch switch occurred.

Run the V2 demo with the documented local flag. Remove the flag and restart for visual rollback. A persisted synthetic reward fence prevents legacy XP recreation. The original curriculum has no content or release changes. [Demo Runbook](../LEARNING_DEMO_RUNBOOK.md) · [Rollback](PHASE_2B4_4_1C_ROLLBACK_RUNBOOK.md) · [Next phase](PHASE_2B4_4_1C_NEXT_PHASE_HANDOFF.md)

## Founder review

- In the pilot Journey, verify that the first competency is intelligible and that the locked toolbar lesson explains what to master first.
- In both languages, review theory, the worked example, the guided edit, ordinary checks, practical repair and the independent transfer. Compare a missed critical criterion with a trusted success and mastery.
- Confirm zero XP at the start, zero for quiz and review work, and at most five for the two evidence stages of one competency. Check the owner-only Profile balance.
- Compare desktop and mobile, light and dark, keyboard navigation, visual feedback and the sound toggle. Native mobile, screen reader use and audible quality remain manual validation items.
- Open the local reviewer preview and the before-and-after gallery. The preview does not make Firebase requests. [Reviewer guide](PHASE_2B4_4_1C_AUTHORING_FOUNDATION_REPORT.md) · [Comparison](evidence/compare.html)

## Exact phase files

The final Git inventory retained all 1,874 existing status entries and added 68. In-place phase edits to pre-existing paths are included below.

~~~text
docs/LEARNING_DEMO_RUNBOOK.md
docs/phase2b4_4_1c/evidence/00-v1-catalog.png
docs/phase2b4_4_1c/evidence/00-v1-journey.png
docs/phase2b4_4_1c/evidence/01-v2-catalog.png
docs/phase2b4_4_1c/evidence/02-v2-overview.png
docs/phase2b4_4_1c/evidence/03-v2-journey.png
docs/phase2b4_4_1c/evidence/04-v2-theory.png
docs/phase2b4_4_1c/evidence/05-v2-guided.png
docs/phase2b4_4_1c/evidence/06-v2-correction.png
docs/phase2b4_4_1c/evidence/07-v2-practical.png
docs/phase2b4_4_1c/evidence/08-v2-mastery.png
docs/phase2b4_4_1c/evidence/09-v2-mobile-dark-uz.png
docs/phase2b4_4_1c/evidence/10-v2-profile.png
docs/phase2b4_4_1c/evidence/11-v2-locked.png
docs/phase2b4_4_1c/evidence/12-v2-transfer.png
docs/phase2b4_4_1c/evidence/13-v2-reference.png
docs/phase2b4_4_1c/evidence/14-v2-submissions.png
docs/phase2b4_4_1c/evidence/15-v2-review.png
docs/phase2b4_4_1c/evidence/16-v2-correct.png
docs/phase2b4_4_1c/evidence/17-v2-critical.png
docs/phase2b4_4_1c/evidence/chrome-containment.json
docs/phase2b4_4_1c/evidence/compare.html
docs/phase2b4_4_1c/evidence/iteration-1-heading.png
docs/phase2b4_4_1c/evidence/iteration-2-criterion.png
docs/phase2b4_4_1c/evidence/learning-v2-browser-timings.json
docs/phase2b4_4_1c/evidence/legacy-catalog-timing.json
docs/phase2b4_4_1c/evidence/loopback-ownership.json
docs/phase2b4_4_1c/evidence/reviewer-preview-uz.json
docs/phase2b4_4_1c/evidence/test-summary.json
docs/phase2b4_4_1c/PHASE_2B4_4_1C_ACCESSIBILITY_REPORT.md
docs/phase2b4_4_1c/PHASE_2B4_4_1C_AUTHORING_FOUNDATION_REPORT.md
docs/phase2b4_4_1c/PHASE_2B4_4_1C_BASELINE_AUDIT.md
docs/phase2b4_4_1c/PHASE_2B4_4_1C_CLEAN_XP_RESET_REPORT.md
docs/phase2b4_4_1c/PHASE_2B4_4_1C_CURRICULUM_SCHEMA.md
docs/phase2b4_4_1c/PHASE_2B4_4_1C_E2E_QA_REPORT.md
docs/phase2b4_4_1c/PHASE_2B4_4_1C_FINAL_REPORT.md
docs/phase2b4_4_1c/PHASE_2B4_4_1C_FOUNDER_DECISIONS.md
docs/phase2b4_4_1c/PHASE_2B4_4_1C_LEARNING_ENGINE_V2_ADR.md
docs/phase2b4_4_1c/PHASE_2B4_4_1C_LEARNING_UI_DESIGN_SPEC.md
docs/phase2b4_4_1c/PHASE_2B4_4_1C_MASTERY_ENGINE_REPORT.md
docs/phase2b4_4_1c/PHASE_2B4_4_1C_NEXT_PHASE_HANDOFF.md
docs/phase2b4_4_1c/PHASE_2B4_4_1C_PERFORMANCE_REPORT.md
docs/phase2b4_4_1c/PHASE_2B4_4_1C_REQUIREMENTS_TRACEABILITY.md
docs/phase2b4_4_1c/PHASE_2B4_4_1C_ROLLBACK_RUNBOOK.md
docs/phase2b4_4_1c/PHASE_2B4_4_1C_SECURITY_REGRESSION_REPORT.md
docs/phase2b4_4_1c/PHASE_2B4_4_1C_VERTICAL_SLICE_REPORT.md
docs/phase2b4_4_1c/PHASE_2B4_4_1C_VISUAL_QA_REPORT.md
docs/phase2b4_4_1c/PHASE_2B4_4_1C_XP_POLICY_2_REPORT.md
docs/phase2b4_4_1c/PHASE_2B4_4_1C_XP_REPAIR_REPORT.md
e2e/learning-v2.browser.mjs
firestore.rules
functions/src/index.ts
functions/src/learning/erase.ts
functions/src/learning/service.ts
functions/src/learning/v2-callables.ts
functions/src/learning/v2-pilot.ts
functions/src/learning/v2-service.ts
functions/src/learning/xp-v2-maintenance.ts
functions/src/learning/xp-v2.ts
scripts/check-learning-private-artifacts.mjs
scripts/learning-demo/launch.mjs
scripts/learning-demo/runner.cjs
scripts/learning-demo/session.mjs
scripts/learning-v2/author.mjs
scripts/learning-v2/pilot-source.mjs
scripts/learning-v2/private/pilot-rubrics.mjs
scripts/learning-v2/private/release-lock.json
scripts/learning-v2/validate.mjs
src/features/learning/LearningShell.tsx
src/features/learning/persistence/api.ts
src/features/learning/preview.ts
src/features/learning/v2/Balance.tsx
src/features/learning/v2/client.ts
src/features/learning/v2/LearningV2.tsx
src/features/learning/v2/pilot.json
src/features/learning/v2/v2.css
src/features/learning/v2/WorkspaceV2.tsx
src/routes/learn.catalog.tsx
src/routes/learn.courses.$courseId.index.tsx
src/routes/learn.courses.$courseId.lessons.$lessonId.tsx
src/routes/learn.index.tsx
src/routes/learn.paths.$pathId.tsx
src/routes/profile.tsx
test/learning-emulator-fixture.mjs
test/learning-v2-authoring.unit.test.mjs
test/learning-v2.http.mjs
test/learning-xp-v2.http.mjs
vite.config.ts
~~~

