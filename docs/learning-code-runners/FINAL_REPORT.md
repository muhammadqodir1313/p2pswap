# Learning code runners — final report

Task: `learning-code-runners` (4 December 2026). Status: **implemented behind
`VITE_LEARNING_RUNNER`, local emulator pilot only. Not committed, pushed or deployed.**

## Outcome

- **Python** runs in the browser with Pyodide 314.0.8 inside an isolated sandbox: Run button,
  live output console, `input()` values, Python tracebacks trimmed to the learner's `main.py`
  frames, Stop, and clear status messages in Uzbek.
- **JavaScript** has a working sandboxed runner (console capture, top-level `await`, line numbers
  in errors). No lesson uses JavaScript yet; the content schema has no `javascript` language.
- **C++** is not executable in the browser. A real compiler costs ≈ 26 MB compressed and ≈ 99 MB
  in memory before the first compile; the small interpreter option is unmaintained and incomplete.
  See [DECISIONS.md](DECISIONS.md).
- **HTML/CSS preview and SQL** were already sandboxed and are unchanged; the SQL worker pattern
  (worker + page-side deadline) was reused.
- **No grading, no rewards.** Nothing calls a callable, writes Firestore, or touches mastery,
  XP, gems or PeerPoints. The console says so: "Natija baholanmaydi, XP va gem bermaydi."
- No backend, Firestore Rules, Auth, Firebase config, runtime pin or palette change.

## How it works

```
page (app origin)                         sandbox iframe (sandbox="allow-scripts", origin null)
 useCodeRunner ─ createRunnerSession  ──►  frame.js (hashed inline bootstrap, meta CSP)
   • 5 s run limit, 45 s load limit          └─ classic Worker from blob:
   • 20 000 chars / 1 000 lines cap              python.worker.js: Pyodide from in-memory bytes,
   • validates every event                       heap growth capped at 256 MB, APIs removed
   • discards the iframe on timeout,             javascript.worker.js: AsyncFunction + console
     overflow, memory error, crash, Stop
 sandboxTransport ─ fetches self-hosted runtime bytes once, posts them over a MessageChannel
```

- Runtime files come from the pinned npm package (`pyodide@314.0.8`, `--save-exact`). Vite
  emits the wasm and stdlib as same-origin assets and the JS loader, Emscripten module and lock
  file as lazy `?raw` chunks. Nothing is loaded from a CDN; the sandbox has `connect-src 'none'`
  and receives the runtime as bytes. Assets are downloaded only on the first **Run**.
- Pinned artifact hashes (SHA-256):
  - `pyodide.mjs` `1bb8cc14f9405aaa7cd4e00c12edd0a8539de9cc026618d6ee5a9663f367dc70`
  - `pyodide.asm.mjs` `22514b8be6980e28a02c8b1d6387ce8dfe666fc4edf8d547cff5dce29ff4d972`
  - `pyodide.asm.wasm` `e14d49ceca9b4a0e274ea918f3a898de2d3880b6e5573a6cfe1a2267ecc70329`
  - `python_stdlib.zip` `2bd3394a145bfbbe5bbc9d9d6ab9136abbb986c6fef6c142b3a2962227aa5c28`
  - `pyodide-lock.json` `5dc2fc119108bc148c7457dc86e7675b5c87e1cafd420b9c34c1eaef7b36c010`

## Runner gates (`docs/learning-interactive/RUNNER_QUALIFICATION.md`)

| Gate | Before | After | What this task changed |
| --- | --- | --- | --- |
| A · Research | PARTIAL | PARTIAL | Pyodide release, licence (MPL-2.0) and sizes confirmed; provider terms (C) untouched. |
| B · Browser formative runtime | BLOCKED | **PARTIAL** | Pinned artifact set with hashes, isolated opaque-origin runtime, bounded runs, cancellation, fail-closed network and storage, output caps: demonstrated on desktop Chrome. Open: founder approval of the artifact set, mobile stability. |
| C · Trusted provider | BLOCKED | BLOCKED | Needs an approved provider account; out of scope (no backend changes). |
| D · Mastery and XP | BLOCKED | BLOCKED | Depends on C. Python still earns no mastery, XP or gems. |

## Files

New, all under `src/features/learning/runner/`:
`flags.ts`, `limits.ts`, `output.ts`, `session.ts`, `sandbox-transport.ts`, `useCodeRunner.ts`,
`CodeRunner.tsx`, `copy.ts`, `runner.css`, `sandbox/frame.js`, `sandbox/python.worker.js`,
`sandbox/javascript.worker.js`. Tests: `test/learning-runner.unit.test.mjs`.

Minimal hooks in existing files:
- `src/features/learning/v2/PythonEditor.tsx` — with the flag, the disabled "Run Python" button and
  "secure runner required" note are replaced by the runner; without it, the UI is unchanged.
- `src/features/learning/workspace/ProgrammingLab.tsx` — Python lessons in the immersive
  workspace get the runner (help text `learning.workspace.runnerHelp`).
- `src/lib/i18n/locales/uz.json`, `en.json` — one key, `learning.workspace.runnerHelp`.
- `scripts/learning-demo/launch.mjs` — passes `VITE_LEARNING_RUNNER` to the demo.
- `scripts/learning-demo/vite.config.mts.template` — with the runner flag, resolves `pyodide/*`
  through the stage's `node_modules` junction.
