# Classroom phase 1: backend core (7 December 2026)

Authorized by the founder on 7 December 2026 ("Ha, boshla"): backend and the Rules change, emulator only. Figma was dropped by founder decision. No UI, no deploy.

## What was built
- `functions/src/classroom/policy.ts` holds the pure rules: D2 limits (Free 2 groups × 40 students, Pro 20 × 150, hard ceiling 250), D4 age 16+ (teachers 18+), 8-character codes from an unambiguous 31-symbol alphabet, input validation, roster transitions, counter deltas and rate windows.
- `functions/src/classroom/service.ts` holds the transactional service:
  - groups: `create` (idempotent by `requestId`), `update`, `rotateCode`, `archive`, `restore`;
  - joining: `previewJoin`, `join` (consent required, declared birth year stored backend-only and not retryable), `leave`;
  - roster: `memberAction` (`approve | reject | remove | restore | rename`);
  - reads: `listMine`, `get` (role-scoped projections; students never see the code, and see the roster only when the setting is on);
  - pilot teacher approval: `setTeacher`, which needs the `admin` custom claim (D1).
  Every change writes an append-only audit event.
- `functions/src/classroom/callables.ts` adds 12 callables (`classroomCreate` … `classroomSetTeacher`), exported from `functions/src/index.ts`. They are closed unless the exact Learning emulator binding **and** `PEERSWAP_CLASSROOM=true` are present.
- `firestore.rules` gets explicit `if false` entries for `classrooms/**`, `classroom_codes`, `classroom_teachers` and `profiles/{uid}/classroom_{index,limits,operations,private}`.

## Verification (all run on 7 December 2026)
| Check | Result |
| --- | --- |
| `npm --prefix functions test` | 121 pass, 0 fail (9 new Classroom unit tests) |
| `npm run test:emulator` (Firestore emulator, Java 25 from the local JetBrains runtime) | 29 pass, 0 fail (8 new Classroom service and Rules tests) |
| `npm run typecheck` | pass |
| `npm run lint` | 0 errors; 13 warnings, none in Classroom files |
| `npm run test:unit` | 363 pass, 0 fail |
| `npm run build` | not run: the app is unchanged |

The emulator tests cover:
- admin-only teacher approval;
- an adult teacher;
- idempotent create;
- join with approval;
- the student/teacher projection split;
- the 16+ rule and the no-retry rule for the declared year;
- code rotation;
- the wrong-code rate limit (10 per hour);
- remove, restore, rejoin blocked, and leave;
- the group limit and archive slot;
- a full group;
- no writes to PeerPoints, XP, gems or profile fields;
- every Classroom path denied to clients, including the owner, members and an `admin` claim.

## Rollback
Unset `PEERSWAP_CLASSROOM` (the default). The collections are new and isolated. Reverting the commit removes the callables and the extra deny entries; the global default-deny still covers the paths.
