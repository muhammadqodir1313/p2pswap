# D4.3E — Firestore Emulator Listener Diagnosis

Date: 2026-11-17 (Asia/Tashkent)

**D4.3E VERIFIED — LISTENER CAUSE IDENTIFIED**

## 1. Executive summary

One controlled baseline startup reproduced the original rejection. Java PID **6588** owned the three configured loopback listeners and an additional **127.0.0.1:51586** listener. The parent relationship and same-user ownership were verified. Its only observed descendant, `conhost.exe` PID 13872, owned no listeners.

Read-only inspection of the exact cached emulator JAR confirms that `io.gapi.emulators.grpc.GrpcServer.start()` creates an internal gRPC server on the configured host with **port 0**, then binds its proxy to the configured API port. Windows chooses the internal server port. This implementation explains the additional Java-owned loopback listener and the rejection by a fixed three-port allowlist.

Classification: **Confirmed emulator-owned internal listener**. The guard operated correctly under its stated policy. The configuration omitted an allowance for the emulator's internal ephemeral gRPC listener; no allowance has been added. This phase does not certify offline containment, Rules security, or release readiness.

The old D4.3D socket table was not retained. This run establishes the reproducible mechanism, not the exact historical port used on November 16.

## 2. Exact startup configuration

| Item | Executed value |
| --- | --- |
| Starts | Exactly one baseline startup; zero candidate starts |
| Project | `demo-peerswap-d43e-b-77c088f3` |
| Database | Emulator `(default)`; no real database connection |
| API | `127.0.0.1:8487` |
| WebChannel | `127.0.0.1:8488` |
| WebSocket | `127.0.0.1:9487` |
| Rules | Disposable copy of the archived deployed baseline |
| Rules hash | `9dc33a89c183f579411e7059d37d3d2dfe803f6818d27e4e438d84a9d206f5a5` |
| Cached emulator | Firestore `1.22.0` JAR |
| JAR hash | `9b6498b7f62714d67f48f59b3818883cd682dbcd46b9f59511de81c97bb5166c` |
| Workspace | `C:\Users\farho\AppData\Local\Temp\peerswap-d43e-tqBSd7` |
| Java | `C:\Users\farho\AppData\Local\Temp\peerswap-d4-sandbox-PPnzzM\input\tools\java\bin\java.exe` |
| Node | `C:\Users\farho\AppData\Local\Temp\peerswap-node24\node_modules\node\bin\node.exe` |

Java was executed directly from an already-existing tool directory. No Windows Sandbox operation or modification to that directory occurred. No download, install, Firebase CLI login, Functions/chat emulator, application server or Admin SDK initialization occurred.

Arguments, also recorded in `docs/evidence/d43e/startup.json`:

```text
-Duser.home=<disposable-workspace>
-Djava.io.tmpdir=<disposable-workspace>
-jar <verified-cached-emulator.jar>
--host 127.0.0.1
--port 8487
--webchannel_port 8488
--websocket_port 9487
--project_id demo-peerswap-d43e-b-77c088f3
--single_project_mode true
--single_project_mode_error true
--rules <disposable-workspace>\baseline.rules
```

The minimal child environment contains only necessary Windows variables, explicit tool PATH, disposable home/config/temp directories, emulator `(default)` and loopback configuration, CI mode and metadata host `127.0.0.1:1`. Credential/project/D4/chat conflicts are rejected before launch. No credential values are retained. This is credential separation for this launch, not an OS-level denial of all host filesystem or network access.

## 3. Original guard behavior

The original `scripts/d43d-emulator.mjs` obtained the Java PID from Node's `spawn(...).pid`. Its read-only PowerShell query used `Get-NetTCPConnection -State Listen -OwningProcess <pid>` and selected only address/port. It did not enumerate descendants or check ownership, process creation time or the parent relationship.

The two assertions checked both dimensions: addresses had to be `127.0.0.1` or `::1`; ports had to be one of 8487, 8488 and 9487. Thus a loopback listener could still correctly fail the port assertion. No UDP sockets, outbound connections or process-wide egress were covered by that guard.

`-OwningProcess` is an exact OS ownership filter, so it does not normally attribute another active PID's socket to Java. A stale/reused PID or process exit race was not explicitly excluded by the old guard. The controlled run's parent, creation timestamp and ownership evidence contradict unrelated-process attribution here.

