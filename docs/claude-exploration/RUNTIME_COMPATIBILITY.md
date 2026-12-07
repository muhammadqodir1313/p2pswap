# Runtime compatibility

## Intended runtimes

| Source | Application (root) | Firebase Functions |
| --- | --- | --- |
| `.nvmrc` | `24.22.2` | — |
| `functions/.nvmrc` | — | `22.23.4` |
| `package.json` `engines.node` | `>=24.12.0` | `"22"` |
| Lockfile root `engines` (lockfileVersion 3) | `>=24.12.0` | `"22"` |
| Firebase `runtime` | — | `nodejs22` in `firebase.test.json`, `firebase.chat-test.json`, `firebase.d4-qa.json` and `firebase.demoday.json`. The production `firebase.json` sets no runtime, so the CLI takes it from `functions/package.json` `engines` (22). |
| CI configuration | None: no `.github/`, GitLab, Circle, Azure or similar config exists | None |

**Conclusion.** The app and its tooling target Node 24.22.2, and Firebase Functions target Node 22.23.4. The versions are consistent across every source above. Nothing was changed.

The earlier session ran everything on the system Node, **v26.13.0** (`C:\Program Files\nodejs`). That version matches neither pin.

## Runtimes used for verification

No version manager is installed (nvm, fnm, Volta and nvs are all absent), and the system has only Node 26. A bounded search found portable copies of **exactly the pinned versions** that earlier PeerSwap QA phases left in the user's temp folder:

| Version | Path | Authenticode |
| --- | --- | --- |
| 24.22.2 | `%LOCALAPPDATA%\Temp\peerswap-phase2-runtime\24.22.2\package\bin\node.exe` | Valid — CN=OpenJS Foundation |
| 22.23.4 | `%LOCALAPPDATA%\Temp\peerswap-phase2-runtime\22.23.4\package\bin\node.exe` | Valid — CN=OpenJS Foundation |

Earlier project reports document using these same runtimes for the same split: Node 22 for Functions, Node 24 for the frontend and emulator CLI. See `docs/CALENDAR_2_0_B2_1_REPORT.md`, `docs/DEMO_DAY_EDTECH_MVP_REPORT.md` and `docs/D4_0D_2_SANDBOX_PREPARATION.md`. They were reused unchanged, and nothing was installed or downloaded.

The runs used the system `npm-cli.js` (npm 11.20.0), executed by the pinned `node.exe`, with that binary's directory first on `PATH`. A check confirmed that npm child processes report the pinned version: `npm exec -c "node -v"` printed `v24.22.2` and `v22.23.4` respectively.

**Blocker note.** These runtimes live in a temp folder, so OS or disk cleanup can remove them. For durable verification, install Node 24.22.2 and 22.23.4 through an approved version manager. Installing one was not authorized in this task.

## Results

See [TEST_REPORT.md](TEST_REPORT.md). Every check passes on its intended runtime. The Node 26 results from the earlier session match.

## functions/lib build artifacts

### Policy

- `functions/lib` is **not ignored**. Root `.gitignore` has no `lib` rule, and there is no `functions/.gitignore`.
- At the baseline only 2 files were tracked: `lib/index.js` and `lib/index.js.map`, first committed in `558e6f5` (Oct 2026). Tracking appears to be inherited, not a deliberate policy. No document states that compiled output must be committed.
- **Deploys never use the committed output.** `firebase.json` predeploy runs `npm --prefix functions run prepare:deploy` (`functions/scripts/prepare-deploy.cjs`). That script compiles into a fresh `.deploy-build-*` directory, removes stale generated files, writes a SHA-256 `build-manifest.json` and swaps it in as `lib`. `functions/test/deploy_preparation.test.mjs` covers this, including a deliberate compile failure. That failure explains the expected `error TS2322` line in the test output.

### Parity with current source

- Rebuilding with `tsc` on Node 22.23.4 (`npm --prefix functions test` runs `pretest: npm run build`) left `git status` clean. **The committed `lib/**/*.js` output is byte-identical to a fresh compile of the current `functions/src`.**
- Every one of the 40 `src/**/*.ts` files has a compiled counterpart.
- Entry point wiring:
  - `index.ts` imports `./session-availability`, `./activity-counts`, `./learning/callables` and `./learning/v2-callables`.
  - `calendar-v2/*` is reached through `activity-counts.ts`.
  - Learning V1 exports 8 callables (`getLearningSession`, `enrollLearningCourse`, `begin/submitVerifiedLearningAttempt`, `requestLearningErase`, `getLearningXpSummary`, `reconcileLearningXp`, `repairLearningXpSummary`).
  - V2 exports 6 (`get/enroll/begin/submit/cancel/markLearningV2`).

### Stale tracked leftovers

`bbf7e98` committed two files from an older 12 Nov 2026 build:

| File | Issue | Live? |
| --- | --- | --- |
| `functions/lib/calendar.js` (+ `.map`) | No `functions/src/calendar.ts` exists now. `tsc` does not delete outputs whose source was removed. | No. Nothing in `lib` requires it, and `prepare:deploy` would drop it. |
| `functions/lib/build-manifest.json` | Lists 13 inputs, including the removed `src/calendar.ts`; the current source has 40 files. Only `prepare:deploy` regenerates it, and plain `tsc` does not. | No. Deploy preparation rewrites it. |

Neither file affects tests, emulators or deploys. They make the tracked `lib` folder slightly misleading. The cleanup decision is listed in [KNOWN_LIMITATIONS.md](KNOWN_LIMITATIONS.md); no change was made.
