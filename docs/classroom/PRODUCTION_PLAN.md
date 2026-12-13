# Classroom ("Guruh"): plan for a production pilot (7 December 2026)

Status: **a plan only.** Nothing here is authorized to run. Every step marked **[decision]** needs its own explicit founder approval, and any deploy needs separate authorization (CLAUDE.md: "No commit, push, deploy or history rewriting without separate, explicit authorization"). The `production` Firebase alias (`beaming-multiplexer-qsmzh`) must not be touched until then.

Phases 1–7 are built and verified on the Learning emulator only (see [README.md](README.md)). This document lists what stands between that and a small pilot with one or two real learning centers.

## 1. Hard blockers (code)
These are not settings. The code itself refuses to run outside the emulator today.

| Blocker | Where | What it takes |
| --- | --- | --- |
| Classroom callables require the **Learning emulator binding** | `assertClassroomEnvironment` → `assertLearningEnvironment` (`functions/src/learning/environment.ts`) checks `FUNCTIONS_EMULATOR`, the emulator hosts and the `demo-` project | A reviewed production binding for Learning **and** Classroom. This is the same gate as Learning V2, which is itself verified only on the emulator. **[decision]** Learning in production comes first, or Classroom gets its own binding |
| The client reaches Classroom only through **`learningApi()`**, which binds to the emulator | `src/features/learning/persistence/api.ts`, `classroomEnabled` in `src/features/classroom/api.ts` | A production endpoint binding behind `VITE_CLASSROOM`, with the same verification idea |
| **Files are stored in Firestore** (900 KB chunks) | `functions/src/classroom/files.ts` | Move the bytes to Cloud Storage behind the same interface, with deny-all `storage.rules` (only callables touch files). **[decision]** (accepted in principle in phase 5, not built) |
| **No virus scanning** of uploads | phase 5 | A scanning step before a file can be downloaded, or keep uploads off in the pilot. **[decision]** |

The options for the first blocker (Learning and Classroom together, Classroom first on its own binding, or wait) are in [../learning-production-binding/PLAN.md](../learning-production-binding/PLAN.md). The founder chose Learning and Classroom together; the binding for the first two rows is now built behind `PEERSWAP_LEARNING_TARGET=production` and `VITE_LEARNING_PRODUCTION=true` ([REPORT.md](../learning-production-binding/REPORT.md)). Nothing is deployed.

## 2. Data and Rules changes that ship with Classroom
- **Firestore Rules** (`firestore.rules`):
  - `classrooms/**`, `classroom_codes`, `classroom_teachers`, `classroom_reports` and `classroom_guard` are all `if false`.
  - **`profiles` read is split into `get` and `list`** (phase 6), and `list` requires `class_only == false`. This changes Discover for every user, not only Classroom users.
  - Deploy Rules only together with step 3 below.
- **Indexes** (`firestore.indexes.json`): the phase 5 composite indexes and the `comments.authorUid` override. Deploy and let them finish building **before** the functions.
- **Scheduled job** `classroomPurge` (daily, 03:30 Tashkent). It returns early where Classroom is off.

## 3. The `class_only` backfill (must run before the new Rules)
With the phase 6 Rules, a profile without `class_only: false` disappears from Discover. So the order is strict:
1. Deploy the client that writes `class_only: false` at sign-up and sign-in (phase 6). This is harmless on its own.
2. **[decision]** Run `backfillClassOnly` against production. The script (`scripts/classroom-backfill-class-only.mjs`) refuses production today, and that guard has to be lifted deliberately for this one run. Do a `--dry-run` first and record the counts.
3. Check with a query that no profile is missing the field.
4. Only then deploy the new Rules.

If step 4 goes out before step 2, Discover goes empty for older users. The rollback is to redeploy the previous Rules.

## 4. Pilot setup
- **Teachers:** they apply on the Guruhlar page ("Ustoz bo‘lmoqchimisiz?"), and a moderator approves them on `/groups/admin` ("Ustozlar"). Moderators are users with the `admin` custom claim. **[decision]** who holds that claim, and how it is set (no UI sets it).
- **Age:** groups admit 16+ only (D4, a self-declared birth year). Admitting under-16s needs the legal review.
- **Plans:** Free allows 2 groups of 40; Pro allows 20 groups of 150 (D2). There is no payment flow; Pro is a profile field.
- **Class-only mode:** off by default. Recommend it to centers with 16–17-year-olds.

## 5. Legal and policy (before real students)
- **[decision]** Legal review of minors' data, consent text and terms for teachers.
- **[decision]** A retention period for reports (`classroom_reports` outlive erasure today).
- **[decision]** An account-deletion flow that calls `eraseUser`. It is exported, but nothing calls it.
- A privacy notice update: Classroom stores names, work, grades, attendance and files per group.

## 6. Operations
- **Monitoring:** watch the Functions error rate for `classroom*`, purge job runs, Firestore read volume (the gradebook and summaries are computed on read) and file storage per group.
- **Support:** who answers reports, and how fast. The moderator queue has no notifications.
- **Cost check:** estimate reads per active group per day before inviting more than a few centers.

## 7. Release order (once every [decision] above is made)
1. Staging: **[decision]** a separate Firebase project for staging. None exists in `.firebaserc` (only `production` and `emulator`). Run the whole sequence there first, with synthetic accounts and the browser test.
2. Indexes, then wait until they are built.
3. The client with `class_only: false` writes (flags still off).
4. The backfill (dry run, then the real run), then the check.
5. Rules.
6. Functions with `PEERSWAP_CLASSROOM=true`, and the client with `VITE_CLASSROOM=true`, for pilot accounts only if possible.
7. Approve the pilot teachers, then watch for a week before any wider invite.

## 8. Rollback
- **Turn it off:** unset `VITE_CLASSROOM` and `PEERSWAP_CLASSROOM`. All Classroom data stays in backend-only paths and is unreachable.
- **Rules:** redeploy the previous Rules. Profiles keep a harmless `class_only` field.
- **Data:** a group can be deleted (30-day restore). Erasure works per user. The purge job does nothing while Classroom is off.

## What this plan does not do
It authorizes nothing, changes no config, and touches no production data. Each **[decision]** is a separate question for the founder.
