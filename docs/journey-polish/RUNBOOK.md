# Local review

Run these commands in the PeerSwap checkout on Windows. Close an existing owned demo tab first to free the launcher’s loopback ports.

```powershell
npm.cmd run demo:preflight
$env:VITE_LEARNING_V2 = 'true'
$env:VITE_LEARNING_INTERACTIVE = 'true'
Remove-Item Env:VITE_LEARNING_JOURNEY_POLISH -ErrorAction SilentlyContinue
npm.cmd run demo:learning
```

In the isolated Chrome window, choose **Explore Python**, then **Explore journey**. Select a lesson to open its preview. Press Escape or click outside to close it. Use **Outline view** for a list.

For focused verification, close the demo window and use the same flags with:

```powershell
$env:LEARNING_DEMO_TESTS = 'e2e/journey-polish.browser.mjs,e2e/learning-interactive.browser.mjs'
npm.cmd run demo:verify
```

To restore the prior continuous Journey, set `VITE_LEARNING_JOURNEY_POLISH=false` and relaunch. Setting `VITE_LEARNING_INTERACTIVE=false` still restores the earlier single-module layout. No data migration is involved.
