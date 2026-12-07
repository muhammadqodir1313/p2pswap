# Classroom phase 6: class-only mode (7 December 2026)

After phase 5 the founder picked **class-only mode** and asked why minors need restrictions. The answer is summarized below. The founder then chose:
- a **per-group switch for the owner** ("Ustoz guruh bo‘yicha yoqadi");
- the **full, server-level** version ("Server level, full").

That authorizes this feature's Discover and chat changes, including the `profiles` Rules change. See [DECISIONS.md](DECISIONS.md).

Everything runs on the emulator only, with synthetic accounts, and nothing is deployed. D4 is unchanged: groups admit 16+ only. Admitting under-16s still needs the legal review.

## Why protect students (summary of the answer to the founder)
1. **PeerSwap is a stranger-to-stranger platform.** Discover lists everyone, and anyone may request a chat. For a 16–17-year-old from a learning center, that means private contact with unknown adults. Grooming and scams start in exactly that place.
2. **Trust from learning centers and parents.** A center brings its students only if it can promise "only the teacher, only for lessons". Tinkercad's Safe Mode and Google Classroom's school accounts exist for this reason.
3. **Law.** Minors' personal data has stricter rules, and an open profile counts. The exact requirements are for a lawyer. That is also why under-16s stay closed.
4. **The way to younger students.** If 13+ is admitted after the legal review, this mode is the precondition.

Learning, group tasks and work with the teacher are unaffected. Only Discover and chat are limited.

## What was built
### Backend
- **`functions/src/classroom/class-only.ts`** (new):
  - **Toggle:** `setClassOnly` (owner only, active group, audited as `class_only_on` / `class_only_off`).
  - **Sync:**
    - `syncStudent` recomputes one student from their memberships;
    - `syncGroup` does it for all of a group's students;
    - `syncIfShielded` runs only for class-only groups.
  - **The truth** is `classroom_guard/{uid}` (backend only), with:
    - the student's class-only groups;
    - the allowed teachers: owners and active co-teachers.
  - **The Discover mirror** is `profiles/{uid}.class_only`.
  - A group protects its students while it is active, archived or frozen. It stops while it is being deleted, and protects again if the deletion is cancelled.
- **Sync hooks:** after join, leave, member actions, archive and restore, delete and cancel, freeze, purge and erasure. A new callable, `classroomSetClassOnly`, switches the mode.
- **Chat:**
  - `create` and `accept` (`chat.ts`) refuse contact between a protected student and anyone not in their guard, in both directions.
  - `send` (`private-message.ts`) and `read` (`chat-read.ts`) refuse the same for existing conversations.
  - Block, report, cancel, reject and acknowledgment stay available, so a student can always protect themselves.
  - Unread counts (`activity-counts.ts`) are deliberately unchanged.
- **Firestore Rules:**
  - **`profiles/{uid}` reads are split into `get` and `list`.**
    - `get` is allowed as before, except for a class-only profile: then only the student, admins and the guard's allowed teachers may read it. A missing profile still reads as missing.
    - `list` requires `class_only == false` (or an admin). An unfiltered list is refused.
  - **`class_only` is server-owned.** A client may create it only as `false`, and may add `false` once to an older profile.
  - **`classroom_guard`** is an explicit `if false`.

### Client
- **Discover** (`directoryPage`, `fetchProfiles`) asks for `class_only == false`.
- **Sign-up** writes `class_only: false`. An older profile gets it at its owner's next sign-in.
- **The partner page** shows "Bu profil hozircha mavjud emas." for a hidden profile, not a network error.
- **Guruh settings (owner):** a "Faqat sinf rejimi" section with "Faqat sinf rejimini yoqish" and a status line.
- **The student's group page:** "Bu guruh “faqat sinf” rejimida: …".

## Verification (7 December 2026)
| Check | Result |
| --- | --- |
| `npm --prefix functions test` | 127 pass |
| `npm run test:emulator` | 46 pass (2 new class-only tests) |
| `npm run test:unit` | 363 pass |
| `npm run typecheck` | pass |
| `npm run lint` | 0 errors; 13 warnings, none in changed files |
| `npm run build` | pass |
| `npm run test:chat` inside `firebase.chat-test.json` | 40 pass, 10 fail. The **same 10 fail with the previous Rules**, so they pre-date this change (see KNOWN_LIMITATIONS) |
| `node scripts/learning-demo/verify-profiles.mjs classroom` | pass (steps 1–22 with 20b, about 166 s) |

The 2 new emulator tests cover:
- Only the owner can toggle.
- The filtered Discover list leaves protected students out, and an unfiltered list is refused.
- Strangers cannot read a protected profile; the teacher and the student can.
- The flag cannot be set or cleared by a client. The one-time backfill works.
- Stranger ↔ student chat requests are refused in both directions. Teacher → student works after the student accepts.
- A new co-teacher becomes allowed. Leaving the group lifts the protection. Switching the mode off releases everyone.
- Deleting the group lifts the protection, cancelling restores it, and erasure clears it.

The browser test adds step 20b:
1. A synthetic stranger (no admin claim) sees the student in Discover.
2. The owner switches the mode on.
3. The student disappears from the stranger's Discover, and their profile page reads "Bu profil hozircha mavjud emas.".
4. The student sees the notice on the group page.

**Runner limits:** with step 20b the Classroom browser flow outgrew the shared runner's limits (180 s per test, 210 s per process), so `scripts/learning-demo/runner.cjs` now allows 360 s and 390 s. Only those two numbers changed; ports, emulators and the other suites are as before.

Screenshots 32–34 are in `docs/classroom/evidence/phase6/` (gitignored).

**Emulator finding:** a probe showed the Firestore emulator lets an unfiltered list pass under a `get('class_only', false)` rule, which production would not. The Rules therefore use the strict `resource.data.class_only == false`, which the emulator and production both enforce.

## Rollback
- Switch the mode off in each group (or unset `PEERSWAP_CLASSROOM`), which clears the guards and flags.
- Reverting the commit restores the old `allow read: if isSignedIn()` for profiles.
- Profiles keep a harmless `class_only: false` field.

## Still needs its own decision
- A production backfill of `class_only: false` on every existing profile.
- Admitting under-16s (legal review).
- Hiding old message history (would change chat Rules again).
- Attendance, similarity hints, auto-grading.
- Any production release.
