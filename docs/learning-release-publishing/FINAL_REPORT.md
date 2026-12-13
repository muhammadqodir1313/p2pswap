# Learning release publishing (8 December 2026)

The founder chose "Kurs relizlari" as the next step after the production binding ([../learning-production-binding/REPORT.md](../learning-production-binding/REPORT.md)). Learning cannot run against a database until its **release control documents** exist there, and until now only the emulator seed and the demo session wrote them.

Emulator only. Nothing is deployed, and no production data is touched.

## What the controls are
| Document | Fields | Read by |
| --- | --- | --- |
| `learning_releases/{releaseId}` (one per course in the registry) | `schemaVersion: 1`, `manifestDigest`, `status` (`published`, `archived` or `withdrawn`) | `functions/src/learning/service.ts` |
| `learning_v2_releases/{pilot.id}` | `schemaVersion: 2`, `digest`, `status: "published"` | `functions/src/learning/v2-service.ts` |

The callables refuse a course whose control is missing or has another digest. The Rules deny every client access to both collections.

**The v1 digests include the project** of the loaded target (`learningProject`), so the emulator and production digests differ. A run must load the same target as the functions it serves.

## What was built
- **`functions/src/learning/releases.ts`**: `publishReleases(db, { dryRun, v2 })`.
  - It creates the missing controls in one transaction.
  - It never changes an existing one. A control with the right digest is left alone, so a status that was changed on purpose (for example `withdrawn`) stays.
  - A control with **another digest aborts the whole run** before anything is written.
  - `cpp-fundamentals-v1` and `interface-fundamentals-v1` start `archived`, as the seed did; every other course starts `published`.
- **`scripts/learning-publish-releases.mjs`** runs it, with `--dry-run`.
  - It refuses anything except a local Firestore emulator with a `demo-` project, no service-account credentials and no `PEERSWAP_LEARNING_TARGET`.
  - A production run needs its own authorization. It would also need `PEERSWAP_LEARNING_TARGET=production` and the named app database, and the guard lifted deliberately.
- **`scripts/seed-learning-emulator.mjs`** now uses the same writer, for v1 only. The demo session still writes the V2 control when V2 is on, so there is one source of truth for v1 and the demo flow is unchanged.

## Verification (8 December 2026)
| Check | Result |
| --- | --- |
| `npm --prefix functions test` | 131 pass |
| `npm run test:unit` | 361 pass |
| `npm run test:emulator` | 52 pass (1 new) |
| `npm run typecheck`, `npm run lint`, `npm run build` | pass, 0 lint errors |
| `scripts/learning-publish-releases.mjs` on an emulator | dry run, a real run, then a second run that creates nothing |
| Classroom browser test (it seeds through the new writer) | pass |

Another session had uncommitted Learning course work (a DSA course) in the same folder during these runs, so the counts include it. See also [KNOWN_LIMITATIONS.md](KNOWN_LIMITATIONS.md).

The emulator test covers:
- a dry run writes nothing;
- a real run creates every control, with the right digests and archived courses;
- a second run writes nothing, and keeps a `withdrawn` status;
- another digest aborts the run, and a missing control is not recreated.

## Rollback
Revert the commit. The seed then goes back to its own copy of the same logic. Controls that were already written stay valid, because they hold the same data.
