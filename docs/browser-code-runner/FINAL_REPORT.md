# Browser code runner: final report

Date: 5–6 December 2026. Nothing was committed, pushed or deployed. Only the local emulators and synthetic code were used; production Firebase and the Demo Day data were not touched. No Figma work was done, no external runner provider was used, and nothing was paid for.

**Verdict: the isolated browser Python runner works and passes its security qualification for formative use on the local pilot.** See SECURITY_QUALIFICATION.md. Trusted grading, Python mastery and Python XP remain out of scope.

## 1. Runtime qualification

- **Pyodide 314.0.8.** It is the latest version on npm (checked on 5 December 2026). Its package integrity in the lock file matches the registry value.
- **Self-hosted.** The runtime comes from the npm package; no CDN is used. Packages cannot be installed.
- **New: SHA-256 check of the five runtime files before boot.** A mismatch fails closed. The unit test `learning-runner-integrity.unit.test.mjs` also fails if `node_modules` drifts from the pinned digests.

## 2. Actual execution

The runner executes real CPython in WebAssembly. Shown in Chrome:
- stdout;
- syntax errors;
- runtime errors, with the traceback trimmed to `main.py`;
- deterministic stdin, with `EOFError` when input runs out;
- 5 repeated warm runs.

No execution result is faked: every status comes from the sandbox or from the page-side limits.

## 3. Isolation

Three layers, all verified in Chrome:
1. An iframe with `sandbox="allow-scripts"`, which gives it an opaque origin.
2. A meta CSP with `connect-src 'none'` and only the hashed bootstrap script.
3. A blob Worker with network, storage and worker APIs deleted, running Pyodide with an empty JS globals object.

Even after learner code escaped to the worker's JavaScript global, it found:
- no network: a beacon server received 0 requests;
- no storage or cookies;
- no `document` or `parent`;
- no Firebase or credentials;
- an origin of `null`.

## 4. Cancellation and limits

| Limit | Value |
|---|---|
| Run time | 5 s, enforced by the page |
| Output | 20 000 characters and 1 000 lines |
| Source size | 20 000 characters |
| Input (stdin) | 2 000 characters |
| Memory | 256 MB heap |

- **To‘xtatish** (Stop) removes the frame and its worker: 30–54 ms.
- An infinite loop stops at 5.4 s and the next run recovers in about 3 s.
- **New: Muhitni tiklash** (Reset environment) discards all runtime state.

## 5. Formative public tests

- **New:** `runner/public-tests.ts` and `v2/python-public-tests.ts` add an "Ochiq testlar" section for three lessons: `py-variables`, `py-convert` and `py-arithmetic`.
- Each test shows the input ("Kiritish"), the expected output ("Kutilgan chiqish") and the learner's output ("Sizning chiqishingiz"), plus a pass/fail summary.
- Tests run in the sandbox in test mode: no stdin echo, and `input()` prompts are not printed.
- The comparison runs in the browser and its result is never trusted: it is not stored or sent, and gives 0 XP, 0 gems, no mastery and no receipts. The e2e confirms that no Function call is made.

## 6. Browser integration

- **Smallest useful change.** `CodeRunner` gets a `tests` prop and Reset; `PythonEditor` passes the lesson's tests.
- **Unchanged:**
  - drafts ("Qoralama shu qurilmada saqlandi" is checked);
  - Crafted design and palette (existing tokens only);
  - lesson bites, the hint ladder and gems (not touched);
  - navigation.
- All new strings are Uzbek.
- Axe finds 0 violations in the runner.
- At 390 px, Run, Reset and Tests are 44 px touch targets, with no horizontal overflow.

## 7. Performance (Chrome, local dev server)

| Measure | Run 1 | Run 2 |
|---|---|---|
| Cold first run (download, hash check, boot, run) | 2 465 ms | 3 455 ms |
| Warm run (click to result) | 61–80 ms | 69–78 ms |
| Infinite-loop timeout | 5 423 ms | 5 454 ms |
| First run after a discard | 2 933 ms | 3 457 ms |
| Stop (cancel) | 30 ms | 54 ms |

**Lazy loading.**
- No runner, sandbox or Pyodide request on Home, Dashboard, Discover (`/matches`), Catalog, Journey or the course page.
- Opening the code editor does not download the runtime bytes; they load only on the first Run.
- The production build contains no Pyodide at all.

## 8. Verification

| Check | Result |
|---|---|
| `npm run typecheck` | ✅ |
| `npm run lint` | ✅ 0 errors, 13 existing warnings |
| `npm run test:unit` | ✅ 352/352 (8 new runner tests) |
| `npm run build` | ✅ |
| Profile `runner` (`e2e/learning-runner.browser.mjs`, new) | ✅ 22/22 checks, passed twice |
| Regression profiles `rebuild` and `crafted` | ✅ |

## Changed files

- **New:**
  - `src/features/learning/runner/runtime-integrity.ts`
  - `src/features/learning/runner/public-tests.ts`
  - `src/features/learning/v2/python-public-tests.ts`
  - `e2e/learning-runner.browser.mjs`
  - `test/learning-runner-integrity.unit.test.mjs`
  - `test/learning-runner-tests.unit.test.mjs`
- **Changed:**
  - `sandbox-transport.ts`: the integrity check.
  - `session.ts`: run modes and `reset()`.
  - `sandbox/python.worker.js`: test mode.
  - `useCodeRunner.ts`, `CodeRunner.tsx`, `copy.ts`, `runner.css`.
  - `v2/PythonEditor.tsx`.
  - `scripts/learning-demo/profiles.mjs`: the `runner` profile.
  - `scripts/learning-demo/launch.mjs`: Vite heap of 768 MB for the runner profile only.

## 9. Remaining blockers

- **Founder approval** to use the runner beyond the local pilot (RUNNER_QUALIFICATION gate B).
- **Trusted grading** needs a server-side runner. Until then, results cannot become mastery, XP, gems or receipts.
- **Production rollout** needs an HTTP CSP header and a separate deploy decision.

Smaller limitations are listed in KNOWN_LIMITATIONS.md.

## Evidence

`docs/browser-code-runner/evidence/` (screenshots are gitignored) and `browser-code-runner.zip` contain:
- screenshots 01–06;
- `isolation-probe.txt`;
- `summary.json`, with the metrics and the 22 checks;
- the suite log.
