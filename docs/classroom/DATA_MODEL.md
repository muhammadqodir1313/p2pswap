# Classroom — Firestore data model, callables and Rules

Principles, matching Learning V2 and chat:
- **Every Classroom collection is backend-owned:** `allow read, write: if false`. All reads and writes go through callables, which return **role-scoped projections**. This avoids complex membership `get()` chains in Rules and keeps one authorization point. Trade-off: no realtime listeners in v1, so the UI refetches. A later step may open narrow owner reads, for example the student's own index, after a Rules review.
- Every document has `schemaVersion: 1`. Callable inputs are validated with explicit size limits. Idempotency comes from client operation ids (the `chat_operations` pattern).
- Flags: client `VITE_CLASSROOM`, server `PEERSWAP_CLASSROOM`. Emulator-only until a separate decision, like the gems gate (exact emulator project check).
- Nothing is written to `profiles/{uid}` top-level fields (public to signed-in users), XP, gems, PeerPoints or mastery.

## Collections

```
classrooms/{classId}                              group
  members/{uid}                                   membership (role, state, display name)
  assignments/{assignmentId}                      assignment
  submissions/{assignmentId}__{uid}               one per student per assignment
    versions/{n}                                  immutable turned-in snapshots
    comments/{commentId}                          private teacher↔student thread
  drafts/{assignmentId}__{uid}                    student-only working copy
  announcements/{announcementId}                  phase 4
  invites/{tokenHash}                             co-teacher invites, phase 4
  files/{fileId}                                  file metadata and binding, phase 5
  file_blobs/{fileId}_{n}                         900 KB byte chunks, phase 5
  attendance/{YYYY-MM-DD}                         one lesson day's marks, phase 7
  audit/{eventId}                                 append-only log
  stats/summary                                   server-maintained counters for the dashboard
classroom_codes/{code}                            code → classId lookup
classroom_teachers/{uid}                          teacher eligibility (decision D1)
classroom_reports/{reportId}                      reports to moderators, phase 5
classroom_guard/{uid}                             class-only protection: groups and allowed teachers, phase 6
profiles/{uid}/classroom_index/{classId}          "my groups" list (role, state, title snapshot)
profiles/{uid}/classroom_limits/{bucket}          rate-limit windows
profiles/{uid}/classroom_operations/{opId}        idempotency receipts
profiles/{uid}/classroom_private/age              declared birth year (D4), backend-only
```

### `classrooms/{classId}`
| Field | Type | Notes |
| --- | --- | --- |
| `schemaVersion` | 1 | |
| `ownerUid` | string | Immutable, except through an admin transfer (not in v1) |
| `title` | string 3–80 | |
| `subject`, `level` | string ≤ 60 | `level`: enum `beginner \| intermediate \| advanced \| university` |
| `description` | string ≤ 500 | |
| `state` | `active \| archived \| frozen \| deleting` | `frozen` is set by an admin. `deleting` carries `purgeAfter` |
| `joinPolicy` | `open \| approval \| closed` | |
| `code` | string | The current code; returned only to teachers |
| `codeVersion` | int | Bumps on rotation |
| `codeExpiresAt` | timestamp \| null | Phase 4 |
| `settings` | map | `rosterVisibleToStudents` (false), `classOnlyMode` (phase 5), `defaultAllowLate` (true), `defaultMaxResubmissions` (3) |
| `limits` | map | A snapshot of plan limits at write time: `maxStudents`, `maxCoTeachers` |
| `counts` | map | `students`, `pending`, `coTeachers`, `assignments`. Updated in the same transaction |
| `createdAt`, `updatedAt`, `archivedAt`, `purgeAfter` | timestamp | |

### `members/{uid}`
`role: owner | coteacher | student` · `state: pending | active | removed | left` · `displayName` (1–40, class-scoped, never copied to the profile) · `joinedAt`, `approvedAt`, `endedAt`, `endedBy` · `joinCodeVersion`.

### `assignments/{assignmentId}`
| Field | Notes |
| --- | --- |
| `kind` | `learning_lesson \| practical_task` |
| `title` (≤ 120), `instructions` (≤ 8,000; a restricted markdown subset, sanitized on render) | |
| `learningRef` | `{ courseId, lessonId, contentVersion }`, validated against the server-side Learning registry. Only for `learning_lesson` |
| `practical` | `{ language: python\|html\|css\|sql\|javascript\|text, starterCode ≤ 20 KB }` |
| `audience` | `{ mode: all\|selected, uids: string[] ≤ 150 }` |
| `state` | `draft \| scheduled \| published \| closed` · `publishAt` |
| `dueAt`, `closeAt` | Optional. `closeAt ≥ dueAt` |
| `allowLate`, `maxResubmissions` (0–10) | |
| `grading` | Phase 4, decision D3: `{ mode: none\|done\|points, maxPoints ≤ 1000, rubric: [{id,label≤80,maxPoints}] ≤ 12 }` |
| `createdBy`, `createdAt`, `updatedAt`, `publishedAt` | |