The original phase record was appended only after the assertions and SDK tests. A pre-fixture exception skipped that append; `finally` saved an empty `phases` array and the emulator output. That ordering caused the missing port/PID evidence.

## 4. Diagnostic changes and review

- `scripts/d43e-listeners.mjs`: shared read-only collector. It verifies the spawned PID's parent, enumerates its descendants, records only that subtree, and captures process name, creation UTC and a same-owner boolean. It saves no username, SID, command line or environment. Socket output includes owning PID, address, port, state and separate address/port classification. Startup output is sanitized.
- `scripts/d43d-emulator.mjs`: now records spawn identity and persists the complete sanitized snapshot before the existing listener assertions. Descendant listeners and ownership are checked as additional safeguards. Its original port list and address predicates are unchanged. This launcher was **not executed** in D4.3E, so D4.3D evidence remains unchanged.
- `scripts/d43e-diagnose.mjs`: dedicated baseline-only launcher with no fixture, SDK-test or candidate execution path. An exclusive attempt reservation refuses a second invocation in the same evidence directory. It persists preflight, spawn and pre-assertion evidence, then stops its owned Java process in `finally`. A failed evidence write also fails closed.
- `scripts/d43e-inspect-jar.py`: read-only targeted class-file decoder for the pinned JAR. It resolves constant-pool references and instruction offsets without running Java, installing a decompiler or making network requests. Unsupported variable-width instructions fail; the selected methods decoded successfully.

The diagnostic JS files were syntax-checked and reviewed before the single launch. Initial scoped lint found formatting issues; those were corrected before launch. Final scoped ESLint passed. No guard was widened to obtain a successful startup result.

## 5. Complete sanitized listener evidence

Snapshot: **2026-11-17T03:59:58.4905188Z**, equivalent to **08:59:58 Asia/Tashkent**. Stage: `pre-fixture-listener-inspection`.

| PID | Parent PID | Process | Created UTC | Same owner as inspector |
| --- | --- | --- | --- | --- |
| 6588 | 19904 (owned Node launcher) | `java.exe` | `2026-11-17T03:59:53.7288690Z` | true |
| 13872 | 6588 | `conhost.exe` | `2026-11-17T03:59:53.7745240Z` | true |

| Owning PID | Address | Port | State | Address allowed | Port allowed | Classification |
| --- | --- | --- | --- | --- | --- | --- |
| 6588 | 127.0.0.1 | **51586** | Listen | yes | **no** | unexpected |
| 6588 | 127.0.0.1 | 9487 | Listen | yes | yes | expected |
| 6588 | 127.0.0.1 | 8488 | Listen | yes | yes | expected |
| 6588 | 127.0.0.1 | 8487 | Listen | yes | yes | expected |

No wildcard or IPv6 listener was observed in this process-subtree snapshot. This is not a claim about the entire lifetime, UDP, outbound traffic, or host-wide isolation. No external connectivity probes were authorized or run.

`startup-output.txt` records the cached JAR's Netty/Unsafe deprecation warnings, WebSocket startup at loopback 9487, API startup at loopback 8487, STANDARD/CLOUD_FIRESTORE mode and the loopback HTTP readiness request. Those warnings did not prevent startup and do not explain the extra listener.

## 6. Root cause evidence

`docs/evidence/d43e/jar-bytecode.txt` contains the actual pinned JAR methods and hashes, rather than documentation for another release. The relevant `GrpcServer.class` hash is `13bb7ee916ff54b7e535666442f7dd6af3d122a179af191cd8c588e8291cb991`.

In `GrpcServer.start()`:

1. Offsets 3–27 resolve the nonempty configured host using `InetAddress.getByName`.
2. Offsets 113–125 construct the proxy address using the configured port.
3. Offsets **126–135** construct another `InetSocketAddress` using the same address and **`iconst_0`**, then call `NettyServerBuilder.forAddress`.
4. Offsets **285–305** build/start that gRPC server and retrieve its allocated port using `Server.getPort()`.
5. Offsets 296–342 pass that internal server address into the proxy's channel handler.
6. Offsets **418–434** bind the proxy at the configured address and retain it as the `proxy` channel.

