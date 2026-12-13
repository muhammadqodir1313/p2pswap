# PeerSwap code execution research

26 November 2026 · Architecture research

PeerSwap’s current learning activities already have two trustworthy layers. Formative exercises let learners try fixed questions and see educational feedback. The authenticated Functions evaluator verifies authored checks against immutable releases. Neither requires running a learner’s arbitrary program. This phase keeps that model and limits browser execution to a sandboxed HTML/CSS view and an allowlisted SQLite grammar against a sample database.

## Alternatives for a future runner

| Approach | Fit | Costs and constraints |
| --- | --- | --- |
| Self-hosted Judge0 | GPL-3.0 multi-language compile and run API with time and memory limits and an asynchronous workflow. Consider it for an isolated service outside Firebase Functions. Review compiler image distribution terms separately. | Compute, storage, queues, worker images, patches and on-call ownership belong to PeerSwap. The project publishes security advisories. Review the exact version and isolation design before handling submissions. [Features and license](https://github.com/judge0/judge0) · [Security advisories](https://github.com/judge0/judge0/security/advisories) |
| Self-hosted Piston | MIT-licensed API with C++ and Python runtimes. The project describes running Isolate under Docker with Linux namespaces and cgroups. A PeerSwap broker would retain admission and authorization. | Toolchain images and a compatible Linux runtime add an operational dependency. PeerSwap would own shell, network and file policy, resource sizing, image updates, capacity and queue backpressure. [Project and execution model](https://github.com/engineer-man/piston) |
| Managed runner | Can defer worker maintenance if tenancy, patches, authenticated API, egress and source retention are contractually established. | Plan allowances, quota behavior, idle charges and retention vary. A provider quote and synthetic test budget are required. Submitting learner code to a provider requires separate privacy and procurement approval. [Judge0 service documentation](https://ce.judge0.com/) |
| Dedicated isolated service | A separate broker and an ephemeral worker offer explicit identity, queue and environment boundaries. Tools such as gVisor can provide an additional isolated application kernel. | Requires independently governed Linux infrastructure, threat review, secure releases, bounded capacity, monitoring, costs and ongoing patching. The browser, Firebase and current Windows demo are unsuitable as the untrusted worker host. [gVisor security model](https://gvisor.dev/docs/architecture_guide/security/) |
| Browser Python with Pyodide | MPL-2.0 CPython distribution. A module worker can support local formative Python if the JavaScript bridge, network and packages are governed. It adds download and memory costs on clients. | Browser results are learner-controlled. Browser and WASM isolation leave permissions, denial of service and host APIs to the integration. This is a separate prototype candidate. [Pyodide project and license](https://github.com/pyodide/pyodide) · [Pyodide workers](https://pyodide.org/en/stable/usage/webworker.html) |
| WASM or WASI runtime | Wasmtime documents memory isolation between instances and explicit imported functionality. C++ compilation still needs a bounded toolchain and controlled execution environment. | Verify the pinned runtime, toolchain, licenses and imports along with memory caps, interruption, I/O capabilities, timeouts and host policy. [Wasmtime security](https://docs.wasmtime.dev/security.html) |

## Cost and latency evaluation

Cost per accepted request depends on average CPU seconds, peak worker memory, compiler image pulls, retained artifacts and queue volume. For an initial estimate use request count multiplied by measured compute and storage use, then add capacity reserved for bursts, operations, patching and incident response. For managed runners compare eligible executions, excess charges, regional routing and required data terms against that fully loaded estimate. No provider prices or latency measurements were used because no provider execution, quote or capacity test occurred.

Measure admission, queue time, image readiness, compilation and execution separately. Report timeouts, cancellation, cold and warm percentiles, and per-language resource use. Decouple educational feedback retries from scarce runner capacity.

## Recommendation

Keep local formative exercises and the current verified evaluator. If executable programming becomes necessary, begin with a separately approved synthetic-only evaluation of a dedicated broker and isolated worker, using only C++ and Python as candidate languages. Compare the approved managed option with a self-hosted runner using the same constraints and test budget. Evaluate browser Python independently where lower-stakes local feedback is enough. [Proposed decision record](PHASE_2B_4_3_2_EXECUTION_ARCHITECTURE_ADR.md)
