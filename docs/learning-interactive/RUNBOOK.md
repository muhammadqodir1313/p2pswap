# Local founder review

Use the existing Windows host and local dependencies. Close an already-running owned Learning demo tab before using the same port set for another run.

```powershell
npm.cmd run demo:preflight
$env:VITE_LEARNING_V2 = 'true'
$env:VITE_LEARNING_INTERACTIVE = 'true'
npm.cmd run demo:learning
```

The launcher opens its isolated Chrome profile with the synthetic pilot learner at the authenticated catalog. Open **Explore Python**, choose **Explore journey**, and use the chapter menu, Outline view or any available node. Open **What Python does**, then **Continue to practice**. Enter 3 for the first output prediction and proceed to the follow-up. The review queue returns the missed question. Correct answers to the initial exercise and follow-up are 8 and 5. Finish after the review queue is clear.

Choose **Open code practice** to see Monaco, the plain-text option, the disabled Run control and the separately captioned expected lesson-example output. Use **Combining functions and collections** to open the formative mini-project. The answer to its practice count is 2. Python enrollment, a real runtime and trusted submission are unavailable in this preview.

```powershell
$env:LEARNING_DEMO_TESTS = 'e2e/learning-interactive.browser.mjs'
npm.cmd run demo:verify
Remove-Item Env:LEARNING_DEMO_TESTS
```

Close the owned demo tab to stop the local stack. Read the [general demo runbook](../LEARNING_DEMO_RUNBOOK.md) and [rollback](ROLLBACK.md).
