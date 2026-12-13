# PeerSwap Learning demo

Run this workflow from the PeerSwap checkout. The Node launcher creates a fresh temporary stage for each run. The npm workflow is verified on Windows. Linux and macOS have host checks and are unverified.

## Prerequisites

- Installed Node 22 for the Firebase Functions emulator and Node 24 for the application and browser runtime.
- Installed Java 21 or later, the repository’s existing dependencies, and the exact Firestore emulator JAR expected by the installed Firebase CLI.
- Installed Google Chrome. The launcher uses Playwright’s Chrome channel, a dedicated temporary profile, and Chrome sandboxing.
- At least 2,400 MiB available and host commit below 88% on Windows and Linux. On macOS the launcher uses system-wide memory pressure. Reserve TCP ports 3000, 8187, 9197, 5187, 4197, 4400, 4500, and 9150.

If a tool is outside the standard locations, set `LEARNING_NODE22`, `LEARNING_NODE24`, `LEARNING_JAVA_HOME`, `LEARNING_EMULATOR_CACHE`, or `LEARNING_CHROME` to its absolute path. `LEARNING_JAVA_HOME` points to the Java runtime directory. A working Java 21+ on PATH, `JAVA_HOME`, or a recognized installed runtime is picked up automatically. The launcher uses Windows `typeperf` and `netstat`, Linux `/proc/meminfo` and `lsof`, or macOS `memory_pressure` and `lsof`. The tools must already be installed.

## Launch

Run from PowerShell or Command Prompt in the repository root.

```text
npm.cmd run demo:preflight
npm.cmd run demo:learning
npm.cmd run demo:smoke
npm.cmd run demo:verify
```

Use `npm` in place of `npm.cmd` on Linux or macOS. On Windows, `npm.cmd` calls the Node launcher without PowerShell script execution or Execution Policy changes. For a visible smoke run, use `npm.cmd run demo:smoke -- --headed`.

The original `scripts/learning-demo.ps1` remains available. Use its `-Mode Preflight`, `-Mode Demo`, `-Mode Smoke`, or `-Mode Verify` option in environments that permit PowerShell scripts.

| Mode | Result |
| --- | --- |
| `Preflight` | Checks the installed toolchain, emulator metadata, host memory, reserved ports, and repository configuration. Starts no services. |
| `Smoke` | Starts the owned local stack, checks containment and SDK binding, signs in a synthetic learner in headless Chrome, verifies the six paths and active and completed history, then shuts down. Add `-- --headed` to the npm command to verify the visible Chrome window with the same automatic shutdown. |
| `Demo` | Runs the same service and containment checks, then opens an isolated visible Chrome window on the authenticated catalog. Close its Learn tab or window when finished. |
| `Verify` | Runs the focused Rules, callable, and authenticated Chrome regression suites sequentially. |

Use `LEARNING_DEMO_TESTS` only with Verify to run a comma-separated subset of the suites available for the selected flags. Callable HTTP, Firestore Rules, Discovery and chat-requests suites are available in every configuration. The default lesson configuration selects `e2e/learning-expansion.browser.mjs` and `e2e/learning-persistence.browser.mjs`. Verify substitutes `e2e/learning-journey.browser.mjs` for the expansion suite when the Journey is enabled. Unrecognized entries are rejected.

The Journey is off by default. Set `$env:VITE_LEARNING_JOURNEY='true'` in PowerShell before running `npm.cmd run demo:learning`. The Journey uses the shared WebGL renderer when available. Set `$env:VITE_LEARNING_JOURNEY_3D='false'` before launch for the CSS fallback, or remove `VITE_LEARNING_JOURNEY` to restore the original path detail. With the Journey and its 3D renderer enabled and the immersive workspace flag removed, Verify also includes `e2e/learning-journey-3d.browser.mjs`. These flags govern presentation. [3D Journey founder review guide](PHASE_2B4_3_1_FOUNDER_REVIEW_GUIDE.md)

### Immersive lesson workspace

