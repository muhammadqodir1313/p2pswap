# Workspace performance

Phase 2B.4.3.3 · 26 November 2026 · Windows Chrome and loopback emulators

## Method

The repository’s focused performance suite used five fresh headless Chrome contexts per run, one at a time, each with a new synthetic learner and the same pinned C++ and SQL fixtures. The browser used 1440 × 900, reduced motion, the approved containment policy and the existing local Functions, Auth and Firestore configuration. No builds ran alongside the timing samples. The server remained running while those contexts were replaced. Sample 1 combines the first client visit with the first assessment handler initialization in the run. Other samples exercise new clients against warmed services. The baseline started with 5,275 MiB available and 67.2% host commit. The final run began at 6,290 MiB and 64.1%. Browser and host scheduling vary between runs.

The theory measurement ends when the first authored heading is visible. Editor readiness ends when the native editor has created its input widget. “Repeat” is another navigation within that context. The form observer records the DOM state transition and uses Chrome request timing for response completion where available. Timestamps include automation observation and Vite development transforms. Five samples support medians and ranges. They are insufficient for p95 claims.

## Results

Raw before and after measurements and all five observations are available in the evidence directory. [New baseline](evidence/phase2b4_3_3/baseline-timings.json) · [Optimized samples](evidence/phase2b4_3_3/optimized-timings.json)

Times are milliseconds. Parentheses show the range across five observations unless the row is explicitly labeled first.

| Measurement | Before | After |
| --- | ---: | ---: |
| First theory visit in the series | 2,149 | 2,072 |
| Fresh-context theory median | 941 (902–2,149) | 993 (937–2,072) |
| Repeat theory median | 934 (902–970) | 939 (919–962) |
| First Monaco initialization in the series | 4,501 | 3,990 |
| Fresh-context Monaco median | 476 (442–4,501) | 972 (460–3,990) |
| Repeat Monaco median | 475 (384–989) | 431 (398–484) |
| First signed check in the series | 4,277 | 3,975 |
| First check within each context median | 193 (173–4,277) | 234 (217–3,975) |
| Second signed check within each context median | 210 (180–215) | 219 (207–227) |
| First check input-to-Checking median | 2 (2–2) | 2 (2–4) |
| Second check input-to-Checking median | 2 (2–2) | 3 (2–5) |
| Trusted response-to-status median for first check | Unavailable | 30 (29–32) |
| Trusted response-to-status median for second check | Unavailable | 27 (24–30) |
| First SQLite query median | 167 (153–235) | 155 (152–264) |

The first optimized signed check included 1,872 ms for begin and 2,012 ms for submit. Medians for begin and submit on the second check were 65 and 71 ms, respectively. Checking and response rendering met the 100 ms targets in the final run. Repeat verified checks stayed under one second. First Monaco initialization improved by 11% and its repeat median improved by 9%. The desired 30% cold reduction was not achieved. The slower fresh-context median indicates a remaining editor startup cost. The five-sample measurements include Vite and Playwright readiness polling.

## Bottlenecks and changes

The first begin and submit calls in the emulator run accounted for most of the first checked answer. Warm calls stayed below one second for the whole user-visible interaction. The workspace shows a distinct Checking state immediately and uses explicit user interaction to initialize feedback audio before a verified submission. Warm and cold timing observations remain separate. Grading still requires both signed operations and the original transaction. Issuing unused tickets in advance would consume issuance quota, so selection alone does not start a server attempt.

Successful immersive submissions invalidate only the changed course, result and owned enrollment list. Release and generation errors still refresh the full session. The editor graph is prebundled in the disposable development harness and starts in parallel with the workspace’s editor panel when that tab is selected. HTML and CSS services load for their own language, and the worker entry points use local URLs. The editor remains outside theory-only navigation and unrelated app routes. [Monaco ESM integration](https://github.com/microsoft/monaco-editor/blob/main/docs/integrate-esm.md)

Chrome observed one HTML worker, one CSS worker and one generic editor worker in the service scenario. It exercised HTML formatting through the editor action, the expected CSS marker, and an intentional editor-module failure that retained textarea editing. The production build emitted zero workspace or worker runtime chunks. Across staged builds, aggregate raw public JS and CSS was 2,588,534 bytes before and 2,594,759 bytes after, a 6,225-byte change across the files examined. The builds also include shared code and generated hashes. Treat this as a total asset comparison. [Worker evidence](evidence/phase2b4_3_3/monaco-workers.json)

## Limits

The application does not instrument separate server auth, evaluation and Firestore durations. The callable timing includes all three. Model construction and browser evaluation are included in editor readiness. Tool instrumentation records audio scheduling and node use in the feedback suite. It does not claim hardware output latency. This report covers the local pilot.