- `package.json`, `package-lock.json` — `pyodide` 314.0.8 (exact).
- `docs/learning-interactive/RUNNER_QUALIFICATION.md` — gate B evidence and status.

## Verification (Node 24.22.2)

| Check | Result |
| --- | --- |
| `npm run typecheck` | pass |
| `npm run lint` | pass (0 errors; 13 pre-existing warnings in other files) |
| `npm run test:unit` | pass, 344 tests, including 11 runner tests (timeout, load timeout, character and line output caps, sandbox overflow signal, memory recycle, stale and malformed events, cancel, size limit, traceback trimming) |
| `npm run build` | pass; production output contains no runner code or Pyodide assets |

Browser checks (Chrome in the Claude browser pane, standalone Vite harness mounting
`CodeRunner` from the repository, real sandbox and Pyodide):

| Python program | Result |
| --- | --- |
| `print("salom", 2 + 3)` cold / warm | `salom 5`, 1.46 s cold (≈ 3.2 s first ever), 2 ms warm |
| `input()` ×2 with "Ali", "20" | `Ism: Ali` / `Salom, Ali` / `20` / `21` |
| `input()` with no values | `EOFError`, trimmed traceback |
| `print(x / 0)`, unclosed `(` | `ZeroDivisionError`, `SyntaxError` with `main.py` line |
| `bytearray(400 MB)` | `MemoryError`; sandbox recycled; next run ok |
| `while True: print(...)` | stopped at the output cap in 6 ms, truncated marker |
| `while True: pass` | stopped at 5 s; next run ok in 1.65 s |
| infinite recursion | `RecursionError`, sandbox still usable |
| `urllib.request.urlopen(...)` | `URLError: Host is unreachable` |
| `import js` | empty namespace |
| escape through `pyodide_js…constructor` | `fetch`, `XMLHttpRequest`, `indexedDB`, `WebSocket`, `importScripts` undefined; `EventSource` blocked; origin `null` |

| JavaScript program | Result |
| --- | --- |
| `console.log("salom", 2 + 3, [1, {a: 2}], null, undefined)` | `salom 5 [ 1, { a: 2 } ] null undefined` (57 ms cold) |
| `null.x` on line 2 | `TypeError … (2-qator)` |
| `await import("https://…")` | blocked by CSP |
| spoofed `postMessage` from learner code | ignored (wrong run id) |
| `while (true) {}` | stopped at 5 s; next run 25 ms |
| `for (;;) console.log(...)` | output cap |

**In-app demo (verified).** Learning demo relaunched with `VITE_LEARNING_V2`,
`VITE_LEARNING_INTERACTIVE`, `VITE_LEARNING_JOURNEY`, `VITE_LEARNING_GEMS`,
`PEERSWAP_LEARNING_GEMS` and `VITE_LEARNING_RUNNER`; synthetic emulator learner; Python course →
"Python qanday ishlaydi?" → **Kod yozish**, narrow (mobile-width) viewport:

| Program | Console |
| --- | --- |
| lesson example + `print(10 / 0)` | `Total orders: 9`, then the `ZeroDivisionError` traceback at `main.py` line 5; status "Dasturda xato bor…" |
| `while True: pass` | "Vaqt chegarasi (5 soniya) tugadi…" |
| `print(sum(range(101)))` after the timeout | `5050`, "Dastur tugadi · 7 ms" |

The first in-demo attempt reported "unavailable": the demo stage links `node_modules` to the
checkout, Vite resolved Pyodide's files to the checkout's real path, and the demo's containment
blocks reads outside the stage. `scripts/learning-demo/vite.config.mts.template` now resolves
`pyodide/*` through the stage junction when `VITE_LEARNING_RUNNER=true` (no effect otherwise).
Plain `npm run dev` from the checkout does not need this.

To check again:

```powershell
$env:VITE_LEARNING_V2 = 'true'
$env:VITE_LEARNING_INTERACTIVE = 'true'
$env:VITE_LEARNING_JOURNEY = 'true'
$env:VITE_LEARNING_RUNNER = 'true'
npm.cmd run demo:learning
```

Open the Python study lesson, edit `main.py`, press **Ishga tushirish**. For the immersive
workspace path also set `$env:VITE_LEARNING_WORKSPACE = 'true'` and open a Python lesson.

## Rollback

Remove `VITE_LEARNING_RUNNER` (or set it to anything but `true`) and relaunch. Both editors
return to the previous UI; no data migration is involved because the runner stores nothing.
To remove the code entirely: delete `src/features/learning/runner/`, the three hooks above and
the `pyodide` dependency.

## Follow-ups

1. Founder decision on the pinned Pyodide artifact set (gate B) and a low-end Android test of
   download, boot and memory.
2. Content: add `javascript` to the lesson schema if a JavaScript course is planned; the runner is
   ready (`<CodeRunner language="javascript" …/>`).
3. C++ execution through the trusted-provider path (gate C), which also unlocks grading.
4. An automated e2e browser test in `e2e/` for the runner (today's in-demo check was manual).
