# D4.0D-2 — Windows Sandbox offline QA preparation

Date: 2026-11-16, Asia/Tashkent.

**D4.0D-2 PREPARED — SANDBOX EXECUTION APPROVAL PENDING**

## A. Implementation summary

Prepared the sanitized offline bundle, strict `.wsb` generator/validator, checksum-pinned
guest bootstrap, fail-closed containment observation collector and narrow Firebase CLI
configuration compatibility guard. Sandbox was NOT launched. No external containment
probes, emulators, synthetic account preparation or authenticated browser tests ran.

Host checks: Windows 11 Pro build 26300; Sandbox feature InstallState=1 (enabled);
WindowsSandbox.exe present, file version 10.0.26100.8875. Approximately 5.31 GiB free RAM,
86.55 GiB free C: and 199.91 GiB free D: at initial inspection. Successful Sandbox startup
is not established by feature presence. Free additional host memory before launching the
6144 MiB configuration; approximately 8 GiB free is the proposed operating headroom.
No host feature, network, firewall or policy changes were made.

The listed Firebase/project/credential/NODE_OPTIONS overrides were absent from the
current process environment. Values and credential caches were not printed. This check
does not establish absence of credentials everywhere on the host; host profiles are excluded.

No D4.0C document exists in the repository; its feasibility findings are in the conversation.

## B. Exact files changed by this phase

New:

- `scripts/d4-qa/sandbox-bundle.mjs`: allowlisted source/tools/dependency copy, exclusions,
  link rejection, content screening, SHA-256 manifest and exact Sandbox configuration.
- `scripts/d4-qa/guest-prepare.ps1`: guest-account guard, independently approved manifest
  checksum and per-file integrity validation, fresh guest-local copy; no automatic execution.
- `scripts/d4-qa/guest-inventory.ps1`: read-only network, route, DNS, proxy, credential-presence,
  drive and process inventory without command lines or environment values.
- `scripts/d4-qa/guest-verify.mjs`: guest-local/checksum guards, negative probes, fresh Chromium,
  process ownership observations and guest-local evidence. No SDK or emulator startup.
- `scripts/d4-qa/probe-node.mjs`: bounded Node 22/24 loopback and external connectivity probes.
- `scripts/d4-qa/IsolationProbe.java`: Java loopback, DNS, direct IP, metadata and HTTPS probes.
- `test/d4-sandbox.unit.test.mjs`: eight focused static/negative tests.
- This report.

Modified:

- `functions/src/d4-qa.ts`: accepts only the pinned CLI's exact synthetic configuration in
  a Functions emulator child, with the existing exact QA project/database/host checks.

Production Firebase identifiers/configuration, Firestore Rules/indexes, UI, routes,
authentication/provisioning, financial logic, dependencies and Demo Day scripts were not changed.
The workspace's existing compiled `functions/lib` was not rebuilt or replaced.

## C. Offline bundle and manifest

Final approved-candidate staging directory:

`C:/Users/farho/AppData/Local/Temp/peerswap-d4-sandbox-PPnzzM`

Input: `input/`. Launch candidate: `PeerSwap-D4-offline.wsb`. Host metadata: `READY.json`.

| Item                  | Observed result                                                  |
| --------------------- | ---------------------------------------------------------------- |
| Project / database    | demo-peerswap-d4-qa / (default)                                  |
| Manifest-listed files | 65,349                                                           |
| Input size            | Approximately 2.06 GiB, including manifest                       |
| Manifest SHA-256      | f165bc2019ee59b2343cd94bfd5bf7d028fd1793696b493e3b8f06b49d43be1e |
| Configuration SHA-256 | bf6e9a6d2700cbf53aa1bf066034e1b9caf673b5e3edfdb5eb8d3610f3234a06 |

Each listed file has a relative path, byte count and SHA-256. Verification rejects missing,
changed, unlisted and duplicate paths, traversal, links/junctions and altered `.wsb` content.
The manifest's own digest is independently recorded in READY.json and in this report.
Input and launch-copy configuration checksums must agree again immediately before launch.

