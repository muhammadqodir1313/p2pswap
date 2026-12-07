# Classroom phase 4: teaching extras (7 December 2026)

The founder picked all eight extras on 7 December 2026:
- announcements;
- grading;
- in-app notifications;
- co-teachers;
- CSV export (Pro);
- templates;
- scheduled publish;
- code expiry.

They also asked for "yana kengroq funksiyalar bo'lsin" (broader features). That was read as Classroom-only extensions that need no new authorization:
- a gradebook;
- audiences;
- group materials;
- a 24-hour due reminder.

See [DECISIONS.md](DECISIONS.md). Everything runs on the emulator only, and nothing is deployed.

## What was built
### Backend (`functions/src/classroom/`)
- **`policy.ts`** adds:
  - the `scheduled` state, with `effectiveState`: a scheduled task reads as published once its time passes, so no cron is needed;
  - `futureAt`, for bounded future times;
  - grading (`none | done | points`, 1–1000 points, up to 12 rubric criteria) with `parseGrade`, which computes a rubric total on the server;
  - audience (`all | selected`, active students only);
  - posts (an https link only);
  - the `grade` review action;
  - `csvCell`, which neutralizes formula injection;
  - the `extrasPolicy` limits.
- **`service.ts`:**
  - Co-teacher invites: owner only, one week, a new invite replaces the old one, at most 4.
  - Co-teacher join: an approved teacher (D1), aged 18 or over. A student or a removed member cannot join this way.
  - Leaving, and removal by the owner.
  - Code expiry: new joins only. Rotating the code clears it.
- **`work.ts`:**
  - Grading is fixed once a task is published.
  - Accepting with a grade, and re-grading later. Reopening clears the grade.
  - Scheduled publish.
  - Audiences are enforced in every read and in turn-in.
  - Notifications for "assigned", "returned", "accepted" and "graded".
  - The gradebook (students × tasks).
  - Pro-only CSV with display names only, written to the audit log.
  - Copying a task to another group as a draft.
- **`extras.ts`** (new):
  - Announcements and materials: teachers only, rate-limited, soft delete. A co-teacher deletes only their own posts; the owner can delete any.
  - The Classroom inbox (`profiles/{uid}/classroom_notifications`), with mark read and mark all read.
  - The derived 24-hour due reminder.
  - Private teacher templates (`profiles/{uid}/classroom_templates`).
- **12 new callables**, all behind `assertLearningEnvironment` and `PEERSWAP_CLASSROOM=true`.
- **Rules:** two new explicit `if false` entries under `profiles` (the inbox and the templates). Posts live under `classrooms/{id}`, which is already closed.

Classroom never writes XP, gems, PeerPoints, mastery or profile data. Grades stay inside the group. Chat notifications are not touched.

### Screens (`src/features/classroom/`)
- **Group page (teacher):**
  - New tabs: "E’lonlar" and "Jurnal".
  - Task cards show a "Rejalashtirilgan" badge and a chosen-student count.
  - A "Bildirishnomalar" bell with an unread count.
- **Task form:**
  - Grading: none, done/not done, or points with a rubric editor and a running total.
  - "Kimga beriladi": the whole group or chosen students.
  - Starting from a saved template.
- **Task page (teacher):**
  - "Rejalashtirish", with a date and time.
  - "Hozir e’lon qilish" and "Qoralamaga qaytarish".
  - "Nusxalash va shablon": save as a template, or copy into another group as a draft.
  - Rubric score inputs on accept ("Baholab qabul qilish"), and "Bahoni saqlash" to re-grade.
- **Task page (student):** the grade, with each criterion.
- **Jurnal:** students × tasks, with status and points, and a "CSV yuklab olish (Pro)" button. Free accounts get a clear message.
- **Settings:**
  - code expiry, with "Muddatsiz qilish";
  - the "Ustozlar" list;
  - the co-teacher invite code, owner only, with a warning not to give it to students;
  - co-teacher removal.
- **Join page:** recognizes a co-teacher invite. It shows the 18+ rule and the "Yordamchi ustoz bo‘lib qo‘shilish" button.
- **Student group page:** announcements and materials above the tasks.

The UI is Uzbek only. Links open only https addresses, in a new tab with `noopener noreferrer`. Post text is shown as plain text.

## Verification (7 December 2026)
| Check | Result |
| --- | --- |
| `npm --prefix functions test` | 126 pass (1 new phase 4 policy test) |
| `npm run test:emulator` | 40 pass (6 new phase 4 tests, below) |
| `npm run typecheck` | pass |
| `npm run lint` | 0 errors; warnings unchanged, none in Classroom files |
| `npm run test:unit` | 363 pass |
| `npm run build` | pass |
| `node scripts/learning-demo/verify-profiles.mjs classroom` | pass (steps 1–17, about 94 s) |

The 6 new emulator tests cover:
- co-teachers: invite, join, refusals and removal;
- code expiry;
- announcements and materials;
- rubric grading with notifications and the due reminder;
- scheduled publish and audiences;
- the gradebook, Pro-only CSV with injection neutralized, copy, and templates.

The Rules denial list now includes posts, `classroom_notifications` and `classroom_templates`.

The browser test (steps 13–17) runs the real flow:
1. The teacher posts an announcement. The student sees it and a "Yangi e’lon" inbox item.
2. The teacher builds a 6 + 4 point rubric task and publishes it. The student turns in. The teacher accepts with 5 + 4, and the student sees "Baho: 9 / 10 ball".
3. The gradebook shows 9 / 10. CSV is refused on Free. After a synthetic switch to Pro, the downloaded CSV has the group name of the student and no email.
4. The owner invites a second synthetic teacher, who joins as a co-teacher and opens the gradebook.
5. A scheduled task stays hidden from the student.

Screenshots 13–21 are in `docs/classroom/evidence/phase4/` (gitignored).

## Rollback
Unset `VITE_CLASSROOM` and `PEERSWAP_CLASSROOM`. All phase 4 data is in Classroom-only, backend-only paths. Reverting the commit removes the features. The two new Rules entries deny everything, so removing them changes nothing.

## Still needs its own decision
- File uploads (Storage Rules).
- Attendance (Calendar).
- Similarity hints.
- Auto-grading (runner gates A–D).
- Class-only mode for minors (Discover and chat).
- Any production release.
