# Universal Journey and Trusted Grading — recommendations

## Universal Journey: how other courses adopt the structure

The course model in `src/features/learning/content/course/types.ts` has no Python-specific fields:

| Type | Purpose | Language-specific? |
|---|---|---|
| `Course { id, language, modules }` | One study course | `language` only selects the runner and highlighter |
| `CourseModule { id, title, goal, lessons }` | A Journey unit | no |
| `CourseLesson` | Learn (objective, explanation, example, `exampleOutput`, `mistake`, summary), `requires`, `practice`, `transfer`, `challenge`, `project` | no |
| `PracticeItem` | predict / complete / repair / choose with two hints and feedback | no |
| `Challenge { brief, criteria, starter, cases, hints, solution }` | Independent task with formative tests | `cases` assume a stdin→stdout runner |
| `Project { goal, milestones, improvements }` | Mini-project framing | no |

Adoption path per course (no migration was done in this task):

1. **C++** — same shape. Needs a qualified sandboxed C++ runner (for example a WASM toolchain) behind
   the same `createRunnerSession` contract before `challenge` can be enabled; until then ship
   `practice`/`transfer` only (`challenge` is optional in the type).
2. **HTML/CSS** — replace stdin/stdout `cases` with DOM assertions run inside the existing sandboxed
   iframe (opaque origin, `connect-src 'none'`). Add a `kind: "dom"` case variant rather than a new
   lesson type.
3. **SQL** — SQLite-in-WASM in the same sandbox; cases become `{ setup, query, expectedRows }`.
4. **Design / Ingliz tili / non-code courses** — use Learn + `practice`/`transfer` + `project` with
   milestones; omit `challenge`.

Shared pieces that already work for any course: Journey rendering from `modules`, prerequisite
validation (unit test pattern in `test/python-curriculum.unit.test.mjs`), bilingual completeness
checks, local practised-id progress and Resume. Keep course ids and lesson ids stable; append
lessons rather than renaming ids, so local progress stays valid.

## Trusted Grading: recommended next steps (not activated)

Browser results are client-reported and must stay formative. To award verified mastery for coding:

1. **Server-side execution** in an isolated, resource-limited worker (no network, CPU/memory/time
   limits, ephemeral filesystem). This requires the runner qualification gates (A–D) to pass for the
   server environment and a separate founder decision; no paid or external provider was connected.
2. **Hidden tests** stored server-side only, in addition to the public tests shown to learners.
   Grade by behaviour (stdout plus function checks), never by source matching.
3. **Receipts** issued only by the server after its own run, tied to release id, lesson id, test-set
   version and code hash; the client never mints or edits them. XP/gems keep their existing
   server-owned policies; Python earns nothing until execution is qualified.
4. **Abuse limits**: per-user rate limits and size caps, and audit logs, before any reward is
   attached.