```powershell
npm.cmd run demo:preflight
$env:VITE_LEARNING_JOURNEY = 'true'
$env:VITE_LEARNING_WORKSPACE = 'true'
npm.cmd run demo:learning
```

Open **C++ Fundamentals** and select **Displaying text and numbers**. Drag the separator or use arrow keys on the focused separator. Use **Lesson**, **Reference**, and **Submissions** for theory, keyword search and the latest server-owned result summaries. The activity pane contains formative practice, the code editor where applicable, and a separate verified quiz. Start the quiz and submit the required check to see verified completion. On mobile, switch between sections with the workspace’s bottom controls.

HTML & CSS opens a sandboxed preview with separate HTML and CSS buffers. SQL runs read-only SQLite queries against the sample books and loans tables. C++ and Python let learners edit and predict output or work through the existing exercises. The workspace does not compile or run arbitrary C++ or Python programs. Bounded edits are stored per browser tab and Learning generation for the active synthetic account.

In the verified quiz, choose an answer and select **Check answer**. Confirm the green check or red cross after verification. **Try again** unlocks the incorrect selection. **Continue** leaves the correct answer visible until the learner advances. The header’s **Learning feedback sound** button changes the device preference immediately and remembers it across reloads. The first quiz interaction activates sound when Chrome permits it.

Open HTML & CSS to exercise Monaco’s local HTML formatter and CSS diagnostics. C++ and Python have code editing and syntax highlighting. For an editor startup issue, the workspace can use the native textarea. SQL selects its own local worker and offers cancellation and reset. Preview input that includes unsupported resource CSS is paused until corrected. Check the printed stage evidence if an initialization issue persists.

The editor saves a bounded draft locally as you type. It can restore the draft after a reload or new tab in the same authenticated profile for up to seven days. Sign-out, account switching and Learning erasure clear that owner’s draft records. The demo’s isolated profiles are disposable, so a new demo run starts fresh. Copy any unsaved edits if another tab saved a newer draft or browser storage is unavailable.

With the workspace enabled, `npm.cmd run demo:smoke` opens a pinned lesson. `npm.cmd run demo:verify` selects the immersive and feedback suites with the same callable, Rules, Discover and consent checks. Remove the workspace variable before running the older lesson and 3D Journey browser suites. Use one suite at a time for focused verification.

```powershell
$env:LEARNING_DEMO_TESTS = 'e2e/learning-workspace-feedback.browser.mjs'
npm.cmd run demo:verify
$env:LEARNING_DEMO_TESTS = 'e2e/learning-workspace-performance.browser.mjs'
npm.cmd run demo:verify
Remove-Item Env:LEARNING_DEMO_TESTS
```

Close the owned demo tab, then remove `VITE_LEARNING_WORKSPACE` and relaunch to return to the original lesson view. Leave the Journey flag set to keep the 3D path. Rolling back the layout requires no progress migration. Each demo launch creates fresh synthetic data.

## Demo walkthrough

### Learning Interactive preview

Set `VITE_LEARNING_V2=true` and `VITE_LEARNING_INTERACTIVE=true` before starting the Node launcher to review the continuous Python Journey and formative recovery. Python Run remains disabled. The [Learning Interactive runbook](learning-interactive/RUNBOOK.md) includes the focused Chrome test and rollback.

### Learning V2 pilot on Windows

Run from the PeerSwap repository on the Windows host. The npm launcher creates a disposable loopback emulator stage and an isolated installed Chrome context. Its synthetic pilot account starts at zero Learning XP.

```powershell
npm.cmd run demo:preflight
$env:VITE_LEARNING_V2 = 'true'
npm.cmd run demo:learning
```

Open the HTML/CSS course, then the Journey. The cascade lesson unlocks the responsive toolbar lesson when mastered. Try an incorrect practical response and inspect the criterion feedback. Knowledge checks and review earn zero. Eligible practical and distinct transfer evidence earn 3 and 2 XP. The preview demonstrates layout and stays formative. Profile shows the authenticated learner's total.

