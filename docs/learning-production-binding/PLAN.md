# Learning and Classroom: production binding plan (7 December 2026)

Status: **a plan only.** No code, config or data is changed by this document. Choosing an option is a founder decision, and building it is a separate go-ahead. Any deploy needs its own authorization. The `production` alias (`beaming-multiplexer-qsmzh`) is not touched.

**Update, 7 December 2026:** the founder chose **option A**, and its binding layer is built (nothing deployed). See [REPORT.md](REPORT.md).

The founder asked for this after [PRODUCTION_PLAN.md](../classroom/PRODUCTION_PLAN.md) named the Learning emulator binding as the first blocker for a Classroom pilot.

## 1. What "the binding" is today
Learning (and Classroom, which reuses it) is locked to the local emulator in **three independent places**. All three would have to change.

| # | Layer | Where | What it requires today |
| --- | --- | --- | --- |
| 1 | **UI gate** | `src/features/learning/preview.ts` (`learningPreviewEnabled`) | `import.meta.env.DEV` **and** `VITE_FIREBASE_EMULATORS=true` **and** `VITE_LEARNING_PREVIEW=true`. A production build (`DEV=false`) never shows Learning, Journey, XP, gems or Classroom, whatever the other flags say. `classroomEnabled` is built on `persistenceRequested`, which is built on this. |
| 2 | **Client transport** | `src/features/learning/persistence/binding.ts` (`verifiedBinding`) | The page host is `127.0.0.1` or `localhost`; the project is `demo-peerswap-chat-ui`; the API key is `demo-peerswap-local-key`; Auth, Firestore and Functions are the emulators on ports 9197, 8187 and 5187. The Functions endpoint is built from those. |
| 3 | **Server gate and database** | `functions/src/learning/environment.ts` (`assertLearningEnvironment`, `learningDatabase`) | `FUNCTIONS_EMULATOR=true`, `PEERSWAP_LEARNING_EMULATOR=true`, the demo project, the emulator hosts and **no** `GOOGLE_APPLICATION_CREDENTIALS`. `learningDatabase()` builds a Firestore client with a fake credential, pointed at the emulator host and at the `(default)` database. Every Learning callable (`learning/callables.ts`, `v2-callables.ts`, `gem-callables.ts`) and every Classroom callable (`assertClassroomEnvironment`) goes through it. |

### The database detail that decides a lot
The production app keeps its data, **profiles included**, in a **named** Firestore database (`getDb()` in `functions/src/index.ts` refuses anything but `ai-studio-p2pswap-…`). Learning was designed against `(default)`.

Classroom **writes to profiles**: `class_only`, `classroom_index`, `classroom_limits`, `classroom_notifications` and more. So in production, Classroom must run against the **same named database as profiles**, not a separate Learning database. Learning keeps profile subcollections too (`learning_enrollments`, the XP and gems summaries), so the same applies to Learning.

## 2. Options

### Option A: Learning and Classroom go to production together
Replace the three locks with an explicit, reviewed target table: `emulator` (today, unchanged) and `production`.
- **Server:** `PEERSWAP_LEARNING_TARGET=production` accepts only:
  - not `FUNCTIONS_EMULATOR`;
  - `GCLOUD_PROJECT` = the production project;
  - the named database (through `getDb()`);
  - normal service credentials.

  The sub-features keep their own server flags (XP, gems, V2), all **off** by default.
- **Client:** `verifiedBinding` gets a production branch: the production host name and project, and `getFunctions(app, region)`. The UI gate drops `DEV` only for surfaces with a production flag.
- **Before it can ship:**
  - production Rules for every `learning_*` path;
  - the course release registry written to production (`learning_releases` today comes from an emulator seed);
  - the XP and gems policies (XP stays separate from PeerPoints; gems are emulator-only by decision);
  - a Python answer: Python earns no XP or gems and is never graded until the runner gates A–D pass.
- **Size:** large. Every Learning feature was verified only on the emulator pilot.

### Option B: Classroom first, on its own binding (recommended for a pilot)
Give Classroom its own production gate. Leave Learning on the emulator.
- **Server:**
  - `assertClassroomEnvironment` accepts either today's emulator binding or a `production` target: `PEERSWAP_CLASSROOM=true`, not the emulator, the production project, and `getDb()` for the named database (where profiles already live).
  - `learningDatabase()` stays emulator-only and untouched.
- **Learning lesson assignments** (phase 3) read Learning enrollments, which do not exist in production. In production the server refuses the `learning_lesson` kind (a new reason, for example `learning_unavailable`), and the task form hides "O‘rganish darsi". Practical tasks, review, grading, posts, files, attendance, similarity, safety and class-only mode need nothing from Learning.
- **Client:**
  - `classroomEnabled` stops depending on `learningPreviewEnabled`. It becomes `VITE_CLASSROOM=true` plus a Classroom binding: the emulator branch as today, or production with the normal app and `getFunctions(app, region)`.
  - The `/groups` routes and navigation stay behind that flag.
- **Size:** medium. It is one gate, one client switch and one disabled assignment kind, plus tests for the gate matrix (emulator OK; production OK; a mixed or partial environment refused).
- **What it does not fix:** Learning itself stays emulator-only. The rest of [PRODUCTION_PLAN.md](../classroom/PRODUCTION_PLAN.md) still applies: Cloud Storage for files, virus scanning, the backfill before the Rules, staging, the legal review.

### Option C: Wait
Keep everything on the emulator until Learning is ready for production, then do Option A once. This costs nothing now, but there is no pilot until then.

## 3. Recommendation
**Option B.** A learning center pilot needs groups, tasks, review, grades and attendance. None of these need Learning. B reuses `getDb()`, which already guards production, and keeps every Learning lock exactly as it is. The emulator path stays the default, so today's tests and demos keep working. Lesson assignments come back when Learning ships (Option A later).

## 4. Build steps for Option B (after a founder go-ahead)
1. **Server gate:** a `classroomTarget(env)` function returning `emulator`, `production` or a refusal, used by `assertClassroomEnvironment` and by a new `classroomDatabase()`. The emulator branch calls today's `learningDatabase()`; the production branch calls `getDb()`. Unit tests cover the whole environment matrix.
2. **`learning_lesson` off in production:** a server refusal and a hidden form option. Emulator tests for both targets where possible; unit tests for the refusal.
3. **Client switch:** `classroomEnabled` and the call path no longer depend on `learningPreviewEnabled`, and the production build includes Classroom behind `VITE_CLASSROOM`. Build checks: with the flag off the bundle behaves as today; with it on in an emulator build the browser test still passes.
4. **Staging rehearsal:** needs a staging Firebase project, a **[decision]**; none exists today. Deploy indexes, the backfill, Rules and functions there in the order of PRODUCTION_PLAN.md §7, and run the browser test against it with synthetic accounts.
5. **Production:** only with separate authorization for each deploy step.

## 5. Risks
- **Two bindings:** Classroom's and Learning's differ until Option A. This is mitigated by keeping the emulator branch of both identical to today.
- **Named database:** every Classroom path then lives next to production profiles. The Rules already deny all of them (`if false`), and the emulator Rules tests cover that list.
- **Credentials:** the production branch uses normal service credentials, unlike the emulator branch's deliberate refusal. The gate must refuse a production credential together with emulator hosts (a mixed environment), and the tests must prove it.
