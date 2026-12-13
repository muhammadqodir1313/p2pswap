# Classroom — founder decisions

**7 December 2026.** The founder approved the Classroom spec, accepting the recommendations ("Tavsiyalar bilan tasdiqlayman").

| # | Decision |
| --- | --- |
| Spec | `SPEC.md`, `MECHANISMS.md`, `DATA_MODEL.md`, `PRIVACY_AND_SAFETY.md` and `IMPLEMENTATION_PLAN.md` are approved as the direction |
| D1 | **Teachers:** in the pilot, only teachers approved by an admin (`classroom_teachers/{uid}`, `source: admin`). Later, anyone who declares they are 18+ |
| D2 | **Limits:** Free allows 2 groups of 40 students. Pro allows 20 groups of 150 students, plus co-teachers, export and rubrics. No payment flow is added; the limits read the existing `plan` field |
| D3 | **Grades:** v1 has only "Qabul qilindi" and "Qayta ishlash kerak". Points and rubrics come later, for Pro |
| D4 | **Age:** the pilot admits **16+ only**, using a self-declared birth year at join that is stored backend-only. Under-16 waits for a legal review and class-only mode |
| D5 | **Interface name:** "Guruh" / "Guruhlar" |

## 7 December 2026, later: no Figma
The founder said "figma kerak emas" (Figma is not needed). **Phase 0 drops the Figma page.** The screens will be designed directly in code, behind `VITE_CLASSROOM` on the emulator, and the founder will review them in the browser. That review takes the place of the design approval.

## 7 December 2026: phase 1 authorized
The founder said "Ha, boshla" to building the backend and the Rules change on the emulator (phase 1). See `PHASE1_REPORT.md`.

## 7 December 2026: phase 2 authorized
The founder said "Ha, boshla" to phase 2: screens in code plus assignments, turn-in and review, emulator only. The founder's browser review of these screens is the design approval (no Figma).

## 7 December 2026: phase 2 screens approved as the design
After reviewing the phase 2 screens (`PHASE2_REPORT.md`), the founder said "dizayn yaxshi". The Guruh screens as built in commit 5e6fd6a are the approved design. This approves the design only. Phase 3 (lesson assignments and progress) still needs its own go-ahead.

## 7 December 2026: phase 3 authorized
The founder said "Ha, boshla" to phase 3: Learning lesson assignments, the teacher's progress view and the group summary, on the emulator only. See `PHASE3_REPORT.md`.

## 7 December 2026: phase 4 extras chosen
The founder picked all eight phase 4 extras:
- announcements;
- grading (done or points, with rubrics);
- in-app notifications;
- co-teachers;
- CSV export (Pro);
- assignment templates and copy;
- scheduled publish;
- code expiry.

They also asked for broader features ("yana kengroq funksiyalar bo'lsin"). This is read as in-scope Classroom extensions that need no new authorization:
- a gradebook grid (students × tasks);
- an audience (chosen students);
- group materials;
- a 24-hour due reminder.

Items that touch other authorized areas still need their own decision:
- file uploads (Storage Rules);
- attendance (Calendar);
- similarity hints;
- auto-grading (blocked by runner gates);
- class-only mode (Discover and chat).

## 7 December 2026: phase 5 scope chosen
After phase 4 the founder said "Ha, keyingi bosqichni boshla" and picked two items:
- **The safety package** (recommended):
  - reporting a group or teacher;
  - an admin freeze;
  - group deletion (a 30-day soft delete, then the purge);
  - Classroom data erasure for a student;
  - Firestore indexes;
  - a security review.

  It touches no Discover, chat, Storage or Calendar code.
- **File uploads.** The founder accepted that this changes Storage Rules. Students attach files to their work, and teachers to tasks and materials.

Still not chosen, so these stay gated:
- class-only mode (Discover and chat, plus a legal review);
- attendance (Calendar);
- similarity hints;
- auto-grading.

**How uploads were built (an implementation choice, not a new decision).** Storage Rules and the Firebase config were **not** changed after all. Files are stored behind a small file service in backend-only Firestore paths (`classrooms/{id}/files` and `file_blobs`, 900 KB chunks, 3 MB per file), are read and written only through callables, and are always downloaded, never rendered. This keeps the emulator harness, its fixed ports and `firebase.json` untouched. A production release would move the bytes to Cloud Storage behind the same interface, with deny-all `storage.rules`. That move needs its own decision. See [PHASE5_REPORT.md](PHASE5_REPORT.md).

## 7 December 2026: class-only mode chosen
After phase 5 the founder picked **class-only mode** and asked why minors need restrictions. They were answered in Uzbek; the reasons are in [PHASE6_REPORT.md](PHASE6_REPORT.md). The founder then decided:
- **Who:** the **teacher switches it on per group** ("Ustoz guruh bo‘yicha yoqadi"). It is not automatic by age.
- **Depth:** **server level, in full** ("Server level, full"). This authorizes the Discover and chat changes, including the `profiles` Firestore Rules change, for this feature.

Still unchanged: D4 admits 16+ only. Admitting under-16s still needs the legal review. Nothing is deployed.

## 7 December 2026: phase 7 chosen
After phase 6 the founder kept class-only mode and said "Yaxshi, qoldiramiz, keyingi bosqichga o‘t". Offered a backfill script, attendance, similarity hints and auto-grading, they answered "hammasini faqat avtobaholashdan tashqari" (everything except auto-grading). So phase 7 is:
- **A `class_only` backfill script** for existing profiles, verified on the emulator only. Running it against production needs its own decision.
- **Attendance** inside the group only: the teacher marks each lesson day. Calendar code and data are not touched.
- **Similarity hints** for the teacher: near-identical turned-in work on the same task is flagged as a hint, never as an automatic penalty.

Auto-grading stays gated. Nothing is deployed.

## 7 December 2026: production binding and who gets in
- Learning and Classroom go to production together (option A of `docs/learning-production-binding/PLAN.md`). Only the binding is built; nothing is deployed.
- Who gets in: option 3 of `docs/learning-production-binding/CLAIMS_PLAN.md` ("Option 3"). Classroom no longer needs `learningPilot`; moderators grant Learning access; `admin` comes only from the operator script.

## What this does not authorize
These approvals cover the spec and the decisions only. Each of the following still needs its own explicit go-ahead:
- shipping the screens beyond the emulator flag (production needs a separate decision);
- Discover or chat changes beyond class-only mode;
- any deploy.
