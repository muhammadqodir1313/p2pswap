# Classroom phase 2: screens, assignments, turn-in and review (7 December 2026)

The founder authorized this phase on 7 December 2026 ("Ha, boshla"): the "Guruh" screens, practical assignments, turn-in and teacher review. It runs on the emulator only and nothing is deployed. Under the "no Figma" decision, **the founder's review of these screens in the browser serves as the design approval**, and phase 3 waits for it.

## What was built
### Backend (`functions/src/classroom/work.ts`, `policy.ts`)
- **Assignments**: `save` (create or edit; title, instructions, kind `text | code | link`, language, starter code, due date, late policy, resubmit limit) and `setState` (`published | closed | deleted`), plus `list` and `get`. Students see only published and closed assignments.
- **Student work**:
  - `saveDraft` autosaves a private draft.
  - `turnIn` writes an immutable version `versions/{n}`. Late and resubmit rules are checked on the server.
  - `unsubmit` returns a version the teacher has not opened to the draft.
- **Review**:
  - `queue` lists a group's turned-in work.
  - `submission` shows the versions and comments.
  - `review` supports `start` / `return` / `accept` / `reopen`. Following D3, there are no grades, only "Qabul qilindi" and "Qayta ishlash kerak". Returning work requires a comment.
  - `comment` lets the teacher and the student talk on a submission, with a rate limit.
- Content limits:
  - text up to 20,000 characters;
  - code up to 64 KiB;
  - links must be `https` and up to 500 characters.
  - Control characters are rejected.
- Every change writes an audit event and updates per-assignment counters.
- 11 new callables: `classroomAssignmentSave` … `classroomComment`. They are behind the same gate as phase 1 (Learning emulator binding plus `PEERSWAP_CLASSROOM=true`).
- `listMine` now returns `canTeach`, so the "Yangi guruh" button appears only for approved teachers.
- The Rules already deny the new subcollections through `classrooms/{id}/{document=**}`, and the tests cover them explicitly.

### Screens (`src/features/classroom/`, routes `/groups…`)
- `/groups` lists the user's groups, split into "Men dars beradigan" and "Men o‘qiydigan". It also has the "Yangi guruh" form (approved teachers only) and an empty state.
- `/groups/join?code=` works in two steps:
  1. Enter the code and see a preview: group name and teacher.
  2. Give a display name (and birth year if it is missing), see a notice of what the teacher will see, give consent, and join.
- `/groups/$classId`:
  - The teacher sees tabs for Topshiriqlar, Tekshirish (the review queue), O‘quvchilar (roster with approve, reject, remove, restore and rename) and Sozlamalar (edit, code with copy and rotate, archive).
  - The student sees their own tasks with statuses, and can leave the group.
- `/groups/$classId/tasks/$assignmentId`:
  - The teacher can publish or close the task, sees the student table, and opens a review panel. The panel shows code read-only, previews HTML in a fully sandboxed `iframe`, and has comment, accept and return controls.
  - The student gets an editor with autosave, turn-in, unsubmit and comments.
- The navigation item "Guruhlar" appears only when `VITE_CLASSROOM=true` (on mobile, under "Ko‘proq").
- The UI is Uzbek only. Learning XP, gems, PeerPoints and mastery are never touched or shown.

### Demo and tests
- New demo profile: `node scripts/learning-demo/verify-profiles.mjs classroom` (flags `VITE_LEARNING_V2`, `VITE_CLASSROOM`; the server flag follows).
- `e2e/classroom.browser.mjs` runs the whole flow with two synthetic accounts. The teacher:
  1. creates a group;
  2. publishes a task.

  The student:
  1. joins with the code;
  2. writes an answer and turns it in.

  The teacher then returns the work with a comment. The student revises and turns it in again, and the teacher accepts it. The test saves screenshots and checks that no XP, gems or PeerPoints changed and that the page raised no errors.

## Verification (7 December 2026)
| Check | Result |
| --- | --- |
| `npm --prefix functions test` | 124 pass, 0 fail |
| `npm run test:emulator` (Java 25 from the local JetBrains runtime) | 32 pass, 0 fail (Classroom service, work flow and Rules denials for assignments, submissions, versions and drafts) |
| `npm run typecheck` | pass |
| `npm run lint` | 0 errors; 13 warnings, none in Classroom files |
| `npm run test:unit` | 363 pass |
| `npm run build` | pass |
| `node scripts/learning-demo/verify-profiles.mjs classroom` | pass: the full flow in a real browser, 9 screenshots in `docs/classroom/evidence/phase2/` (gitignored) |

## Found and fixed during browser verification
- The join form and the code field shared the accessible name "Guruh kodi". The form is now "Kodni tekshirish".
- Dates rendered as "M12 7 15:36" because browsers' `uz-UZ` data is uneven. They are now built by hand: "7-dekabr, 15:36" (Tashkent time).
- When the review panel opened, its automatic "start review" call could overlap the teacher's first return or accept. The action now waits for that call.

## Rollback
Unset `VITE_CLASSROOM` and `PEERSWAP_CLASSROOM` (both default off). The route redirects to `/dashboard` and the navigation item disappears. Reverting the commit removes the screens and callables. The data lives only in isolated `classrooms/**` collections on the emulator.
