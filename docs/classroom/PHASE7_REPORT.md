# Classroom phase 7: attendance, similarity hints and the class_only backfill (7 December 2026)

After phase 6 the founder kept class-only mode ("Yaxshi, qoldiramiz, keyingi bosqichga o‘t"). Offered the backfill script, attendance, similarity hints and auto-grading, they chose "hammasini faqat avtobaholashdan tashqari", that is, everything except auto-grading. See [DECISIONS.md](DECISIONS.md).

Everything runs on the emulator only, with synthetic accounts. Nothing is deployed. Calendar, Discover, chat, Auth, Rules and the Firebase config are unchanged in this phase.

## What was built
### Backend (`functions/src/classroom/`)
- **`backfill.ts`** (new): `backfillClassOnly(db, { pageSize, dryRun })`.
  - It pages through `profiles` and writes `class_only` only where it is missing: `true` if the student has a class-only guard, `false` otherwise.
  - Every write is conditional on the profile being unchanged since it was read, so a concurrent guard sync cannot be overwritten. A batch that loses that race fails, and the next run picks the profiles up again.
  - It is idempotent; a second run writes nothing.
- **`scripts/classroom-backfill-class-only.mjs`** (new) runs it. It refuses anything except a local Firestore emulator with a `demo-` project and no service-account credentials. `--dry-run` counts without writing.
- **`attendance.ts`** (new):
  - `classroomAttendanceSave`: owner or active co-teacher, active group only. One day (YYYY-MM-DD, today in Tashkent or up to a year back), an optional note (120 characters) and a mark per active student: `present`, `late`, `absent` or `excused`. Saving replaces the day's marks; saving none deletes the day. Audited.
  - `classroomAttendanceList`: teachers get the latest 30 days and the active roster; a student gets only their own mark for each day.
  - Erasure (`eraseUser`) removes the student's marks from every day.
- **`similarity.ts`** (new): `classroomSimilarity`, teachers only, practical tasks only.
  - It reads the latest turned-in version of each student's work (text and code), splits it into words, numbers and symbols (case and spacing ignored), and compares runs of 5 tokens with Jaccard similarity.
  - It returns pairs at 60 % or more, highest first (at most 20), with how many were turned in and how many were long enough to compare.
  - Nothing is stored and students are not told.

The Rules already deny the whole `classrooms/{id}` subtree, so `attendance` is closed to clients without a Rules change (now listed in the Rules denial test).

### Client (`src/features/classroom/`)
- **`Attendance.tsx`** (new):
  - Teachers get a **"Davomat"** tab: a date, an optional note, a status per student ("Keldi", "Kechikdi", "Kelmadi", "Sababli" or "Belgilanmagan"), "Hammasi keldi" and "Davomatni saqlash". Below it, "Oxirgi darslar" lists the latest days with their counts; "Ochish" loads a day for editing. Archived or frozen groups are read-only.
  - Students see **"Davomatim"** on the group page once a day is marked: their counts and their own mark for each day.
- **`Similarity.tsx`** (new): on a practical task's teacher page, **"O‘xshash ishlar"** with "O‘xshash ishlarni tekshirish". The text says it is only a hint, that similarity does not mean copying, and that files and links are not compared.
- New Uzbek error messages for dates, marks, students and the note.

## Verification (7 December 2026)
| Check | Result |
| --- | --- |
| `npm --prefix functions test` | 128 pass (1 new: dates, marks and similarity scores) |
| `npm run test:emulator` | 49 pass (3 new) |
| `npm run test:unit` | 363 pass |
| `npm run typecheck` | pass |
| `npm run lint` | 0 errors; 13 warnings, none in changed files |
| `npm run build` | pass |
| `node scripts/learning-demo/verify-profiles.mjs classroom` | pass (steps 1–22 with 20b and 20c, about 212 s) |
| Backfill script | refuses without an emulator (exit 2); runs on an emulator (`emulators:exec`) |

The 3 new emulator tests cover:
- **Backfill:** a dry run writes nothing; a real run gives older profiles `false` and a guarded student `true`, across pages; a second run writes nothing.
- **Attendance:** students cannot save; non-members, unknown statuses, future and impossible dates are refused; the teacher sees every mark and the roster; a student sees only their own; an empty save clears a day; erasure removes the student's marks; an archived group is read-only.
- **Similarity:** a student is refused; two near-identical answers (spacing changed) score 100 %, a different answer is not paired.

The browser test adds step 20c: the teacher marks the student "Kechikdi" with the note "1-dars" and saves; the student sees "Davomatim" with "Kechikdi: 1"; the teacher runs the similarity check on the first task (one student, so "Juda o‘xshash ishlar topilmadi."). Screenshots 35–37 are in `docs/classroom/evidence/phase7/` (gitignored).

## Rollback
Unset `VITE_CLASSROOM` and `PEERSWAP_CLASSROOM`. Attendance lives only in `classrooms/{id}/attendance` (backend only) and is deleted with the group. Similarity stores nothing. Reverting the commit removes the features; the backfill only ever adds `class_only` where it is missing.

## Still needs its own decision
- Running the backfill against production (and any production release).
- Auto-grading (runner gates A–D).
- Admitting under-16s (legal review).
- Linking attendance to Calendar, attendance export, or several lessons a day.
