# Immersive workspace security and performance

26 November 2026 · Windows host · Local synthetic emulator data

## Boundaries

| Area | Control |
| --- | --- |
| Local demo | The existing launcher verifies owned loopback ports, the exact Auth and Firestore SDK binding, Functions region, Java and Node tooling, Firestore Rules readback, and Chrome containment before tests. It retains its synthetic account and shutdown lifecycle. |
| Verification | The workspace sends only the existing begin and submit requests. Enrollment generations and the existing signed attempt, duplicate and quota controls remain authoritative. Completion uses the owner’s queried enrollment record. Formative results and drafts never set verified status. |
| Result history | The interface uses existing owner results, the active release and generation, and the existing query scope. It shows latest outcome, server timestamp and attempt count per activity. No private receipts, raw answers or expanded retention were added. |
| Drafts | Session storage bounds entries to 12 and each file to 12,000 characters. Keys are scoped by owner, generation, course release, lesson and file. Scope changes evict older drafts when opened. Learning erasure and observed sign-out clear the corresponding local keys. Drafts are tab-local and never transmitted. |
| HTML/CSS | Inert template parse, allowlisted reconstruction without URL or event attributes, an opaque sandbox with no permission tokens, and CSP with default-denied loads, scripts, forms, external styles, nested frames and objects. Input length, CSS rule count, DOM count and depth are bounded. |
| SQLite | Each run opens a fresh synthetic database in a disposable worker. A parser reconstructs the constrained SELECT grammar, binds literals and allows only the sample tables. The connection applies query-only mode and reads back an 8 MiB SQLite allocation cap. Query text is limited to 4,096 characters, projected lists to 12 items, and returned rows to 60 with truncated cells. Initialization and execution have independent deadlines and terminate the worker. The inline WASM variant performs no separate runtime WASM fetch. |
| Editor | Monaco assets are locally bundled. Only the applicable activity lazily loads the editor. Editor subscriptions, view and model are disposed on unmount. Local worker wiring supplies the Monaco worker if requested by the editor. |

The first SQL attempt caused Vite’s dependency optimizer to reload the browser. Declaring the dependency up front prevented the reload, but the separate WASM transport still failed in the approved browser setup. The package’s inline WASM in the lazy worker passed without relaxing containment or security policy. The earlier external-WASM failure did not expose a precise worker error in the captured logs.

## Dependency review

Installed Monaco 0.58.0, SQL.js 1.17.0 and dev-only SQL.js types 1.16.1. Their package declarations list MIT. Monaco 0.55.1 was evaluated and rejected after the isolated npm audit identified a DOMPurify advisory chain. The chosen isolated closure reported zero known npm advisories. The final workspace lock used DOMPurify 3.4.17 and left existing versions intact. The application used direct Monaco ESM rather than an additional React loader. The browser build keeps the locally bundled SQLite code lazy and isolates the activity in its own worker. [Monaco release](https://github.com/microsoft/monaco-editor/releases/tag/v0.58.0) · [SQL.js](https://sql.js.org/) · [SQLite heap cap](https://sqlite.org/pragma.html#pragma_hard_heap_limit)

## Test interpretation

The browser suite includes an unauthenticated direct route, a signed assessment retry after blocking the local submit response, and a second account’s empty results and separate drafts. HTML test input contains network attributes, script and nested documents, and navigation and form targets. The rendered frame has none of those capabilities, parent access remains blocked, and the synthetic external endpoint sees zero requests. SQL tests distinguish a genuine SELECT result from query rejection, explicit cancellation and a deliberately stalled synthetic worker deadline. Backend callable and Rules results remain separate, and their authenticated fixtures exercise replay and ownership on the existing implementation.

The tests used isolated Chrome profiles and disposable local emulators. Production Firebase, personal browser data, Demo Day snapshots, VMs and Windows Sandbox were outside the execution path. Public technical documentation and the package registry were consulted outside the contained demo session.

## Observed security results

| Verification | Result |
| --- | --- |
| Browser containment and binding | The repository harness confirmed scheme and origin restrictions, the isolated app instance, project `demo-peerswap-chat-ui`, database `(default)`, Auth on `127.0.0.1:9197`, Firestore on `127.0.0.1:8187` and Functions on `127.0.0.1:5187/us-central1`. It confirmed owned loopback listeners and exact Rules readback. Synthetic external HTTP returned the deny proxy’s 403, HTTPS returned no response and WebSocket was denied. [Sanitized binding and browser evidence](evidence/phase2b4_3_2/chrome-containment.json) |
| Callable and Rules regressions | Six independent HTTP subcases and two Rules cases passed. The HTTP tests checked eligibility, forged score and release binding, ownership, replay, immutable archived grading, transaction races, caps and synthetic erasure. The Rules tests checked owner reads, bounded pagination, denied writes, and parity between the default and explicitly named isolated databases. Seven Functions units covered binding, authorization, publication, safe grading, signed identity, and authoritative progress. |
| Browser isolation | The new flow checked authentication, account switching, blocked verification and recovery. It observed no requests to the synthetic network target in the HTML/CSS fixture. Browser DOM checks verified removal of scripts, navigation and resource targets, and no parent-readable frame document. Unsupported CSS imports and excessive HTML nesting paused the preview. |
| Worker isolation | Real SQLite returned four rows, rejected write syntax, and stopped on explicit cancellation. The timeout test used a deliberately stalled test worker. A genuine SQLite worker and its inline bundle returned HTTP 200 from the local app. The parser tests rejected expensive or unsupported syntax and oversized inputs. The case did not generate more than 60 rows from the tiny data set. Worker output capping and the SQLite heap limit are enforced by the source, with the latter read back during successful SQLite initialization. [Worker observations](evidence/phase2b4_3_2/immersive-worker-diagnostics.json) |
| Production | Production guard exited 1 when emulators were enabled. A separate synthetic-config production build passed with the four Learning flags requested. No workspace, Monaco, SQLite or Journey renderer chunks were emitted. A public i18n chunk still includes workspace interface strings. The private marker scan checked 778 public and SSR artifacts and found the marker only in the Functions output. |

## Local performance observations

Windows Chrome measured the final authenticated development-mode run without CPU or network throttling. A separate production build ran on the host during part of this sample. The baseline used the old workspace. Its lesson readiness measurement and the new theory readiness measurement use different DOM targets. The formative-feedback measurement and the signed-attempt measurement also include different work.

| Operation | Elapsed |
| --- | ---: |
| Previous lesson readiness | 949 ms |
| First pinned immersive theory visit | 1,585 ms |
| Subsequent pinned theory visit | 920 ms |
| First Monaco initialization | 6,650 ms |
| Subsequent Monaco readiness checks across languages and revisits | 90–2,461 ms |
| First SQLite query with worker startup | 322 ms |
| Wrong-answer feedback with the signed emulator round trip | 3,981 ms |

The earlier passing run measured 4,055 ms for first Monaco use and 292 ms for the first SQLite query. The installed inline SQLite file is 981,105 bytes before compression. It is a lazy local activity dependency. These observations include development module startup and browser automation waits. They provide neither production latency nor a device performance budget. [Previous lesson timings](evidence/phase2b4_3_2/baseline-timings.json) · [Workspace timings](evidence/phase2b4_3_2/immersive-metrics.json)

## Remaining release risks

The small data set cannot reproduce resource pressure on low-memory phones. Monaco initialized, tokenized and accepted edits in Chrome. The exercised flows did not request its separately wired editor worker. Real-device memory, browser diversity, and assistive technologies remain untested. General code execution and provider egress require a separately approved design. The security decision covers only the implemented emulator pilot and its production-off gate.