Included: required app source/public assets, QA tooling, Rules/indexes, dependency trees,
Node 22.23.4 and 24.22.2, Java 25.0.4, npm, Firebase CLI 15.34.2, TypeScript 5.9.3,
Firestore JAR 1.22.0, Playwright 1.64.1 with Chromium/headless revision 1248 and FFmpeg 1013.
Node/Java version checks ran without executing Firebase SDK operations. Binary/dependency
hash inventory is not an independent vendor-signature or supply-chain certification.

Excluded: `.git`, local env files, credential/cache/export files, profiles, retained demo
state, compiled workspace backend, unrelated files, package tests/examples/documentation.
Licenses and runtime credential-handling library code remain. Symlinks/junctions are rejected
rather than dereferenced. No dependencies were installed or modified.

Earlier builds stopped on credential-shaped documentation and a public vendor development
fixture. They have no READY marker and are not launch candidates; they were not deleted.
Documentation is now excluded. The remaining exception is ONLY Miniflare's public localhost
key, in its compiled module, matching fingerprint
`3dd311499b864c12562634af0a469372d46ab2027d2024eeee8177ae20e46157`.
It was compared with [Cloudflare's public cert source](https://raw.githubusercontent.com/cloudflare/workers-sdk/main/packages/miniflare/src/http/cert.ts).
Unknown private-key blocks and service-account material still fail the build. No key bytes
or credentials are reproduced here. Screening now occurs before copying the candidate file.

## D. Windows Sandbox configuration

The canonical configuration uses only documented elements supported on this Windows build:
Networking, ClipboardRedirection, PrinterRedirection, AudioInput, VideoInput and vGPU are
disabled; memory is 6144 MiB. It has one read-only mapping from sanitized `input/` to
`C:\PeerSwapInput`. No LogonCommand, writable mapping, repository/profile mapping or host
command is present. See [Microsoft's configuration documentation](https://learn.microsoft.com/en-us/windows/security/application-security/application-isolation/windows-sandbox/windows-sandbox-configure-using-wsb-file).

Actual guest application, builds and state belong under fresh `C:\PeerSwapQA`.
An evidence output mapping was not approved and was not created. Do not launch the default
Sandbox shortcut. The final generated XML was parsed and compared with the canonical policy.

## E. Gate B collector implementation and limitations

The bootstrap requires the manifest checksum from the independently reviewed host handoff,
validates input, rejects links, and refuses an existing guest destination rather than resetting it.
After a fresh copy, the collector revalidates all files and the pinned manifest checksum.

Preflight requires the expected Sandbox account, only approved drive visibility, no active
non-loopback adapter/routes/DNS configuration, no proxy configuration, no credential directory
exposure and complete process evidence. Missing/unknown evidence fails before external probes.
An account name alone is not treated as proof of the Sandbox boundary.

Node 22/24, Java and fresh Chromium probes cover direct IPv4/IPv6, DNS, direct UDP DNS,
metadata, external HTTP/HTTPS, Firebase/Google Cloud and Supabase reachability. Chromium
also attempts an external WebSocket connection. Probes are bounded and use no API credentials
or project-specific production requests. A temporary guest-loopback server is the positive control.
Browser negative probes are not aborted by a request interceptor; actual failures are observed.

The collector records probe results, executable hashes, browser response/failure events,
WebSocket diagnostics and owned-process relationships, and rechecks configuration during probes.
Incomplete browser errors, missing observations or any external success prevent a passing result.
It closes its browser/local server; bounded child processes are owned by the collector.

Even a successful observation collection remains
`PROBES_PASS_HOST_BOUNDARY_REVIEW_PENDING`: independently verify the exact launched configuration,
mapping boundary and guest process context. No JSON result, environment flag or matching username
automatically unlocks the existing runtime gate. No process-wide packet capture is claimed.
Sandbox-specific execution policy, interface enumeration, Chromium failures and fresh-guest library
compatibility have not been runtime validated; any incompatibility must stop, preserve evidence
and be repaired/retested rather than changing a failure into an assumed pass.

Evidence remains guest-local. Do not export entire evidence directories: never export profiles,
storage state, cookies, tokens, passwords or raw sensitive diagnostics. Export only reviewed,
allowlisted sanitized report/screenshot files through a separately approved mechanism.

## F. Firebase compatibility and emulator lifecycle

Static inspection of installed firebase-tools confirms its generated configuration fields.
The QA backend now accepts only exact projectId, databaseURL and storageBucket values for
demo-peerswap-d4-qa, with FUNCTIONS_EMULATOR=true and the existing QA environment guard.
The databaseURL/storageBucket are unused synthetic CLI metadata, not permission to access
Realtime Database or Storage. Unknown fields, paths, wrong identities and non-emulator contexts fail.
The launcher continues to reject inherited FIREBASE_CONFIG, even if it resembles the valid child payload.

The unconditional runtime stop remains intact. Emulator startup/health/Rules verification,
guest cache/PATH wiring, process-tree lifecycle and SDK/Functions routing certification remain
the next gated implementation stage after Gate B. No runnable emulator lifecycle is claimed.
No automatic imports/exports or reset paths were added.

## G. Fixture and browser readiness

The ten scenario definitions and six widths remain unchanged. Executable fixture preparation
and authenticated current-MVP journeys are NOT implemented/certified in this phase because the
brief gates those stages on successful B/C verification and separate execution approvals.
Do not reuse the legacy financial E2E suite, retained Demo Day users or assume Discovery filters
are on Dashboard. The exact-origin policy still needs integration into that future runner.

## H. Checks actually executed

| Check                                                | Result                                                        |
| ---------------------------------------------------- | ------------------------------------------------------------- |
| Root unit command including new tests                | 190 passed, 0 failed; previous 182 preserved                  |
| Frontend and E2E TypeScript, no emit                 | PASS                                                          |
| Backend TypeScript, no emit                          | PASS                                                          |
| Scoped ESLint on changed/new TS/MJS code             | PASS                                                          |
| PowerShell parser checks, both guest scripts         | PASS, zero syntax errors                                      |
| Java compile-only check in owned temporary directory | PASS; probe was not executed                                  |
| Disposable backend preparation                       | PASS: 17 sources, 34 artifacts, all seven Calendar V2 modules |
| Guest-verifier host refusal                          | PASS negative check, before probes                            |
| Final offline bundle hash/inventory validation       | PASS                                                          |
| Sandbox/emulator/authenticated E2E execution         | NOT EXECUTED — approval boundary                              |

Commands used installed absolute Node 24/22 paths. Reproducible entrypoints:

```text
<Node24> --experimental-strip-types --test test/weekly-points.test.mjs test/*.unit.test.mjs
<Node24> scripts/d4-qa/sandbox-bundle.mjs --project=demo-peerswap-d4-qa
<Node24> scripts/d4-qa/prepare.mjs --prepare --project=demo-peerswap-d4-qa --node22=<Node22>
```

Production build and backend SDK/security/emulator integration suites were not executed or
claimed as passing. Node strip-types emits the existing module-type warning for the pure
Functions helper import; its CommonJS package contract was preserved.

## I. Remaining risks, preservation and rollback

High: actual guest containment is unverified. Medium: guest compatibility/lifecycle and
authenticated fixtures remain pending. Resource risk: free additional RAM before launch.
Evidence export and Sandbox disposal need an approved plan; do not close a diagnostic guest
before preserving approved evidence. Failed collection is intentionally one-shot; no automatic reset.

Preserve all earlier dirty-tree changes. Rollback removes only this phase's eight new files
and reverses only the narrow CLI-configuration hunk in functions/src/d4-qa.ts. Never use
git reset/clean/checkout on this checkout. Temporary bundle directories are retained; deleting
them requires reviewed exact-path/ownership verification. No retained data was deleted.

## J. Exact next approval

Approve launching ONLY the generated `PeerSwap-D4-offline.wsb` identified by the checksum
above, copying/verifying the bundle into guest-local storage, and running ONLY Gate B
containment collection (including fresh Chromium connectivity probes).

This approval must NOT include emulator startup, synthetic accounts, authenticated browser QA,
host network/policy changes, package installation, writable output mapping or deletion/disposal
of retained evidence. Those require separate approval. The brief explicitly requires separate
approval before launching Windows Sandbox; the current prompt did not grant it.
