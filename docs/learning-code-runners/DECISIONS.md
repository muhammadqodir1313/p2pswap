# Code runner decisions per language

Measured on 4 December 2026 on the Windows development host (Node 24.22.2, Chrome in the Claude
browser pane, Vite dev server on localhost). Load times are local; real networks add download time.

## Languages the courses use

| Course content | Language field | Execution before this task | Decision |
| --- | --- | --- | --- |
| Python (`content/expanded/python.ts`, V2 `PythonStudy` / `PythonEditor`) | `python` | None. Run button disabled. | **Run in browser with Pyodide** behind `VITE_LEARNING_RUNNER`. |
| JavaScript | not in the schema (`cpp, python, html, css, sql, text`) | None | **Runner implemented** (sandboxed worker). No lesson uses it yet. Wiring it to lessons needs `javascript` in the content schema, which belongs to the content session. |
| HTML & CSS (`web.ts`) | `html`, `css` | Sanitised `srcdoc` preview, `sandbox=""`, CSP `script-src 'none'` | **Unchanged.** Already safe; no script execution is wanted. |
| SQL (`sql.ts`) | `sql` | Read-only SQLite (sql.js) in a worker, grammar-restricted | **Unchanged.** Pattern reused for the runner (worker + page-side timeout). |
| C++ (`cpp.ts`) | `cpp` | None | **Not implemented.** See below. |

## Decision table

| Language | Runtime | Bundle (raw / gzip over the wire) | Cold load | Warm run | Safety controls | Verdict |
| --- | --- | --- | --- | --- | --- | --- |
| Python | Pyodide **314.0.8** (CPython 3.14, MPL-2.0), pinned with `--save-exact` and self-hosted from `node_modules/pyodide` | wasm 9.2 MB / 3.4 MB; stdlib zip 2.4 MB / 2.4 MB; Emscripten module 1.2 MB / 0.2 MB; loader 18 KB; lock 119 KB. Total ≈ 13 MB raw, ≈ 6 MB gzip. Fetched only on the first **Run**. | 1.4–3.2 s on localhost (boot after cache: ≈ 1.5 s). Node boot 2.3 s. | 1–3 ms for small programs | Opaque-origin iframe + CSP `connect-src 'none'`, worker from `blob:`, network/storage APIs removed, empty `js` module, 5 s wall-clock limit (page-side), 20 000 chars / 1 000 lines output cap (worker and page), 256 MB WebAssembly heap ceiling (→ `MemoryError`), sandbox recycled after timeout, overflow, memory error or a heap above 128 MB | **Implemented** (flagged) |
| JavaScript | The browser's own engine in a classic worker | ≈ 6 KB (worker + frame bootstrap, inlined as `?raw`) | ≈ 25–60 ms | ≈ 1 ms | Same frame, CSP and API removal as Python; 5 s limit; output cap. No heap ceiling: memory is bounded only by the time limit and the browser's per-worker limit. | **Implemented** (flagged); not yet reachable from lessons |
| C++ | YoWASP Clang 22 (`@yowasp/clang`, LLVM in WASI, ISC) — the only maintained real C++ compiler on npm | 27 MB tarball download (6.9 s here); `llvm.core.wasm` 71 MB raw / 21.6 MB gzip + resources 28 MB raw / 4.1 MB gzip ≈ **26 MB over the wire, 99 MB in memory before compiling anything** | Not run. Estimated 20–60 s on a 4G/10 Mbps mobile link before the first compile; then clang + lld per run (seconds) with several hundred MB of memory. | n/a | Would fit the same sandbox, but memory use alone exceeds what low-end Android phones tolerate. | **Not implemented** |
| C++ (alternative) | JSCPP 2.0.9 (C++ interpreter in JS, MIT) | 20.7 MB unpacked | n/a | n/a | n/a | **Rejected**: unmaintained since June 2022 and implements only a subset of C++ (no real STL/templates), so it would teach behaviour that differs from a real compiler. |

### Why not C++ now

1. **Size.** About 26 MB compressed must download before the first compile, four times Python's
   total, for a course whose learners are mostly on phones.
2. **Memory.** Clang and lld need the 99 MB of tool images plus their working heap. The Python
   runner caps itself at 256 MB; a compiler cannot work inside a comparable cap.
3. **Fidelity alternatives are worse.** The only small option (JSCPP) is an incomplete interpreter.
4. **Better path.** C++ fits the trusted-provider route (gate C in
   `docs/learning-interactive/RUNNER_QUALIFICATION.md`): compile and run on a qualified server
   sandbox. Revisit browser C++ if a pre-built, size-reduced clang (< 10 MB gzip) appears.

The C++ lessons keep their current editor: edit, predict the output, and take the exercises.

## Hosting and third-party CDNs

No runtime request leaves the app origin. Pyodide's loader would default to
`cdn.jsdelivr.net` only for `loadPackage`, which the runner never calls; the frame CSP
(`connect-src 'none'`, `script-src` limited to the hashed bootstrap and `blob:`) would block it
anyway. Packages outside the standard library (numpy, pandas …) are therefore unavailable.