`CloudFirestore.start()` calls this `GrpcServer.start()` at offsets 59–63. The observed fourth socket, held by the same JVM at a dynamically allocated port on the configured host, matches this internal transport design. It is not an extra declared WebChannel or WebSocket port. The inspected startup path unconditionally uses zero for the internal bind; changing the three public port flags does not pin it.

The evidence supports an implementation/allowlist mismatch, not an unrelated-process socket or observed external bind. It does not prove that all possible uses of this internal server are harmless. No protocol request to the unexpected port was made after the guard rejected it.

## 7. Controlled startup and cleanup

- Start recorded at `2026-11-17T03:59:53.550Z`.
- The pre-assertion snapshot and sanitized output were written successfully.
- Result: `startup-rejected`, `Unexpected listener; stop before fixtures`, exit status 1.
- Owned Java was terminated with `SIGTERM`; execution finished at `2026-11-17T03:59:58.595Z`.
- Read-only cleanup evidence at `2026-11-17T04:01:59.5438211Z` found neither owned PID present and no listeners matching any of the four observed ports or either owned PID.
- Zero fixture writes, application SDK tests, candidate starts or remote operations occurred. There was no automatic retry. The reservation remains in place.

## 8. Security implications and smallest proposed correction

**Proposal only — requires approval and is not implemented:** retain the three fixed listeners and admit at most **one additional exact per-run port**, only after establishing that it belongs directly to the verified emulator JVM, binds exactly `127.0.0.1`, and corresponds to the pinned JAR's internal gRPC transport. Persist that exact port as a per-run endpoint; never add a blanket ephemeral range or accept arbitrary loopback listeners.

The review should require the expected fixed listener set to be present, current PID/parent/creation/owner verification, the pinned JAR hash, repeated stable read-only socket snapshots before any fixtures, and rejection of any extra listener, descendant listener or non-loopback bind. Subsequent checks should retain the exact approved per-run set. Do not hard-code 51586: the JAR requests port zero, so this observation cannot establish a stable port for later launches.

This changes the accepted boundary from three to four local TCP listeners and therefore needs explicit approval. Local processes can reach loopback services; Firestore emulator access is not a production authentication boundary. Use synthetic disposable fixtures only. These checks do not establish process-wide egress containment and must not replace D4's separate isolation certification.

Pinning the internal port would require changing the inspected implementation or proving another supported configuration path. No JAR patch, dependency upgrade, firewall change, public bind or host network change is proposed as an incidental fix.

## 9. Verification and preserved state

| Check | Result |
| --- | --- |
| JS syntax checks for three affected JS scripts | PASS |
| Scoped ESLint for those scripts | PASS |
| Existing local unit suite | **200 passed**, zero failed/skipped |
| `git diff --check` | PASS; existing LF/CRLF notices only |
| Baseline archive, main rules and candidate hashes | Unchanged |
| Firestore Rules tests / `ownBlockedPeers()` integration | NOT RUN |
| Browser/authenticated QA | NOT RUN |
| Deployment | NOT RUN |

The local unit suite is independent of the emulator; its result is not a Rules or integration-test pass. No frontend/build changes were made, and no production build or browser run was needed for this infrastructure diagnosis.

Modified file: `scripts/d43d-emulator.mjs` only.

Added scripts: `scripts/d43e-listeners.mjs`, `scripts/d43e-diagnose.mjs`, `scripts/d43e-inspect-jar.py`.

Added report: `docs/D4_3E_EMULATOR_LISTENER_DIAGNOSIS.md`.

Added evidence under `docs/evidence/d43e/`: `attempt-reservation.json`, `startup.json`, `startup-output.txt`, `jar-bytecode.txt`, `cleanup.json`, `unit-results.txt`.

The final SHA-256 inventory compared 596 pre-existing files: only the authorized `scripts/d43d-emulator.mjs` changed, the other 595 were unchanged, and none was removed. Ten files were added, as listed above. The candidate and main rules, Firebase configuration, existing D4 guards, accounts, backend/financial logic and D4.3D evidence were preserved. No live Firebase access, IAM change, deployment, commit, push, migration or Sandbox work occurred.

## 10. Next action requiring approval

Review and explicitly approve or reject the constrained single internal-loopback-listener exception above. Any subsequent phase must separately authorize implementing that policy and another controlled verification. Rules tests and deployment remain outside D4.3E. This report does not automatically resume D4.3D or clear Public Beta NO-GO.
