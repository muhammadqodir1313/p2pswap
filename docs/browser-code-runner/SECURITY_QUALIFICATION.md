# Security qualification: browser Python runner

Date: 5 December 2026. Scope: formative Python exercises in the Learning workspace. The runner is enabled only on the local emulator pilot: `import.meta.env.DEV`, `VITE_FIREBASE_EMULATORS`, `VITE_LEARNING_PREVIEW` and `VITE_LEARNING_RUNNER` must all be set. The production build contains no runner code and no Pyodide files (`dist/` was checked: 0 matches).

**Verdict: PASS for formative, untrusted-output use on the local pilot.** Every isolation check below was demonstrated in installed Chrome by `e2e/learning-runner.browser.mjs`, which passed 22 of 22 checks. Results are still client-reported, so the runner is **not** qualified for grading, mastery, XP, gems or receipts.

## Runtime and supply chain

| Item | Value | Evidence |
|---|---|---|
| Runtime | Pyodide **314.0.8** (CPython in WebAssembly). This is the latest version on npm; checked with `npm view pyodide version` on 5 December 2026. | `package.json` pins the exact version. |
| Package integrity | npm `dist.integrity` `sha512-74Wq1kXO…` equals the `package-lock.json` entry. | `npm view pyodide@314.0.8 dist.integrity` |
| Hosting | Self-hosted from the npm package. No CDN, and no external runner provider. | `sandbox-transport.ts` |
| Runtime file integrity | **New.** The page hashes all five runtime files with SHA-256 before anything reaches the sandbox: `pyodide.mjs`, `pyodide.asm.mjs`, `pyodide.asm.wasm`, `python_stdlib.zip` and `pyodide-lock.json`. If any digest differs from the pinned value, loading fails closed: no frame is created and no code runs. | `runtime-integrity.ts`; unit test `learning-runner-integrity`; e2e "tampered runtime fails closed" (one flipped wasm byte) |
| Packages | None. `micropip` and `numpy` are not importable, and `loadPackage` has no network. | e2e probe |

## Isolation architecture

```
App page (app origin, Firebase auth)
  └─ <iframe sandbox="allow-scripts" srcdoc>   opaque origin "null"; meta CSP:
       default-src 'none'; script-src 'sha256-<frame.js>' blob: 'unsafe-eval' 'wasm-unsafe-eval';
       worker-src blob:; connect-src 'none'; …
       └─ classic Worker (blob:)             inherits the CSP; network, storage and worker APIs deleted
            └─ Pyodide, jsglobals = {}         learner code runs here only
```

- Learner code never runs in the app origin, the app's window or the frame document. It also never runs on the Windows host: everything stays inside Chrome's renderer sandbox (the e2e launches Chrome with `chromiumSandbox: true`).
- The page and the sandbox talk over one `MessageChannel`. The page accepts only typed events (`ready`, `stdout`, `stderr`, `done`, `output-limit`, `crash`, `load-error`) whose run id matches the current run. It enforces every limit itself.

## Demonstrated checks (Chrome, synthetic code)

| Check | Result |
|---|---|
| The sandbox frame's `sandbox` attribute is `allow-scripts`, and `contentDocument` is `null` from the page. | ✅ |
| Inside the frame, the origin is `null`. These are all blocked: `fetch` (CSP), `localStorage`, `document.cookie` (no app cookie), `parent.document`, `parent.localStorage` and `indexedDB`. | ✅ |
| Learner code, **including after escaping to the worker's JavaScript global** through `to_js([]).constructor.constructor`, sees origin `null`. It also sees `undefined` for `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `importScripts`, `indexedDB`, `caches`, `localStorage`, `sessionStorage`, `document`, `parent`, `firebase` and `Worker`. | ✅ |
| `pyodide.code.run_js` is unusable, because the JS globals object is empty. | ✅ `ImportError` |
| Network attempts are refused: dynamic `import()` of a local URL, `pyodide.http.open_url` and `urllib.request.urlopen`. A local beacon server received **0 requests**. | ✅ |
| `os.environ` contains no Firebase, token or key variables. The app's localStorage canary value never appears in learner output. | ✅ |
| Running and testing code makes no Cloud Function request. | ✅ |
| Infinite loop: a page-side 5 s limit discards the frame and worker. The next run boots a fresh sandbox. | ✅ stopped at 5.4 s |
| Output flood: output is capped at 20 000 characters and 1 000 lines, and the run is stopped. | ✅ |
| Memory: WebAssembly heap growth is refused above 256 MB, and the run ends with `MemoryError`. | ✅ |
| Stop: the frame is removed, which terminates the worker. | ✅ 30 ms |
| Reset environment: module state that survives warm runs (`sys.peerswap_marker`) is gone after Reset. | ✅ |
| Repeated warm runs: 5 runs reuse one sandbox. | ✅ |

## What is not claimed

- **Output is untrusted.** Learner code that escapes to the worker global can post forged `stdout` or `done` messages to the page. That can only change what the learner sees in their own tab. For this reason, public test results are computed and shown in the browser only, and are never stored, sent or rewarded. They are not an assessment receipt.
- **Not a server boundary.** Trusted grading, Python mastery and Python XP need a server-side qualified runner. That is out of scope.
- **Time limits are wall-clock limits enforced in the page.** A busy worker cannot be interrupted; it is discarded and rebuilt instead.
- **The pilot only.** The runner is enabled only in the local dev build with emulators. A production rollout needs a separate decision, plus a real HTTP CSP header for the app page.
