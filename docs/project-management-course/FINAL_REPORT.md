# Project Management course — final report

Date: 10 December 2026. Branch: `fix/stage-3-2-stabilization`. Emulator only; nothing deployed.

## What was built

A new expanded course, **Loyiha boshqaruvi asoslari** (Project Management Fundamentals), release `pm-fundamentals-v1`, path `pm-foundations`, category `other-skills`, skill `project-management`.

- 5 modules × 3 lessons = 15 lessons, 158 minutes. Uzbek and English text.
- Modules: basics (project vs routine, scope/time/cost, life cycle); planning (SMART goals, WBS, three-point estimate); scheduling (dependencies, critical path, milestones and Gantt); people and risks (stakeholders and RACI, status report, risk register); Agile and final project (waterfall/Scrum/Kanban, change control, one-page plan).
- Every lesson has a three-option check graded on the server (`functions/src/learning/expanded/pm.ts`, new salt in `index.ts`). All three answer letters are used.
- One fictional setting: the Nur school reading-corner project. No real organisation, certification, tool or statistic is named. Dates and costs are illustrative.
- No code execution, no XP or gem changes. The course uses the same V1 completion flow as the other concept courses, so it also gets the existing Pro completion certificate.

## Files

- Content: `src/features/learning/content/expanded/pm.ts`; inventory regenerated (`inventory.ts`).
- Wiring: `releases.ts`, `load.ts`, `scripts/generate-learning-inventory.mjs`, `manifest.ts`, `src/lib/learning-peer-skill.ts`, `journey-pilot/pilots.ts` (kicker "Loyiha").
- Server: `functions/src/learning/expanded/{pm,index}.ts`, `functions/lib` rebuilt.
- Tests: lesson and release counts in the unit, immersive, content and functions tests; e2e catalog row, a wrong-then-right step on `pm-critical-path`, and a Crafted Journey card check.

## Verification

| Check | Result |
|---|---|
| `npm run typecheck` | 0 |
| `npm run lint` | 0 errors, 13 existing warnings |
| `npm run test:unit` | 363/363 |
| `npm --prefix functions test` | 136/136 |
| `npm run build` | 0 |
| inventory `--check` | 0 |
| profile `expansion` | pass |
| profile `sql-pilot` | pass |

Evidence: `evidence/pm-foundations-journey.png` (gitignored).

## Known limitations

- Content was written without a subject-matter review. A PM practitioner should read it before production.
- Production release needs a separate founder decision, like every other expanded course.
