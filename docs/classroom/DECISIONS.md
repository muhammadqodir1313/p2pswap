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

## What this does not authorize
These approvals cover the spec and the decisions only. Each of the following still needs its own explicit go-ahead:
- shipping the screens beyond the emulator flag (production needs a separate decision);
- the Discover and chat changes for class-only mode (phase 5);
- any deploy.
