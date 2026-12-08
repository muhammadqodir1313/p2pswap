# Computer Networks course — final report

Task: `networks-course` (8 December 2026). The founder asked to add a Computer Networks course, including the server answer file. Local emulator only. Nothing was deployed.

## What was added

"Kompyuter tarmoqlari asoslari" / Computer Networks Fundamentals.

| Field | Value |
|---|---|
| Course | `networks-fundamentals`, release `networks-fundamentals-v1` |
| Path | `networks-foundations` |
| Discipline key | `networks` |
| Category | `other-skills` |
| Skill | `computer-networks` |
| Size | 15 lessons, 153 minutes |
| Languages | Uzbek and English |
| Difficulty | beginner |

All examples use a fictional library network ("Bog‘ kutubxonasi"). Addresses come only from private or documentation ranges.

| Module | Lessons |
|---|---|
| `network-basics` | `net-what-is`, `net-lan-wan`, `net-devices` |
| `network-layers` | `net-osi`, `net-tcpip`, `net-packets` |
| `network-addressing` | `net-mac-ip`, `net-ipv4-subnet`, `net-dhcp-dns` |
| `network-transport` | `net-tcp-udp`, `net-ports`, `net-http` |
| `network-project` | `net-troubleshoot`, `net-security-basics`, `net-office-plan` |

Each lesson contains:
- an objective;
- an explanation;
- a worked example, either a table or, for `net-http` and `net-troubleshoot`, a `text` code block;
- a task;
- one server-verified multiple-choice check;
- a summary.

Correct answers are spread evenly across a, b and c.

## Files

- Content: `src/features/learning/content/expanded/networks.ts`.
- Wiring:
  - `releases.ts` (track definition) and `load.ts` (lazy loader).
  - `inventory.ts`, regenerated with `node scripts/generate-learning-inventory.mjs`.
  - `manifest.ts` (skill) and `src/lib/learning-peer-skill.ts` (peer skill and origin, so the "find a partner" link works).
- Server: `functions/src/learning/expanded/networks.ts` (answers) and `expanded/index.ts` (release with a new salt). `functions/lib` was rebuilt: `networks.js` is new and `index.js` changed.
- Tests:
  - New coverage:
    - `test/learning-expansion.unit.test.mjs` now includes the Networks row.
    - The `e2e/learning-expansion.browser.mjs` catalog list includes Networks.
    - A new `e2e/learning-expansion.browser.mjs` step opens `net-ipv4-subnet`, answers wrong, answers right and sees "Dars yakunlandi."
  - Counts updated for the new course:
    - `test/learning-expansion.unit.test.mjs`: 105 → 120 lessons.
    - `test/learning-immersive.unit.test.mjs`: 6 → 7 paths, 105 → 120 lessons.
    - `test/learning-content.unit.test.mjs`: 107 → 122 references.
    - `functions/test/learning-expansion.test.mjs`: six → seven expanded releases.

## Not changed (decisions left open)

- **XP:** `functions/src/learning/xp-curriculum.ts` has no Networks entry. `rewardCurriculum` therefore returns `null`, and a verified check awards 0 XP. Passing a check still counts toward progress. Enabling XP is a founder decision.
- **Category:** no new category was added. A dedicated "IT / Networks" category would need a manifest and UI decision.
- **Gems:** none for this course.
- **Rules:** no Firestore Rules or Auth change.
- **V2 catalog:** the V2 catalog's "planned" list is unchanged.

## Verification

| Check | Result |
|---|---|
| `node scripts/generate-learning-inventory.mjs --check` | 0 |
| `npm run typecheck` | 0 |
| `npm run lint` | 0 errors (13 pre-existing warnings) |
| `npm run test:unit` | 364/364 |
| `npm --prefix functions test` | 131/131; historical release digests unchanged |
| `npm run build` | 0 |
| Profile `expansion` | pass (Networks card, 5 modules / 15 lessons, verified check) |
| Profile `journey` | pass (`learning-journey`, `learning-journey-3d`) |

Evidence: `evidence/02-expanded-catalog.png` (the catalog with the Networks card) and `evidence/learning-expansion.browser.mjs.log`.

## Limitations

- The content was written in one pass and checked for technical accuracy, but no domain expert has reviewed it.
- The course has no interactive practice (`practice.ts`) activities. Like Marketing's concept lessons, every lesson ends with only its verified check.
- Not run: `learning-journey-3d` and `scripts/learning-demo/session.mjs` keep fixed six-path lists, so they do not exercise Networks.
- Not checked: no real phone or screen-reader test.
