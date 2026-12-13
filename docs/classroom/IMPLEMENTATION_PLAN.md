# Classroom — phased implementation plan

Every phase is **emulator-only and behind flags** (`VITE_CLASSROOM`, `PEERSWAP_CLASSROOM`), has a rollback (flag off; collections are isolated), and writes `docs/classroom/` reports (FINAL_REPORT, KNOWN_LIMITATIONS, evidence). No deploy, no production Firebase, synthetic accounts only. Each phase needs the gate listed against it.

| Phase | Scope | Gate before starting | Done when |
| --- | --- | --- | --- |
| **0 · Decisions** | Founder answers D1–D5 (done on 7 December 2026). **No Figma** (founder decision): screens are designed in code, with Crafted tokens | Done | Done |
| **1 · Backend core** | `classrooms`, `members`, `classroom_codes`, `classroom_index`, the audit log, rate limits. Callables: create, update, rotate code, archive, preview join, join, leave, member actions, list mine, get. Rules entries plus emulator tests. Unit tests for the code generator, limits and state machine | Founder approval to implement (backend) + the **Rules change** authorized | Callable and Rules tests pass; `npm --prefix functions test`, `npm run test:emulator` |
| **2 · Assignments and review (practical tasks)** | Assignments (draft, scheduled, published, closed), drafts, turn-in, unsubmit, versions, review queue, return, accept, comments, late and missing. UI: teacher group page, assignment editor, review screen; student join, group and task pages | Founder go-ahead to build the screens in code; founder **reviews them in the browser** (emulator) as the design approval | E2E: teacher → student → return → resubmit → accept on the emulator; a11y and reduced-motion checks; typecheck, lint, unit, build |
| **3 · Learning bridge and dashboard** | `learning_lesson` assignments pinned to registry versions; teacher progress view (Python marked formative); `stats/summary` dashboard (has work / no work / needs review / overdue) | Phase 2 accepted | Progress shows only for active members and assigned lessons; a regression test shows no XP, gems or mastery writes |
| **4 · Teaching extras** | Announcements, notifications, co-teachers, D3 grading (done or points, rubrics), CSV export (Pro), templates and copy to group, code expiry, scheduled publisher | Founder picks which extras (done on 7 December 2026: all eight, plus the gradebook, audiences, materials and the due reminder). **Built**: see PHASE4_REPORT.md | Per-feature tests |
| **5 · Safety hardening and pilot readiness** | Reporting and admin freeze, deletion and the purge job, the data-erasure hook, indexes, file uploads (**built on 7 December 2026**, see PHASE5_REPORT.md). Class-only mode was built as phase 6 on 7 December 2026 (PHASE6_REPORT.md). Attendance, similarity hints and the backfill script were built as phase 7 the same day (PHASE7_REPORT.md). Still open: the legal review outcome | Founder pick (done on 7 December 2026: the safety package and file uploads). **Legal review** + founder authorization for class-only mode | Security review passes (done for the built part); minors rules verified (open) |
| **6 · Real pilot** | One learning center or one university group on staging | **Separate deploy authorization**. Not covered by this plan | n/a |

## Estimated size (rough)
- Phase 1: about 1,200 lines of Functions TypeScript plus tests, and 15 lines of Rules.
- Phase 2: about 2,500 lines across Functions and UI.
- Phase 3: about 800 lines.
- Phase 4: about 1,500 lines.
- Phase 5 (built part): about 2,000 lines.
Each phase fits one focused session.

## Files likely touched
- New: `functions/src/classroom/*`, `src/features/classroom/*`, `src/routes/classroom.*`, `src/lib/classroom.ts`, `e2e/classroom*.spec.ts`.
- Shared, additive only: `functions/src/index.ts` (exports), `firestore.rules` (explicit deny entries), `firestore.indexes.json`, navigation (a "Guruhlar" item behind the flag), `scripts/learning-demo/launch.mjs` (forward the flags).
- Not touched without separate authorization: Discover, chat consent, Calendar, Auth, Firebase config, runtime pins.
