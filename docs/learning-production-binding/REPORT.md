# Learning and Classroom: production binding, built (7 December 2026)

The founder chose **option A** of [PLAN.md](PLAN.md): Learning and Classroom go to production together. This task builds only the **binding layer**. Nothing is deployed, no config, Rules or Auth setting is changed, and the `production` alias is not touched. The emulator stays the default: with no new variable set, every path behaves exactly as before.

## What changed
### Server (`functions/src/learning/environment.ts`)
- **`PEERSWAP_LEARNING_TARGET`** picks the binding: unset or `emulator` (today) or `production`. Any other value is refused.
- The target is **fixed when the process loads**. A later environment that asks for another target is refused, so one process can never serve both.
- **Production gate** (`assertProductionEnvironment`) accepts only:
  - `GCLOUD_PROJECT` = `beaming-multiplexer-qsmzh` (and `GOOGLE_CLOUD_PROJECT`, `FIREBASE_CONFIG.projectId` if set);
  - `PEERSWAP_LEARNING_REGION` = `us-central1`;
  - `FIRESTORE_DATABASE_ID`, if set, = the named app database.

  It refuses a **mixed environment**: `FUNCTIONS_EMULATOR=true`, `PEERSWAP_LEARNING_EMULATOR`, any emulator host or `PEERSWAP_LEARNING_FUNCTIONS_HOST`.
- **`learningDatabase()`** in production uses the default Admin app and the **named database**, where profiles live (the same one `getDb()` uses). The emulator branch is unchanged.
- Values that depend on the binding now follow the loaded target:
  - `learningCors`: the loopback pattern on the emulator; `true` in production, like the app's other callables (Auth is still checked);
  - `learningProject`: the ID-token audience and issuer check in `actorOf`, and the release digest in `publication.ts`;
  - `learningBinding`: the attempt-token binding.
- Every Learning and Classroom callable uses `learningCors`.
- **Stays emulator-only**, whatever the flags say:
  - **XP**: `learningXpActivation` returns nothing outside the emulator;
  - **gems**: refused with `gems_disabled` (ADR: production needs its own decision).
- Python is unchanged: it earns no XP or gems and is never graded.

### Client
- **`learningProductionBuild`** (`src/features/learning/preview.ts`) is true only in a **non-dev, non-emulator** build with `VITE_LEARNING_PRODUCTION=true`.
- **`learningPreviewEnabled`** is now "emulator dev build, or production build", plus `VITE_LEARNING_PREVIEW=true` as before. Classroom follows through `persistenceRequested` and `VITE_CLASSROOM`.
- **Off in a production build:** XP, gems, the in-browser runner and the course lab.
- **`verifiedBinding`** has a production branch. It needs:
  - the default app with the production project and auth domain;
  - no emulator setting at all;
  - a host that is not loopback.

  It then calls Functions in `us-central1`. The emulator branch is unchanged.
- The lazy V2 catalog, course page, journey scene and immersive lesson load in a production build too (they were `DEV`-only).

## Tests
- `functions/test/learning-binding.test.mjs` (new), the gate matrix:
  - an emulator process keeps today's binding and refuses unknown targets and a production environment;
  - a production process (a child process) accepts a clean production environment;
  - it refuses a missing or emulator target, every emulator setting, the wrong project, database or region, and a bad `FIREBASE_CONFIG`;
  - it reports CORS `true`, the production project and binding, and no XP.
- `test/learning-persistence.unit.test.mjs`: the production client binding, and that neither branch accepts the other's app.

## Verification (7 December 2026, emulator and local builds only)
| Check | Result |
| --- | --- |
| `npm --prefix functions test` | 130 pass (2 new) |
| `npm run test:unit` | 364 pass (1 new) |
| `npm run test:emulator` | 50 pass |
| `npm run typecheck` | pass |
| `npm run lint` | 0 errors; 13 baseline warnings |
| `npm run build` | pass; also with `VITE_LEARNING_PRODUCTION=true` and the Learning flags |
| `node scripts/learning-demo/verify-profiles.mjs classroom` | pass |

The production branch has never run against a real project. It is covered only by the unit tests above.

## Still needed before anything ships (each a separate decision or authorization)
1. **Who gets in:**
   - `actorOf` still requires the `learningPilot` custom claim, for Learning **and** Classroom;
   - no UI sets it. **[decision]** who holds it and how it is set (the same applies to the `admin` claim for moderators). Option 3 was chosen and built: Classroom no longer needs the claim, and moderators grant Learning access on `/groups/admin` ([CLAIMS_PLAN.md](CLAIMS_PLAN.md)). Still open: who the first `admin` accounts are.
2. **Course releases in production:**
   - `learning_releases` and `learning_v2_releases` are written by the emulator seed today;
   - a reviewed way to write them to the named database is needed.
3. **Secrets:**
   - `PEERSWAP_LEARNING_KEYS` and `PEERSWAP_LEARNING_ACTIVE_KEY` sign attempts;
   - in production they belong in Secret Manager, never in a file.
4. **Function env:**
   - `PEERSWAP_LEARNING_TARGET=production`, `PEERSWAP_LEARNING_REGION=us-central1`;
   - `PEERSWAP_LEARNING_V2` and `PEERSWAP_CLASSROOM` as decided.
5. **Client build:** `VITE_LEARNING_PRODUCTION=true`, `VITE_LEARNING_PREVIEW=true`, `VITE_LEARNING_PERSISTENCE=true`, and `VITE_LEARNING_V2` / `VITE_CLASSROOM` as decided.
6. **Rules:**
   - `firestore.rules` has the Learning paths (backend collections `if false`), **but** `canReadLearning` pins the token to the demo project, so the client's enrollment reads fail in production until that Rules change is authorized (see [CLAIMS_PLAN.md](CLAIMS_PLAN.md) §1);
   - deploying them follows the order in [../classroom/PRODUCTION_PLAN.md](../classroom/PRODUCTION_PLAN.md) §3 (the `class_only` backfill first).
7. **Staging:** a separate Firebase project. **[decision]** None exists.
8. **XP and gems in production:** separate decisions. Both are locked off in code until then.
9. The rest of PRODUCTION_PLAN.md: Cloud Storage for files, virus scanning, legal review and an account-deletion flow.

## Rollback
- Leave `PEERSWAP_LEARNING_TARGET` and `VITE_LEARNING_PRODUCTION` unset. That is today's behavior: the production build shows no Learning or Classroom, and the server refuses anything but the emulator.
- Reverting the commit restores the previous code exactly.
