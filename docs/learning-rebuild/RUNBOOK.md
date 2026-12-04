# Local review runbook

## Open the rebuilt demo

Run these from the repository root in PowerShell. The Node launcher owns the loopback listeners, synthetic accounts, isolated Chrome and shutdown. The desktop must meet its existing memory and port checks.

```powershell
$env:VITE_LEARNING_V2 = 'true'
npm.cmd run demo:learning
```

Open Learning, choose **Explore Python**, then **Explore journey**. Select a node to review its objective or choose Outline. Switch to Functions and practical application and inspect the locked book report. Open the first lesson, continue to Try, enter an incorrect output, show a hint, then correct it. Code opens the existing Monaco editor. Use the header for Uzbek/English, light/dark and feedback sound. Run is disabled pending the secure-code-runner task. The book report becomes available after a correct formative check in Functions and lists.

## Verify and roll back

Close the demo tab and wait for its owned servers to shut down. The guard rejects port conflicts.

```powershell
$env:VITE_LEARNING_V2 = 'true'
$env:LEARNING_DEMO_TESTS = 'e2e/learning-rebuild.browser.mjs'
npm.cmd run demo:verify
$env:VITE_LEARNING_REBUILD = 'false'
$env:LEARNING_DEMO_TESTS = 'e2e/learning-python-study.browser.mjs'
npm.cmd run demo:verify
Remove-Item Env:LEARNING_DEMO_TESTS,Env:VITE_LEARNING_REBUILD
```

Set the rollback variable before launching the demo to use the C.2 presentation. Rollback uses the same local marks and draft namespace. It does not change the immutable releases, signed assessment state or XP. The local shell for the demo initializes a fresh synthetic namespace per launch. No production credentials are required.
