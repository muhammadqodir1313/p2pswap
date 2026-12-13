# Classroom phase 3: Learning lessons, progress and the group summary (7 December 2026)

The founder authorized this phase on 7 December 2026 ("Ha, boshla"), after approving the phase 2 screens as the design ("dizayn yaxshi"). It runs on the emulator only and nothing is deployed.

## What was built
### Backend
**`functions/src/classroom/lessons.ts`** is the bridge to Learning.
- `resolveLessonRef` checks a teacher's pick (`releaseId`, `lessonId`, `lessonRevision`) against the server Learning registry. It pins the lesson's required check activities. An unknown release or lesson revision is rejected (`learning`).
- `readLessonProgress` reads each student's `learning_lifecycle` and `learning_enrollments/{releaseId}`:
  - An enrollment counts only for the current Learning generation and the pinned release digest, the same checks the Learning service applies.
  - The result is only `not_started | in_progress | completed`, plus "verified / total" for that lesson.
  - It never reads XP, gems, mastery, attempts or answers, and it writes nothing.
- Python courses are flagged `formative`. Their checks are verified questions: code is never run or graded.

**`work.ts`** changes:
- Assignments have a `kind`: `practical_task | learning_lesson`. The kind cannot change after creation. The pinned lesson is fixed after publishing.
- Lessons have no editor or turn-in: `saveDraft` and `turnIn` refuse them (`kind`).
- Progress is shown to the teacher only for **active** students, and only for the assigned lesson. Students see only their own progress.
- The teacher's list returns a **summary** per assignment, which feeds the group dashboard:
  - students;
  - completed (accepted, or lesson finished);
  - in progress;
  - not started;
  - needs review;
  - overdue.

  It is computed on read; there is no stored stats document.

No Rules change is needed: everything stays under the existing `if false` Classroom paths. Learning collections are unchanged and are only read through the Admin SDK.

### Screens
- **New task** has a choice between "Amaliy topshiriq" and "O‘rganish darsi". The lesson picker lists published courses that have server-verified lessons (`src/features/classroom/lessons.ts`). Picking a lesson pre-fills the title.
- **Group page (teacher):**
  - a summary strip: open tasks, needs review, and overdue unfinished work;
  - each task card shows a completion bar ("1 / 1 o‘quvchi darsni tugatgan", "1 / 1 ishi qabul qilingan") and needs-review and overdue badges.
- **Lesson task (teacher):** the pinned lesson card with "Darsni ochish", and a table with each student's status ("Boshlanmagan", "Jarayonda", "Tugatildi (formativ)", "Muddatida tugatilmagan") and "verified / total" checks.
- **Lesson task (student):** the lesson card with a link into the Crafted Journey (`/learn/courses/$courseId/lessons/$lessonId?release=…`) and their own status. A note says the teacher sees only this lesson's status, not XP or other lessons.
- **Student task list:** a new "Tugatilgan darslar" group.

## Verification (7 December 2026)
| Check | Result |
| --- | --- |
| `npm --prefix functions test` | 125 pass (lesson resolver unit test) |
| `npm run test:emulator` | 34 pass (2 new tests, below) |
| `npm run typecheck` | pass |
| `npm run lint` | 0 errors; warnings unchanged, none in Classroom files |
| `npm run test:unit` | 363 pass |
| `npm run build` | pass |
| `node scripts/learning-demo/verify-profiles.mjs classroom` | pass; screenshots 10–12 in `docs/classroom/evidence/phase3/` (gitignored) |

The 2 new emulator tests cover:
- the registry pin;
- completed, in-progress and stale-generation students;
- a removed student leaving the view;
- an erased Learning account reading as not started;
- turn-in refused for lessons;
- the summary and overdue counts;
- no change to enrollment, attempts, XP, gems or PeerPoints.

The browser test runs the real flow:
1. The teacher assigns Python "Print va asosiy yozuv qoidalari".
2. The student sees "Boshlanmagan".
3. The student passes the lesson's verified check through the real Learning callables (`enrollLearningCourse`, `beginVerifiedLearningAttempt`, `submitVerifiedLearningAttempt`).
4. The teacher sees "Tugatildi (formativ)" and "1 / 1 tekshiruv", and the dashboard shows the bars.
5. The student's Learning and reward documents are byte-for-byte the same before and after the Classroom reads.

## Rollback
Unset `VITE_CLASSROOM` and `PEERSWAP_CLASSROOM`. Lesson assignments are ordinary Classroom documents. Reverting the commit removes the bridge; Learning data was never written.
