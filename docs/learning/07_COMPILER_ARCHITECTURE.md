# 07 · Compiler and editor architecture

## Editor recommendation

Evaluate **CodeMirror 6 with its C++ language extension** in Phase 5 and use one editor in Phase 6. It permits loading the view and syntax support only on coding routes. Use a React-managed client-only lifecycle, cleanly dispose editor state, preserve native Tab movement, and provide a labeled plain-text alternative. Monaco is capable on desktop and offers documented assistive workflows and language-service workers. Its official FAQ excludes mobile browsers, which conflicts with this feature's platform goal. No bundle measurement or device validation was run. Acceptance requires a production chunk and dependency/license report, and real keyboard, touch, IME and screen-reader checks. [CodeMirror project](https://github.com/codemirror/dev) · [C++ extension](https://github.com/codemirror/lang-cpp) · [Monaco FAQ](https://github.com/microsoft/monaco-editor#faq) · [Monaco accessibility guide](https://github.com/microsoft/monaco-editor/wiki/Monaco-Editor-Accessibility-Guide).

The CodeMirror website returned 403 during this review. Its official project repositories supplied the available evidence. Recheck selected package licenses and APIs before integrating. Foundation lessons need only selectable formatted code.

## Runner evaluation

| Option | Security and fit | Cost, reliability and operations |
| --- | --- | --- |
| Managed E2B with pinned C++ template | Candidate for a limited synthetic proof of concept. Docs describe outbound internet access enabled by default and a switch to disable it. Provider acceptance depends on verified internal/metadata isolation, per-job limits, data policy and sandbox disposal. | Usage-based compute and concurrency tiers. Less host operation, external dependency, regional/data terms and startup latency to verify. [Network behavior](https://docs.e2b.dev/network/internet-access) · [Pricing](https://e2b.dev/pricing). |
| Dedicated self-hosted Firecracker | Preferred self-hosted fallback for explicit microVM and guest lifecycle control. Use production Jailer or equivalent controls, a separate runtime project, and a hardened host. | Requires Linux/KVM capacity, image and host patching, observability, worker orchestration and an operator. Measure pool latency, capacity and incident recovery. [Firecracker production host guide](https://github.com/firecracker-microvm/firecracker/blob/main/docs/prod-host-setup.md). |
| Dedicated gVisor pool | Alternative when a dedicated Linux/Kubernetes pool and operator exist. Userspace kernel isolation, independent resource enforcement, network policy and toolchain compatibility all require evidence. | Greater setup/operations than managed. Scale and runtime costs depend on worker pool and compatibility. [gVisor security model](https://gvisor.dev/docs/architecture_guide/security/). |
| Bare shared container or app-tier execution | Unsuitable trust boundary for untrusted native compilation and execution. | Low setup cost does not meet release criteria. |

Advance a managed synthetic evaluation first if service and cost are approved. Choose Firecracker if managed data, isolation or quota requirements fail and the team can own dedicated hosts. A successful proof of concept informs a release decision. Neither provider nor budget is approved by this plan. Cost model is monthly executions × measured sandbox-seconds × effective compute rate, plus queue, storage, startup idle, concurrency fees and operations. Measure compile/run success rate, latency percentiles, quota throttling and recovery with course-like loads.

## Proposed broker contract

Client uses Firebase Auth and a learning execution callable. Broker validates current learner eligibility, content release and quotas. Queue messages carry opaque job IDs and authenticated origin. Store source and stdin only in short-lived encrypted job storage. Controller uses the job-specific reference, copies inputs to an ephemeral sandbox and reports sanitized outcome. Keep the sandbox identity outside Firebase. Final verified progress is written only in trusted Firebase learning finalization. A queue such as Cloud Tasks is a candidate. Explicitly design reconciliation between receipt creation and enqueue, and persistent deduplication independent of provider task-name retention. [Cloud Tasks limits](https://docs.cloud.google.com/tasks/docs/quotas).

| Operation | Input | Output |
| --- | --- | --- |
| `startExecution` | courseReleaseId, challengeVersionId, mode (run/submit), bounded source, optional stdin for Run only, operationId | executionId, queued or existing state, resolved public runtime ID, polling hint |
| `getExecution` | executionId and authenticated owner | State and safe result, compile/stdout/stderr for permitted Run output, optional exit code, elapsed time and memory when measured |
| Trusted finalizer | Job ID, attempt generation, runtime ID, challenge version, scoped attestation and bounded controller verdict | Idempotent terminal update. Only verified Submit can change completion. |

Run accepts learner stdin or a public example and exposes bounded diagnostics for that input. Submit accepts zero client-specified tests or limits. Controller fetches immutable trusted cases, compiles once then executes isolated case runs. It compares output outside the guest using a pinned comparison policy. Only safe aggregate feedback is returned. Compile errors may be surfaced with source-relative diagnostics. Raw hidden-case output, hidden inputs and expected outputs stay private.

State flow is queued → compiling → running → terminal. Terminal reasons include succeeded, compile error, wrong answer, runtime error, timeout, resource limit, expired/cancelled and service unavailable. Keep failures distinct from verdicts. Use worker leases and generation fencing to handle queue redelivery, late results and crashes. Keep queued executions recoverable through an outbox/reconciliation process. Cap polling and respect retry guidance. Disable admission using an independent execution gate without interrupting lesson browsing.

## Pilot limits to validate

Server-selected runtime `cpp-gcc-15.3-cpp20`, GCC 15.3, ISO C++20 with `-std=c++20`, Linux x86-64 and a digest-pinned toolchain. Patch and requalify under a new runtime ID. No client versions, flags, file path, network settings or resource overrides. [GNU release record](https://gcc.gnu.org/releases.html).

| Boundary | Starting proposal for synthetic tests |
| --- | --- |
| Input | Single UTF-8 source file up to 32 KiB, Run stdin up to 8 KiB, Submit at most 8 pinned cases |
| CPU and elapsed time | 1 vCPU allocation, compile 5 s wall and 3 CPU s, per case 2 s wall and 1 CPU s, total execution 20 s wall including compile/cases, with separate queue expiry |
| Process and storage | Compile memory 512 MiB, run memory 128 MiB, process ceilings 16 and 8 respectively, scratch 64 MiB, read-only image, restricted working directory |
| Output | 32 KiB combined learner-visible stdout, stderr and diagnostics, explicit truncation or limit status |
| Admission | One active execution per UID, up to 5 Run and 2 Submit requests per minute, 4 global simultaneous sandbox slots in pilot, bounded queue length 32 and queue expiry 60 seconds |
| Retention | Destroy guest after each job or case, purge short-lived source/stdin staging after terminal result and define a verified maximum TTL before cohort use |

All values are proposed and require enforcement evidence and representative testing. Confirm actual provider limits, process accounting and cancellation. A controller deadline is not sufficient if the guest keeps consuming capacity. Phase 6 can show an editor preview when real execution is unavailable. Show real compiler results only from the verified sandbox path.
