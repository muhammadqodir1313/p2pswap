# PeerSwap learning layer: implementation brief

Date: 2026-11-21. Input: `recon.md`, `features.csv`. Status: proposed architecture only. No application code, rules, migration or deployment is changed.

## Product decision

Ship one original Uzbek learning path with short lessons, deterministic quizzes, authored hints, resume progress and an explicit partner-chat handoff. A learner can practice while waiting for a partner. Session scheduling, attendance, settlement and PeerPoints remain governed by their existing feature flags and server contracts.

The six-lesson sample in `uzbek-adaptation.md` is a curriculum brief. Start implementation with two fully authored and reviewed lessons before expanding it. A real C++ compiler, open-ended automatic grading and AI are separate later milestones.

## Stack and integration points

Keep React 19, TypeScript, Vite/TanStack Router, React Query, i18next and Firebase Auth/Firestore/Functions already present in `package.json`. Do not add another database or framework. Existing Supabase/Drizzle artifacts are not grounds to introduce a second learning backend.

| Area | Proposed integration | Reason |
| --- | --- | --- |
| Continue card | `src/components/PersonalDashboard.tsx` | This is selected by the active chat-first dashboard branch |
| Routes | New `/learn`, `/learn/$pathId`, `/learn/$pathId/$lessonId` | Stable IDs; existing routes stay intact |
| UI copy | New `learning` namespace in `src/lib/i18n/locales/uz.json` | Existing translation machinery; Uzbek default |
| Content | New versioned, original content module under `src/content/learning/` | Reviewable authored content; no external content dependency |
| Client data adapter | New `src/lib/learning.ts` | Isolate progress reads and mutations |
| Partner discovery | `src/lib/discovery.ts` and existing directory adapter | Keep real eligibility, language, proficiency and block logic |
| Chat action | `src/components/chat/directory.tsx`, `src/lib/chat-entry.ts` | Existing request/acceptance/access states remain authoritative |
| Styles | Existing app tokens and UI primitives | Dark navigation, light workspace, selective lime actions |

All new paths/module names above are proposals. No installation command or third-party component API has been selected. During UI implementation, inspect the active page first, assess the component sources in AGENTS.md, read chosen official docs and licenses, and install only necessary dependencies. This research creates no UI requiring a new component library.

## Proposed screens and flows

| Screen | Main content | Required states |
| --- | --- | --- |
| P01 Path catalog | Goal, level, outcome, available lesson count | Loading, empty, unavailable, error/retry |
| P02 Learning outline | Sections and lessons, real completion, next action | New learner, partial, completed, content version changed |
| P03 Lesson | Explanation, accessible question, hint, feedback | Unanswered, checking, incorrect, correct, save pending/failed/saved |
| P04 Continue card | Current path and next unfinished activity | No path, resume, completed, progress unavailable |
| Existing partner/chat surfaces | Eligible profiles, optional contextual draft | No matches, blocked, request pending, accepted conversation, service unavailable |

F-P1: P01 → P02 → P03 → submit → feedback → save → next lesson. Server-validated result is the completion authority; optimistic UI must not claim a saved result before acknowledgment.

F-P2: P04 → first unfinished P03. One activation from dashboard; preserve draft answer while retrying a failed save.

F-P3: P03 → discover eligible partner → existing request/chat flow → user reviews and sends draft. Carry only path ID, lesson ID and optional user-selected text. No automatic messages, private chat export or bypass of blocked/pending states. If the chat service is unavailable, keep self-study accessible and show the actual service state.

F-P4: Change path or content version → retain prior version's result → show migration explanation or new lessons. Do not silently discard completion history.

## Proposed Firestore model

These are PeerSwap design choices, not an inferred Coddy implementation. No SQL migration is appropriate for this Firebase slice. Seven persisted document types are proposed:

| Document | Minimum fields | Read / write policy |
| --- | --- | --- |
| `learning_paths/{pathId}` | titleUz, skillId, version, status, orderedLessonIds, updatedAt | Published content readable; trusted publishing only |
| `learning_lessons/{lessonVersionId}` | pathId, lessonId, version, explanationUz, publicQuestion, hintIds, required | Published content readable; trusted publishing only |
| `learning_answer_keys/{lessonVersionId}` | gradingType, answerKey, rubricVersion | Server-only, never sent with learner content |
| `profiles/{uid}/learning_progress/{pathVersionId}` | ownerUid, pathId, version, completedRequiredIds, nextLessonId, updatedAt | Owner reads; server writes |
| `profiles/{uid}/learning_attempts/{attemptId}` | ownerUid, lessonVersionId, answer, outcome, assisted, createdAt, idempotencyKey | Owner reads; validated server writes |
| `profiles/{uid}/learning_events/{eventId}` | ownerUid, lessonVersionId, type, qualifyingDay, createdAt | Owner reads; server writes; one qualifying completion per activity/version |
| `profiles/{uid}/learning_operations/{operationId}` | ownerUid, inputDigest, result, createdAt | Server-only idempotency record |

For the first prototype, public content may be checked-in modules instead of Firestore content documents. Answer keys must remain server-only for any assessed completion. A client-only quiz can be an explicitly labeled practice preview, but cannot award verified progress.

Use Firebase timestamps for UTC instants. Set document IDs deterministically for progress and deduplication. Path IDs and canonical skill IDs are stable; translated labels never serve as identifiers. Introduce an explicit mapping from existing free-text skill labels, including spelling/apostrophe variants, with a safe unknown fallback. Do not migrate existing profile values silently.

