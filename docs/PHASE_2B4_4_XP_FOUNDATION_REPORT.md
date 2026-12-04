# PeerSwap Learning XP Foundation

Phase 2B.4.4 · Local Windows emulator pilot

Learning XP is issued by the signed assessment transaction. An eligible learner earns assessment, lesson, module and course XP once using audited curriculum identities. The verified success result and authoritative enrollment remain the sources of learning progress. Learning, the immersive header and the owner’s Profile display confirmed lifetime XP. The quiz presents a small local reward, and the existing completion dialog shows the actual reward components and an original amber token. The first-attempt and difficulty bonuses follow the current phase brief.

| Area | Implementation |
| --- | --- |
| Assessment and milestones | Server grading, enrollment transition, deterministic event checks and atomic writes |
| Ledger and totals | Private append-only events, derived lifetime total and nondestructive Monday UTC weekly totals |
| History | Explicit one-enrollment batches, resumable checkpoint, lifetime-only award and bounded repair |
| Privacy | Eligible owner callable, all direct XP client access denied, existing Learning data erasure, independent PeerPoints separation |
| UX | Confirmed XP chips, subtle local reward animation, premium completion, responsive English and Uzbek copy, existing mute |
| Rollout | Local demo opt-in and exact emulator activation boundary, no expanded feature scope |

The existing 3D Journey and its fallback, Workspace, lesson inventory, assessment protection, resume and chat consent remain in their owning implementations. The XP layer adds no dependency, public rankings or PeerPoints integration. Difficulty is from released course metadata because the published lesson records do not define independent difficulty.

## Verification and evidence

- [Architecture, approved reward values and release mapping](PHASE_2B4_4_XP_ARCHITECTURE_ADR.md)
- [Reconciliation, evidence limits and migration prerequisites](PHASE_2B4_4_XP_RECONCILIATION_REPORT.md)
- [Security, regression counts and production gate checks](PHASE_2B4_4_XP_SECURITY_REGRESSION_REPORT.md)
- [Controlled timings, bundle and Firestore costs](PHASE_2B4_4_XP_PERFORMANCE_COST_REPORT.md)
- [Visual QA and comparison gallery](PHASE_2B4_4_XP_VISUAL_QA_REPORT.md)
- [Local launch, verification, reconciliation and rollback](LEARNING_DEMO_RUNBOOK.md)

The Windows host ran the existing Node launcher, isolated Google Chrome 158 contexts and disposable loopback Firebase emulators. The qualified project was `demo-peerswap-chat-ui`, database `(default)` and region `us-central1`. No Windows Sandbox or virtual machine was used. All 1,726 working-tree status entries recorded before the task were present at the final comparison.

**Local GO for the Phase 2B.4.4 pilot.** The verification recorded 76 independent passes. Remote deployment remains blocked, and product acceptance still needs the founder’s visual review.

| Workstream | Readiness |
| --- | --- |
| XP reward policy | PASS |
| Verified assessment rewards | PASS |
| Perfect-answer bonus | PASS |
| Difficulty bonus | PASS across trusted published beginner data and synthetic higher-difficulty inputs |
| Lesson completion rewards | PASS |
| Module and course rewards | PASS across reviewed release mappings |
| Ledger integrity | PASS |
| Lifetime aggregate | PASS |
| Weekly aggregate | PASS |
| Historical reconciliation | PASS within the bounded evidence policy |
| Concurrency and idempotency | PASS |
| Firestore authorization | PASS |
| Account erasure | PASS |
| PeerPoints separation | PASS |
| Learning XP UI | PASS |
| Workspace XP UI | PASS |
| Profile XP UI | PASS |
| Reward animation | PASS, including reduced motion |
| Premium completion experience | PASS in local Chrome |
| Performance | PASS for controlled local measurements |
| Local demo | PASS for preflight, headed launch, smoke and verification |
| Local security | PASS in the disposable harness |
| Founder visual approval | NOT TESTED |
| Remote deployment | BLOCKED pending explicit authorization |

## Files changed

- Functions integration in `functions/src/index.ts` and `functions/src/learning/{environment,callables,service,erase}.ts`.
- XP policy, structure and persistence in `functions/src/learning/{xp-policy,xp-curriculum,xp-ledger,xp-learning}.ts`.
- Private Firestore Rules in `firestore.rules`. No new index required.
- Frontend integration in `src/features/learning/{preview.ts,LearningShell.tsx,persistence/api.ts,persistence/ProgressPanels.tsx,workspace/ImmersiveLesson.tsx}`, `src/routes/profile.tsx` and `src/lib/i18n/locales/{en,uz}.json`.
- XP display and styling in `src/features/learning/xp/{LearningXp.tsx,learning-xp.css}`.
- Demo integration in `scripts/learning-demo/{launch.mjs,runner.cjs,session.mjs}`.
- Verification in `test/{learning-emulator-fixture,learning-xp-fixture,learning-xp-policy.unit.test,learning-xp.http,learning-xp-performance.http}.mjs`, `e2e/learning-xp.browser.mjs`, `e2e/fixtures/learning-xp-token.tsx`, and a bounded breakpoint wait in `e2e/learning-journey-3d.browser.mjs`.
- Six reports, the existing Learning Demo Runbook and `docs/evidence/phase2b4_4/`.

## Decisions and limits

Policy 1 adopts the brief’s numerical defaults, private Monday UTC weeks and lifetime-only history. Implementation choices include recording difficulty and perfect XP as components of their existing event, excluding four legacy milestones whose conditions differ from the expanded releases, and using a CSS token with the existing correct-answer cue and mute control. Physical devices, assistive technology and audible playback require separate review. All ten currently released verified courses are beginner. Future releases need a reviewed identity mapping before they earn XP.

Rules and Functions source changed locally. The work added zero dependencies and indexes. Verification used disposable synthetic data. Production Firebase was untouched, production XP and reconciliation were never run, and no existing user progress, immutable releases or PeerPoints code or data was modified. There were no Git commits, pushes or deployments. Levels and Achievements are the next planned phase and require separate approval.
