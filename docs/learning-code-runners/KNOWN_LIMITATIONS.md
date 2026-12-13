# Known limitations — learning code runners

## Scope and policy

- **Formative only.** Runs are shown to the learner and nothing else. Results are not graded,
  stored, sent to a server, or turned into mastery, XP or gems. Python execution is **not**
  "qualified" in the sense of `docs/learning-interactive/RUNNER_QUALIFICATION.md`: a browser result
  can be edited by the learner and can never be trusted evidence. Grading stays a founder decision
  and needs the trusted-provider path (gate C).
- **Local emulator pilot only.** `learningRunnerEnabled` requires `learningPreviewEnabled`
  (`import.meta.env.DEV` + emulators + `VITE_LEARNING_PREVIEW`) and `VITE_LEARNING_RUNNER=true`.
  A production build contains none of the runner code or Pyodide assets (checked: `dist/` has no
  match for `python_stdlib`, `learning-runner` or the runner copy).
- **Not verified on real phones.** Memory and boot time were measured on a desktop host only. The
  ≈ 6 MB first download and ≈ 30 MB idle heap must be checked on a low-end Android device before
  any wider pilot (gate B asks for this).

## Python (Pyodide 314.0.8)

- Standard library only. `loadPackage`/micropip are never called and the CSP blocks them, so
  numpy, pandas and other packages are unavailable. Modules Pyodide ships as separate packages
  (for example `sqlite3`, `ssl`, `lzma`) may raise `ModuleNotFoundError` in the browser.
- No top-level `await`, no `asyncio` event loop beyond what Pyodide's WebLoop provides, no
  threads or subprocesses, no real files outside the in-memory filesystem, no sockets
  (`urllib` reports "Host is unreachable").
- `input()` reads from the "input() uchun qiymatlar" box, one line per call, and echoes the
  value like a terminal. When the lines run out, `input()` raises `EOFError`. There is no
  interactive prompt.
- A program cannot be interrupted mid-run (no `SharedArrayBuffer`: the app is not
  cross-origin isolated). Stop and timeout discard the whole sandbox; the next run boots
  Pyodide again (≈ 1.5 s from the in-memory asset cache).
- Each run starts with fresh globals, but imported modules stay cached in a warm interpreter
  until it is recycled.
- The 256 MB ceiling is enforced on WebAssembly heap growth. Memory the browser uses outside the
  heap (JS objects created through `pyodide_js`) is not counted.
- Very fast output loops reach the output cap within milliseconds; output after the cap is lost.

## JavaScript

- Implemented and tested in the harness, but no lesson uses it: the content schema has no
  `javascript` language. Adding it is content work.
- No heap ceiling: a program that allocates aggressively is bounded only by the 5 s limit and the
  browser's own worker limits (a crash reports "unavailable").
- Output formatting is a small `console.log` look-alike (depth 3, 100 items), not Node's
  `util.inspect`. Timers that fire after the program's last `await` are not waited for.
- Code runs in strict mode inside an async function, so top-level `await` works and top-level
  `return` is allowed.

## C++

- Not executable. See `DECISIONS.md`: a real compiler (YoWASP Clang) is ≈ 26 MB compressed and
  ≈ 99 MB in memory before compiling. C++ lessons keep the edit-and-predict editor.

## Isolation details and residual risk

- The sandbox frame is a `srcdoc` iframe with `sandbox="allow-scripts"` (opaque `null` origin)
  and a meta CSP: `default-src 'none'; script-src 'sha256-…' blob: 'unsafe-eval'
  'wasm-unsafe-eval'; worker-src blob:; connect-src 'none'` and every other fetch directive
  `'none'`. Blob workers inherit this policy. `'unsafe-eval'` is required: the JavaScript runner
  *is* eval, and Pyodide uses `new Function` internally. Isolation relies on origin and CSP, not
  on forbidding eval.
- Module workers cannot start from `blob:` URLs in an opaque origin (Chrome reports an error), so
  both runners use classic workers and load Pyodide with dynamic `import()` of `blob:` URLs.
- Network, storage and nested-worker APIs are also deleted from the worker after boot (defence in
  depth). Verified from learner code, including through `pyodide_js…constructor`: `fetch`,
  `XMLHttpRequest`, `WebSocket`, `indexedDB`, `importScripts`, `Worker`, `caches` are undefined,
  `EventSource` and `import("https://…")` are blocked, `location.origin` is `null`.
- Learner code can post arbitrary messages to the frame. The page validates every message
  (type, run id, string payload), caps output itself, and renders text through React only.
- Not reviewed: browser-engine vulnerabilities (a WebAssembly or V8 escape) are out of scope for
  a client-side sandbox. The learner runs their own code in their own browser, so the main risk
  is code pasted from elsewhere; the opaque origin keeps such code away from Firebase auth tokens
  and app storage.
- The CSP is delivered by `<meta>` in `srcdoc`. If the app later adds a page-wide CSP, it must
  allow `frame-src`/`child-src` for `srcdoc` frames (about:srcdoc inherits the parent policy in
  addition to its own).

## Demo and tooling

- In-app verification in the Learning demo was manual (three programs in the Python study
  lesson). The wider security and limit probes ran in a standalone Vite harness outside the
  repository that mounts the same `CodeRunner`. There is no automated e2e test yet.
- The demo Vite process runs with `--max-old-space-size=448`. Editing its config while it runs
  triggers restarts; after two restarts it ran out of heap once during this task. Relaunch the
  demo rather than hot-editing the staged config.
- In Vite dev, `.mjs`/`.json` files fetched by URL are transformed, so the loader, Emscripten
  module and lock file are imported as lazy `?raw` chunks; the wasm and stdlib zip are `?url`
  assets.