```powershell
node scripts/learning-v2/author.mjs check
node scripts/learning-v2/author.mjs preview --uz
$env:LEARNING_DEMO_TESTS = 'test/learning-xp-v2.http.mjs,test/learning-v2.http.mjs,e2e/learning-v2.browser.mjs'
npm.cmd run demo:verify
Remove-Item Env:LEARNING_DEMO_TESTS
```

Close the demo Chrome tab to stop its owned stack. Remove `VITE_LEARNING_V2` before restarting to use the legacy experience. With V2 enabled, `/learn/catalog?legacy=true` opens the legacy catalog. The reward fence survives a visual rollback on the same synthetic database. Production deletion and external execution are separately scoped. [V2 rollback](phase2b4_4_1c/PHASE_2B4_4_1C_ROLLBACK_RUNBOOK.md) · [V2 evidence](phase2b4_4_1c/PHASE_2B4_4_1C_FINAL_REPORT.md)

### V2 refined vertical slice

With `VITE_LEARNING_V2=true`, `npm.cmd run demo:learning` opens the refined catalog in the isolated demo Chrome profile. Open **Accessible responsive controls** to explore the Journey, use **Outline view** for the keyboard-friendly list or reduced-motion layout, and complete the two existing verified competencies to unlock the formative project. The project does not award XP. Set `VITE_LEARNING_V2_REFINEMENT=false` before launch to restore the earlier V2 presentation and r1 study copy.

Run the following in a separate shell after the demo has shut down. The visual reviewer prints a local file URL and can be opened offline with no account or running services.

```powershell
$env:VITE_LEARNING_V2 = 'true'
$env:LEARNING_DEMO_TESTS = 'e2e/learning-v2.browser.mjs,e2e/learning-v2-3d.browser.mjs,e2e/learning-v2-reviewer.browser.mjs'
npm.cmd run demo:verify
Remove-Item Env:LEARNING_DEMO_TESTS
node scripts/learning-v2/visual-reviewer.mjs
```

[Refinement evidence](phase2b4_4_1c1/PHASE_2B4_4_1C1_FINAL_REPORT.md)

### Python beginner study

With V2 and its refinement enabled, open **Explore Python** in the Learning catalog. The rebuilt study uses the original 20 lessons, a visual Journey, focused activities and draft-only Monaco. The Run control shows that a secure runner is required. Local practice cannot provide verified mastery or XP. [Rebuild walkthrough and rollback](learning-rebuild/RUNBOOK.md)

```powershell
$env:VITE_LEARNING_V2 = 'true'
$env:LEARNING_DEMO_TESTS = 'e2e/learning-rebuild.browser.mjs'
npm.cmd run demo:verify
Remove-Item Env:LEARNING_DEMO_TESTS
```

[C.2 evidence](learning-v2/C2_IMPLEMENTATION_REPORT.md)

For a short supervised check that exits automatically, use `npm.cmd run demo:smoke -- --headed` with the same V2 flag.

### Learning XP pilot

```powershell
Set-Location -LiteralPath 'D:\for_work\taqdimotlar\p2pswap'
npm.cmd run demo:preflight
$env:VITE_LEARNING_JOURNEY = 'true'
$env:VITE_LEARNING_WORKSPACE = 'true'
$env:VITE_LEARNING_XP = 'true'
npm.cmd run demo:learning
```

The Node launcher sets the matching local server gate and pins activation to the new disposable emulator run. The browser and callable must both pass the existing exact project, database, endpoint and pilot checks. The demo opens the authenticated catalog in a dedicated Chrome profile. Its learner starts with 35 confirmed XP and has archived synthetic work available for reconciliation.

1. On Learning, review the current balance and choose **Add previous learning XP**. Use **Continue adding previous XP** when another batch remains. The archive adds lifetime XP without a reward animation or a weekly increment.
2. Open **Displaying text and numbers** and use **Verified quiz**. A correct first answer grants 10 assessment XP, 5 perfect-answer XP and 20 lesson XP. To see the retry behavior, start a fresh demo run, submit an incorrect answer and choose **Try again**. A successful retry earns 10 assessment XP and 20 lesson XP.
3. Choose **Continue** to see the actual reward breakdown. Reload or revisit the lesson to see the confirmed balance and the existing result without another award.
4. Open your own Profile to see the separate Learning XP summary. Weekly XP remains server-side in this phase.
5. For weekly and authorization evidence, run the focused suite below. It inspects two ISO week documents, historical lifetime-only credit, concurrent requests, duplicate prevention and erasure. It creates synthetic fixtures in a fresh local emulator stage.

