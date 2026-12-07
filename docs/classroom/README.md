# Classroom ("Guruhlar") — design package

Status, 7 December 2026: **the founder approved the spec, accepting the recommendations** (see [DECISIONS.md](DECISIONS.md)). **Phases 1–7 are built and verified on the emulator**: backend core; screens, assignments, turn-in and review; Learning lessons, progress and the group summary; teaching extras (announcements and materials, grading with rubrics, the Classroom inbox, co-teachers, the gradebook and Pro CSV, templates and copy, scheduled publish, audiences, code expiry); file uploads and the safety package (reports, moderator freeze, deletion with a 30-day restore and purge, data erasure, indexes); class-only mode (hidden from Discover, chat only with the group's teachers); attendance, similarity hints and the `class_only` backfill script. See [PHASE1_REPORT.md](PHASE1_REPORT.md) to [PHASE7_REPORT.md](PHASE7_REPORT.md). Figma was dropped by founder decision: the founder approved the screens as the design on 7 December 2026 ("dizayn yaxshi"). Auto-grading, running the backfill in production, admitting under-16s (legal review) and any production release still need their own decisions.

| File | Contents |
| --- | --- |
| [PHASE6_REPORT.md](PHASE6_REPORT.md) | Class-only mode: Discover and chat protection, Rules, verification |
| [PHASE7_REPORT.md](PHASE7_REPORT.md) | Attendance, similarity hints and the `class_only` backfill script |
| [PRODUCTION_PLAN.md](PRODUCTION_PLAN.md) | What stands between the emulator and a production pilot: blockers, order, rollback, decisions |
| [PHASE5_REPORT.md](PHASE5_REPORT.md) | Phase 5 files and safety: what was built, security review, verification, rollback |
| [PHASE4_REPORT.md](PHASE4_REPORT.md) | Phase 4 teaching extras: what was built, verification, rollback |
| [PHASE3_REPORT.md](PHASE3_REPORT.md) | Phase 3 Learning lesson bridge, progress view and summary |
| [PHASE2_REPORT.md](PHASE2_REPORT.md) | Phase 2 screens and assignment workflow: what was built, verification, rollback |
| [PHASE1_REPORT.md](PHASE1_REPORT.md) | Phase 1 backend: what was built, verification, rollback |
| [KNOWN_LIMITATIONS.md](KNOWN_LIMITATIONS.md) | Current gaps |
| [DECISIONS.md](DECISIONS.md) | Founder decisions D1–D5 (approved 7 December 2026) |
| [FOUNDER_SUMMARY_UZ.md](FOUNDER_SUMMARY_UZ.md) | Short Uzbek summary and the decisions D1–D5 |
| [SPEC.md](SPEC.md) | Roles, flows, statuses, screens, limits, acceptance criteria |
| [MECHANISMS.md](MECHANISMS.md) | 25 extra mechanisms, ranked, with what is deliberately excluded |
| [DATA_MODEL.md](DATA_MODEL.md) | Firestore collections, callables, Rules, indexes |
| [PRIVACY_AND_SAFETY.md](PRIVACY_AND_SAFETY.md) | Minors, visibility, removal and deletion, abuse controls |
| [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) | Phases 0–6 with gates |
| [RESEARCH.md](RESEARCH.md) | Public-page research (Tinkercad, Google Classroom; GitHub Classroom closed; Replit unavailable) |

## Known limitations of this package
- The Tinkercad and Google Classroom facts come from their help pages as of 7 December 2026. Google's pages were truncated before their privacy sections, and Replit's education docs could not be reached.
- The legal points (Uzbekistan personal-data law, data localization) are flagged for a lawyer and are not verified here.
- The limits and sizes are proposals, not measurements.