### `submissions/{assignmentId}__{uid}`
`state: turned_in | returned | accepted` (`assigned` and `draft` are implicit) · `version` (int) · `turnedInAt` · `late` (bool, set server-side) · `resubmissions` · `reviewStartedAt` (blocks unsubmit) · `outcome` · `grade` (phase 4) · `rubricScores` (phase 4) · `reviewedBy`, `returnedAt`, `acceptedAt`.

`versions/{n}`: `text ≤ 20 KB` · `code ≤ 64 KB` · `language` · `link` (an https URL ≤ 500, shown as plain text plus a warning, never auto-fetched) · `sha256` · `createdAt`. These are **immutable**: never updated, only deleted by erasure.

`comments/{commentId}`: `authorUid`, `authorRole`, `body ≤ 2,000`, `createdAt`, `deletedAt` (soft; the author or owner can delete; the text is cleared).

### `drafts/{assignmentId}__{uid}`
The same content fields as a version, plus `updatedAt`. Only the student, through callables. Teachers never see drafts. Deleted on turn-in.

### `classroom_codes/{code}`
`classId` · `codeVersion` · `active` · `expiresAt`. Codes use an **unambiguous alphabet** (`ABCDEFGHJKMNPQRSTUVWXYZ23456789`, 31 symbols) and are **8 characters** (31⁸ ≈ 8.5 × 10¹¹), generated with `crypto.randomInt` and created with a conflict check in a transaction. Rotation marks the old code `active: false` and keeps it for 30 days so that "this code was replaced" can be answered without revealing the new code.

### `classroom_teachers/{uid}` (decision D1)
`status: eligible | suspended` · `source: admin | self_declared` · `grantedBy` · `grantedAt` · `ownedGroups` (the D2 counter of active groups). Read only by the server. In phase 1 it is set by `classroomSetTeacher`, which needs the `admin` custom claim.

## Callables

Exported through one factory, like `chatCallable(...)` in `functions/src/index.ts`. Each one checks: authenticated, `PEERSWAP_CLASSROOM` on, exact emulator project (pilot), profile active, rate limit, then role and state inside a transaction.

| Callable | Caller | Effect |
| --- | --- | --- |
| `classroomCreate` | Eligible teacher | Creates the group, owner member, code, index entry and audit event. Enforces the group limit |
| `classroomUpdate` | Owner | Title, subject, level, description, settings, join policy |
| `classroomRotateCode` | Owner | New code, old one deactivated, audit event |
| `classroomArchive` / `classroomRestore` | Owner | `state` change |
| `classroomDelete` | Owner (fresh auth ≤ 5 min, like `learningErase`) | `state = deleting`, `purgeAfter = +30 d` |
| `classroomPreviewJoin` | Signed-in user | Code → `{ title, teacherDisplayName, joinPolicy }`, or a generic `not_found`. **Rate-limited** (10 failures per hour per uid, plus a global budget) |
| `classroomJoin` | Eligible student | Creates a pending or active member and an index entry. Enforces capacity. Idempotent |
| `classroomLeave` | Student | `state = left` |
| `classroomMemberAction` | Owner (co-teacher: approve or reject only) | `approve \| reject \| remove \| rename` |
| `classroomListMine` | Any | Index entries (≤ 50) |
| `classroomGet` | Member | Role-scoped projection: teachers get the roster, code and stats; students get the group and their own state |
| `assignmentSave` | Teacher | Create or update while `draft`/`scheduled`. Limited edits after publishing (instructions, dates) |
| `assignmentPublish` / `assignmentClose` / `assignmentDelete` | Teacher | Delete is a soft delete with a confirmation that names how many submissions will be hidden |
| `assignmentList` | Member | Teachers get all of them with counters. Students get published assignments for their audience with their own status |
| `submissionDraftSave` | Student | Upserts the draft (debounced, rate-limited 30/min) |
| `submissionTurnIn` | Student | Draft → immutable version, sets `late`, enforces `closeAt` and the resubmission limit |
| `submissionUnsubmit` | Student | Only while `turned_in` and `reviewStartedAt` is unset |
| `submissionGet` | The student, or a teacher | Versions and comments. Teachers get any student's; students get only their own |
| `reviewQueue` | Teacher | Turned-in work, paginated |
| `submissionReview` | Teacher | `start \| return \| accept \| reopen`, with optional grade and rubric (phase 4). A comment is required for `return` |
| `commentAdd` / `commentDelete` | The submission's student, or a teacher | Thread on one submission |
| `learningProgressForAssignment` | Teacher | Phase 3: reads Learning V2 enrollment and lesson state **only for active members and only for the assigned lesson**. Python results are formative |
| `announcementPost` / `announcementList` | Teacher / member | Phase 4 |
| `coTeacherInvite` / `coTeacherAccept` / `coTeacherRemove` | Owner / invitee | Phase 4. Hashed single-use token, expires in 7 days |
| `classroomExport` | Owner (Pro) | Phase 4. CSV generated server-side and returned inline (no Storage) |
| `adminClassroomFreeze` | Admin | Phase 5 |
| Scheduled `classroomPurge` | Server | Hard-deletes groups past `purgeAfter`, in batches (the `learningErase` batching pattern) |
| Scheduled `assignmentPublisher` | Server | Publishes `scheduled` assignments; phase 2 or 4 |