Ownership is rooted in authenticated UID; ignore client-supplied owner fields. Owner account removal must delete these subcollections through the trusted account-deletion workflow; deleting a parent Firestore document alone does not delete descendants. Set attempt/event retention deliberately before launch. Aggregate summaries must be rebuildable from validated events. Public portfolio/credential sharing requires a separate opt-in model later.

Queries: direct progress lookup by path version; owner attempts ordered by createdAt with bounded pagination; published paths filtered by status/skillId only if Firestore content is selected. Add only indexes required by these actual queries. Default-deny existing rules mean none of these paths is currently authorized merely because it appears here.

## Proposed service contract

These are new authenticated operations to implement, not existing exports or HTTP endpoints:

| Operation | Caller / input | Output | Flow |
| --- | --- | --- | --- |
| `startLearningPath` | Signed-in learner; pathId/version, idempotencyKey | Owner progress; does not reset existing progress | F-P1 |
| `submitLearningAttempt` | Signed-in learner; lessonVersionId, bounded answer, idempotencyKey | Attempt outcome, authored explanation, acknowledged progress | F-P1 |
| `getLearningProgress` | Owner; pathId/version | Saved progress or explicit not-started | F-P2 |

Public published content can be read without these operations. Existing directory/chat services handle F-P3; no new send-message endpoint is proposed. No webhook, billing event, reminder job or external AI request is needed for the first slice.

For a valid graded attempt, atomically record result, update progress and create a qualifying event only on the first pass. Duplicate operation IDs with identical inputs return the original response; reuse with changed inputs is rejected. Failed, repeated and assisted attempts remain distinguishable. Assistance does not prevent learning access. Do not infer completion from page views, elapsed animation or a client flag.

## Progress and habit logic

- Completion percentage = completed required activities / required activities in the selected immutable path version. Optional activities do not distort the denominator.
- Resume selects the first unfinished required activity; completing the path shows a completion state, not a nonexistent lesson link.
- The initial content can recommend order without hard locks. Strict prerequisites must name the missing requirement and allow review of earlier material.
- First release shows completion only. Later XP is a separate, non-spendable ledger with no relation to PeerPoints, weekly lesson allowances or subscription settlement.
- Later habit days use server-derived `Asia/Tashkent` calendar dates, with the timezone visible. Count a validated practice event once per day. Choose timezone-change behavior before supporting user-selected zones; do not blindly copy Coddy's grace-period policy.
- Start habit design with “Haftasiga 3 kun mashq” as an adjustable suggestion. Measure usefulness before introducing streak protection or competition.

## Hard parts and boundaries

**C++ execution:** a quiz engine is not a compiler. Real user code needs a separate isolated execution service with CPU/time/memory/output limits, no network, ephemeral storage, queue controls and an explicit compiler version. Never execute learner code in Firebase Functions' application process. Until a suitable service is evaluated, use output-prediction quizzes and honestly labeled peer-reviewed work.

**AI:** authored hints first. Later help may receive the current task and learner-selected answer/error only, with disclosure, retention controls, per-user limits and Uzbek teaching evaluation. It should ask guiding questions before providing full solutions. No private conversations or profile data are silently added to prompts. AI output is not an assessment authority.

**Race conditions:** concurrent tabs and retry after timeout must not duplicate completion or rewards. Keep per-user query keys, clear cached progress on account change, validate immutable content versions and bound payloads/rates.

**Offline:** preserve a local draft if possible, clearly indicate unsaved state, and require server acknowledgment for assessed results. Cross-device persistence is not promised by localStorage.

**Credentials:** a completed path may later produce a completion record with assessment scope and issuer. A self-reported task or peer comment does not establish accredited expertise or automatically change offered proficiency.

## Build order and acceptance criteria

1. **Thin learning slice:** two reviewed Uzbek lessons, P02/P03, deterministic quiz feedback and authored hints. Use synthetic fixtures before enabling persistent progress. Verify every success/error/disabled/loading state and no key leakage to client output.
2. **Real owner progress:** authenticated operations and explicit Firestore rules. Verify owner/non-owner/unauthenticated access, tampered answers/versions, duplicate requests and concurrent completion. Add P04 resume and truthful save recovery. No PeerPoints mutations.
3. **Partner handoff:** canonical skill mapping and existing directory/chat entry. Verify self/demo/inactive/blocked exclusions, pending requests, unavailable service and editable draft; sending always requires the user's action.
4. **Expand original curriculum:** finish the six-lesson path after learner/teacher review, then add design or language tasks with rubric-based feedback.
5. **Optional extensions:** habit goals, separate XP, private project evidence; then evaluate compiler service, AI and completion records independently.

Before releasing UI changes, check 390px phone, tablet and desktop layouts; keyboard-only completion including focus after feedback; screen-reader status announcements; reduced motion; text contrast; and the production build. Run existing relevant discovery/chat regressions for milestone 3. Test new server permissions and grading because they protect consequential persisted results; do not add tests that merely mirror static copy.

Success metrics to instrument later: first practice completed, return to a saved lesson, eligible partner request initiated from a lesson, accepted conversations and useful feedback. Compare against a baseline before claiming retention improvement. Do not track raw answers/chat contents as analytics. No invented conversion targets or usage totals.

## Investigation verification

Public syllabus expansion and guest lesson/quiz entry were observed. No quiz answer was submitted; grading, saved progress, audio playback, AI and authenticated account states are unverified. Existing PeerSwap product mode, active dashboard, discovery/chat state logic and i18n were inspected from source. This is not a signed-in production audit.

Only new research files under `replica/coddy-uz/` were authored. No application dependencies, source, security rules or backend behavior were changed. Application tests/build were not run because this deliverable changes documentation only; the checks above are requirements for a future implementation.