```powershell
$env:LEARNING_DEMO_TESTS = 'test/learning-xp.http.mjs,e2e/learning-xp.browser.mjs'
npm.cmd run demo:verify
$env:LEARNING_DEMO_TESTS = 'test/learning-xp-performance.http.mjs'
npm.cmd run demo:verify
Remove-Item Env:LEARNING_DEMO_TESTS
npm.cmd run demo:smoke
```

For rollback, close the owned demo tab and remove `VITE_LEARNING_XP` before restarting the Node launcher. Leave the Workspace and Journey variables set to retain those experiences. XP indicators disappear and the server stops XP issuance and reconciliation. The feature gate does not delete progress or XP records. The demo stage itself is disposable. [Policy and rollback](PHASE_2B4_4_XP_ARCHITECTURE_ADR.md)

### Existing Learning flows

1. Start at `/learn/catalog`. Look for the six bilingual paths. Search by name or try the category and skill filters.
2. Open C++ Fundamentals at `/learn/paths/cpp-foundations`. The seeded learner has verified the first lesson. Continue to its next required check. Try the output exercise in Displaying text and numbers, look at the feedback, then retry.
3. Open HTML & CSS and reorder the document structure in the second lesson. Open SQL and identify the returned columns in the SELECT lesson. These exercises use fixed lesson data.
4. Open Interface Design or Digital Marketing for visual examples and a practical project checklist. A self-check is separate from the required verified quiz.
5. Open My Learning at `/learn`. Review the active C++ release and the earlier completed release. The two versions have independent histories.
6. Use Find a Peer to open the filtered Discover directory. Open a synthetic mentor’s profile and review or edit the suggested introduction. The existing Send request button remains a separate action.

## Isolation and shutdown

The launcher selects the existing local pilot binding `demo-peerswap-chat-ui`, Firestore `(default)`, Auth 9197, Firestore 8187, Functions 5187 in `us-central1`, Vite 3000, and deny-only proxy 4197. It sets the Firebase emulator, Chat Workspace, Learning preview, and Learning persistence Vite flags for the child process and supplies the existing Learning server flags, exact endpoints, and a fresh signing key. The Node launcher sets these values in the disposable stage and its own child processes.

The seeder creates the synthetic learner and six mentors in fresh in-memory emulators, applies the pilot claim, and prepares representative progress through the existing callables. It generates temporary account credentials in memory and signs in automatically. The Node launcher gives Functions its signing key through a disposable `.env.local` and removes that file after shutdown. The CLI profile, browser profile, and local evidence use the new temporary stage. The workflow uses no Demo Day snapshots.

The Node transport guard denies external socket and DNS requests. The Chrome deny proxy and route guards restrict HTTP and WebSocket traffic, including IPv4 and IPv6 preflight probes. The launcher checks owned loopback listeners, Rules readback, and the exact browser SDK binding before synthetic authentication.

Close the owned Chrome tab or window to finish. Ctrl+C in the Node launch terminal requests the same shutdown and lets the current check finish. The launcher stops its Vite process and Firebase CLI’s `emulators:exec` shuts down its emulator children. An occupied port is reported with its PID before launch. Leave unrelated services running or retry after their owner closes them. The launcher does not terminate a process on discovery alone.

If startup fails, read the evidence path printed by the launcher. Check the indicated tool, memory threshold, reserved port, or binding. If the browser shows an error after a closed session, start a fresh launch. The app is available only while the owned session is running. Emulator progress is disposable across runs. Discover filters loaded profiles, so it may offer Load more. Keep raw debug logs local and share only reviewed evidence.