## Rules change (requires an authorizing task)

```
match /classrooms/{classId}/{document=**} { allow read, write: if false; }
match /classroom_codes/{code}           { allow read, write: if false; }
match /classroom_teachers/{uid}         { allow read, write: if false; }
// inside match /profiles/{userId}:
match /classroom_index/{classId}        { allow read, write: if false; }
match /classroom_limits/{bucket}        { allow read, write: if false; }
match /classroom_operations/{opId}      { allow read, write: if false; }
```
These are already covered by the global default-deny. They are listed **explicitly** (as the Learning collections are) so that a future broad rule cannot open them by accident. They need Rules emulator tests: owner, member, stranger and admin all denied, for both reads and writes.

## Phase 5 additions
- `classrooms/{id}`: `state` may be `deleting`, with `deletingFrom`, `deletedAt` and `purgeAfter` (+30 days); `frozenFrom` and `frozenAt` for a moderator freeze; `usage.bytes` for file storage.
- `files/{fileId}`: `ownerUid`, `purpose` (`submission | assignment | post`), `assignmentId`, `name`, `type`, `label`, `size`, `sha256`, `chunks`, `binding` (`staged | draft | version | assignment | post | deleted`), `target`, `stagedAt`. Content documents (`assignments`, `drafts`, `versions`, `posts`) hold `files: [{fileId, name, label, size}]` summaries, never bytes.
- `classroom_reports/{reportId}`: `classId`, `classTitle`, `reporterUid`, `reporterRole`, `reason`, `details`, `status` (`open | closed`), `resolution`, `note`, `resolvedBy`.
- Callables: `classroomFileUpload`, `classroomFileGet`, `classroomFileDiscard`, `classroomDelete`, `classroomDeleteCancel`, `classroomReport`, `classroomEraseMine`, `classroomAdminReports`, `classroomAdminFreeze`, `classroomAdminResolve`, `classroomAdminAudit`; scheduled `classroomPurge`.
- Rules: `classroom_reports` is an explicit `if false`. The file paths sit under `classrooms/{id}`, which is already closed.

## Phase 6 additions (class-only mode)
- `classrooms/{id}.settings.classOnlyMode` (bool, owner only, through `classroomSetClassOnly`).
- `classroom_guard/{uid}`: `classIds` and `allowed` (owner and active co-teacher uids), backend only (`if false`), recomputed from memberships.
- `profiles/{uid}.class_only` (bool): server-set mirror. A client may create it only as `false` and may add `false` once to an older profile; it can never change it.
- Rules for `profiles/{uid}`: `get` is allowed unless `class_only` is true (then only the owner, admins, and uids in the guard's `allowed`); `list` requires `class_only == false` (or an admin). The Discover query filters on it.
- Chat: `create` and `accept` (chat.ts), `send` (private-message.ts) and `read` (chat-read.ts) refuse contact between a protected student and anyone not in their guard.

## Phase 7 additions (attendance, similarity hints, backfill)
- `classrooms/{id}/attendance/{YYYY-MM-DD}`: `date`, `note` (up to 120 characters), `marks` (`{uid: present | late | absent | excused}`, active students only), `updatedAt`, `updatedBy`. Backend only. Saving replaces the day's marks; saving no marks deletes the day. Audited as `attendance_saved` / `attendance_cleared`. Erasure removes the student's mark from every day.
- Similarity hints store nothing: `classroomSimilarity` reads the latest turned-in version of each student's work on one practical task and returns pairs with a score.
- The backfill (`functions/src/classroom/backfill.ts`, `scripts/classroom-backfill-class-only.mjs`) writes `profiles/{uid}.class_only` where it is missing: `true` if a guard exists, otherwise `false`.

## Indexes
Phase 5 added these to `firestore.indexes.json`: `classroom_index (role, state)`, `classrooms (state, purgeAfter)`, `files (binding, stagedAt)` as a collection group, `files (ownerUid, binding)`, `classroom_reports (status, createdAt desc)` and `classroom_notifications (classId, createdAt desc)`, plus a collection-group field override on `comments.authorUid`. The earlier proposals:
- `submissions` where `state == turned_in` order by `turnedInAt`: the review queue.
- `members` where `state == pending`: the approval list.
- `assignments` where `state == scheduled` and `publishAt <= now`: the publisher.

## Size and cost guardrails
- A group is capped at 250 members. The audience list is capped at 150 uids. Counters are kept in `stats/summary` to avoid N+1 reads on the dashboard.
- Each callable reads at most about 60 documents per page. Lists are paginated at 50.
