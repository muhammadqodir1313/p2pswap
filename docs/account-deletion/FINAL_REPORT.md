# Account deletion: built (8 December 2026)

Following [PLAN.md](PLAN.md) and the founder's decisions ("Accept recommendations"), the founder authorized building it, including the chat, calendar, Auth and Rules areas it touches ("Yes, build it").

**Emulator only.** It is off unless `PEERSWAP_ACCOUNT_DELETION=true` (server) and `VITE_ACCOUNT_DELETION=true` (client). Nothing is deployed.

## What a user sees
A **"Akkauntni o‘chirish"** section at the bottom of `/profile`.
- It explains, in Uzbek, what is deleted, what is anonymized, what is kept, and the 14-day wait.
- The user types **"O‘CHIRISH"** and presses "Akkauntni o‘chirish". This needs a sign-in within the last 5 minutes.
- While waiting, the page says "Akkauntingiz {date} kuni o‘chiriladi" and offers **"O‘chirishni bekor qilish"**.
- If the run was blocked, the page gives the reason and offers to cancel the request.

## Server (`functions/src/account/deletion.ts`)
- **`accountDeletionRequest`** checks, in order:
  1. the phrase;
  2. a fresh sign-in;
  3. the blockers: the user owns an active group (`owner_groups`), a pending report is open against them (`open_case`, decision 5), or a Learning erase is running (`learning_erasing`).

  It then creates `account_deletions/{uid}` (`pending`, `runAfter` = now + 14 days) and sets `is_active: false`. That hides the profile from Discover and closes chat. It is idempotent.
- **`accountDeletionCancel`** works while the job is pending or blocked: it deletes the job and restores the earlier `is_active`. A running job cannot be cancelled.
- **`accountDeletionStatus`** returns the user's own job state.
- **`accountDeletionSweep`** runs daily at 04:00 Tashkent. It picks up due jobs and interrupted ones.
- **The run.** It re-checks the blockers (a group created during the wait blocks it) and disables the Auth user. It then runs these steps, recording each one so a crash resumes there:

  | Step | What it does |
  | --- | --- |
  | `classroom` | `eraseUser` |
  | `chat` | The user's messages get a pseudonym and an empty text. The peer's inbox shows the pseudonym. The pair stays blocked, so the old ID cannot be contacted. Pending requests close. When both sides are gone, the conversation and the pair are deleted. |
  | `sessions` | Swap sessions and calendar slots get the pseudonym, and their message text is removed. Room exchanges are deleted. The user's own availability is deleted. |
  | `calendar` | Calendar V2, which is not live: the user's own slots are deleted, and shared records get the pseudonym. |
  | `records` | Feedback, AI suggestions and Pro requests are deleted. The PeerPoints ledger and reports keep the pseudonym (decisions 3 and 4). |
  | `claims` | `eraseClaims` |
  | `roles` | Learning access, teacher, guard, admin, the Learning fence and the XP epoch |
  | `profile` | `recursiveDelete` of `profiles/{uid}` with every subcollection |
  | `auth` | The Auth user is deleted |

  At the end only `account_deletions_done/{sha256(uid)}` with `finishedAt` remains.
- The pseudonym is `deleted_` plus 24 random hex characters, one per deletion. It is never derived from the uid.

## Rules and indexes
- `account_deletions` and `account_deletions_done` have no Rules match, so clients are denied by default. The emulator Rules denial test lists both paths.
- `is_active` was already server-only.
- Two composite indexes were added to `firestore.indexes.json`: `account_deletions` (`state`, `runAfter`) and `reports` (`reported_user_id`, `status`).

## Tests
- `test/account-deletion.test.mjs` (new, Firestore emulator with a fake Auth) checks:
  - the phrase, fresh sign-in and open-case refusals; the pending state and wait; cancel and restore;
  - that an owner of an active group is refused;
  - a full run: what is deleted, anonymized and kept, and that the peer's history and the ledger amount stay intact;
  - that a second deletion removes the whole conversation;
  - that an interrupted run resumes.
- Browser step 23 in `e2e/classroom.browser.mjs` requests deletion, cancels, requests again, runs the due job (skipping the 14-day wait), and checks that the profile and the Auth user are gone.

See [KNOWN_LIMITATIONS.md](KNOWN_LIMITATIONS.md) for what is not covered.

## Rollback
Leave both flags unset: the section is hidden, and every callable refuses with `disabled`. Reverting the commit removes everything. Jobs that were already pending (emulator only) would simply stay in a backend-only collection.
