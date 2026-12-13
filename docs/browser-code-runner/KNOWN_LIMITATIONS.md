# Known limitations: browser-code-runner

1. **Results are client-reported.** Learner code can reach the worker's JavaScript global and post forged output to its own page. Public-test verdicts are therefore formative only: they are computed in the browser, never stored or sent, and earn 0 XP, 0 gems and no mastery or receipts. Trusted grading needs a server runner, which is out of scope.
2. **Local pilot only.** The runner needs `DEV`, the emulators, `VITE_LEARNING_PREVIEW` and `VITE_LEARNING_RUNNER`. The production build contains none of it. A production rollout needs:
   - a founder decision;
   - an HTTP CSP header on the app;
   - a review of asset caching.
3. **Wall-clock limits.** The run limit (5 s) and load limit (45 s) are measured in the page. A stuck program is not interrupted: its frame and worker are discarded, so the next run pays a fresh boot. The first recovery run took about 2.9 s.
4. **State between warm runs.** Each run gets fresh globals, but imported modules and `builtins` changes survive until a timeout, Stop or **Muhitni tiklash** (Reset environment). Public tests run in the same warm sandbox, one after another.
5. **Test-mode `input()`.** In public tests, `input()` ignores its prompt and stdin is not echoed, so stdout holds only what the program prints. Ordinary Run echoes stdin like a terminal. The comparison ignores line endings and trailing spaces only.
6. **Only three lessons have public tests:** `py-variables`, `py-convert` and `py-arithmetic`.
   - Their briefs add an explicit input/output format to the lesson activity.
   - A content author should review the wording and extend coverage.
   - The tests use only stdin and stdout; they do not test functions.
7. **Dev-server memory.** The demo launcher's Vite heap limit was 448 MB, and that was not enough once the Pyodide files were transformed. It is now 768 MB, but only when `VITE_LEARNING_RUNNER=true`. Node versions are unchanged.
8. **Stale status after tests.** After **Testlarni ishga tushirish**, the main console still shows the previous ordinary run. Cosmetic only.
9. **Not re-verified here:**
   - `RUNNER_QUALIFICATION.md` gate B still needs explicit founder approval before the flag is used beyond the local pilot.
   - The JavaScript runner (`javascript.worker.js`) was not changed or re-qualified in this task.
