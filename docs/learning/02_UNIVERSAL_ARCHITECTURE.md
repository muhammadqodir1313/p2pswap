# 02 · Universal architecture

## Boundaries

| Component | Responsibility | Repository fit |
| --- | --- | --- |
| Learning catalog | Locale-aware projections, categories, course cards, search/filters and optional path grouping | Feature modules inside React/TanStack Start. Static reviewed manifests in Phase 2. |
| Content domain | Immutable releases, typed blocks and referenced activities | Checked-in TypeScript/JSON and validation with root tooling. Public loader accepts only public DTOs. |
| Lesson renderer | Typed registry, block-level presentation and validated navigation | Existing AppShell, app tokens and small type-specific React renderers. |
| Learning service | Owner enrollment, grading, attempts, idempotency and completion | Existing Firebase Auth and v2 callable pattern. Firestore remains the durable store. |
| Code execution | Queue, isolated compiler/runtime and trusted verdict | Dedicated service in an isolated environment with no direct browser, chat or Firestore access. |
| Partner handoff | Lesson skill → existing directory → existing chat selection | Existing discovery and chat components plus explicit local draft. |

## Relationships

```text
Category --< CourseCategory >-- Course
PathRelease --< ordered CourseRelease references
CourseRelease -> ordered OutlineNode tree -> stable Lesson + pinned revision
LessonRevision -> ordered Block -> optional ActivityVersion reference
ActivityVersion -> public prompt + private evaluator configuration
Learner -> Enrollment (course release) -> ActivityResult + Attempt
Learner -> optional PathSelection -> PathRelease
```

Categories are independent tags. A course may appear in multiple categories and paths and may be taken alone. Sections and chapters are optional outline nodes. Lessons may sit at course or section level. Fixed recommendation order and prerequisites are distinct; start with advisory prerequisites and avoid hiding content. Stable IDs are opaque and locale-independent. Releases pin exact referenced versions and stage related publication atomically. Lesson and result identity includes course release and activity version where appropriate.

## Data and query boundaries

Phase 2 serves a small catalog via static public DTOs and splits lesson modules by route. A future trusted publisher can project equivalent summary/detail documents, then define Firestore indexes based on real access patterns. Early search uses locale-normalized title/summary and stable metadata inside the bounded published catalog. Firestore indexing supports exact facets and bounded lists, while full-text search at scale needs a separately justified design. Avoid fetching full lessons for a catalog list.

The following are proposed Firestore locations for Phase 4. Use only the types needed by approved features. Public content and private assessment keys can remain separate build artifacts initially.

| Document under profiles/{uid} | Fields or policy |
| --- | --- |
| `learning_enrollments/{courseReleaseId}` | Release identity, curriculum size and resolved-order cursor, timestamps, summary counts. Owner read. Server write. |
| `learning_enrollments/{courseReleaseId}/results/{activityId}` | Immutable activity revision reference, strongest valid outcome and first satisfying attempt. Server writes monotonic completion once per requirement. Owner read. |
| `learning_attempts/{receiptId}` | Server-only full receipt with digest, scope and outcome, optionally a separately sanitized owner history projection if needed. Keep answers only when justified and expire according to policy. |
| `learning_path_selections/{pathReleaseId}` | Optional saved path selection and selected timestamp. Course outcomes remain shared across paths that pin the same release. Add only when path start/continue requires persistence. |
| `learning_limits/{bucketId}` | Server-only bounded quota state. |

Path completion is derived from the required activities of its exact course releases. A shared course pointing to the same release need not be taken twice. IDs permit bounded direct reads. Compute aggregate read models only when measured read costs justify them. Use a deterministic dashboard selection with latest activity, stable tie-break and explicit complete/empty distinction.

## Proposed integration contracts

- `startLearningCourse({courseReleaseId, operationId})` creates or reads the owner enrollment without reset. Optional path selection has its own operation and persists membership preferences only.
- `submitLearningAttempt({courseReleaseId, activityVersionId, operationId, answer})` validates the pinned activity, ownership and compatible answer. It returns a safe grade and acknowledged progress, with no raw grading material in the response.
- `getLearningProgress` is initially bounded owner reads using Firebase rules or a safe server projection when composing several courses. Distinguish denied, unavailable, absent and complete.
- `startExecution` and `getExecution` are owner-authenticated compiler broker operations for a later phase. Their contracts are in [07_COMPILER_ARCHITECTURE.md](07_COMPILER_ARCHITECTURE.md).
- Partner handoff passes an allowed skill ID and approved public lesson reference. Draft text stays in local state bound to UID and recipient until explicit submission using the appropriate existing chat action.

A separate learning gate can control an authorized preview without granting Firebase, chat or compiler permissions. The platform must handle independently unavailable services and cached public lessons. Proposed routes and boundaries appear in [08_UI_UX_PLAN.md](08_UI_UX_PLAN.md).
