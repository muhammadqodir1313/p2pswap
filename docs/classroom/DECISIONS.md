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

## What this does not authorize
These approvals cover the spec and the decisions only. Each of the following still needs its own explicit go-ahead:
- the Figma design page in V2 (phase 0);
- backend implementation and the `firestore.rules` change (phase 1);
- frontend implementation of the screens, after the founder approves the design (phase 2);
- the Discover and chat changes for class-only mode (phase 5);
- any deploy.
