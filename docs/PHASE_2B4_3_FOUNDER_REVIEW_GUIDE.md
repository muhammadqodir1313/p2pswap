# PeerSwap Learning Journey review

Use the existing Windows host. The repository-owned Node launcher checks installed Node 22 and 24, Java 21+, Chrome, the cached Firestore emulator, available memory, commit pressure, and reserved ports. It opens a separate Chrome profile with a synthetic learner. [Full prerequisites and isolation](LEARNING_DEMO_RUNBOOK.md)

Run these commands in PowerShell from the PeerSwap checkout.

```powershell
Set-Location 'D:/for_work/taqdimotlar/p2pswap'
npm.cmd run demo:preflight
$env:VITE_LEARNING_JOURNEY = 'true'
npm.cmd run demo:learning
```

1. Open **Learn** and choose **C++ Fundamentals**. The Journey is the default. Look for the first verified checkmark, the recommended node in lime, the connected path, and the module milestones. The map uses icons and status indicators. Lesson titles appear when opening a preview or switching to **Curriculum**.
2. Open a node on desktop and at a narrow width. The preview opens beside the node on desktop and as a bottom sheet on mobile. Close it with Escape or the close button. Try **Find next lesson**, then **Continue learning**.
3. Open **My Learning** to compare the active C++ release with the earlier completed release. The seeded learner has verified actual assessments through the local Functions emulator. Practice feedback stays separate from verified completion.
4. Return to **Learn** and open Python, HTML & CSS, Interface Design, SQL, and Digital Marketing. From Interface Design, try **Find a peer**. Confirm the Discover filter and use **Return to Learning**. A request can be edited and sent from the existing consent dialog.
5. Use the app header’s language selector and theme button to review Uzbek, English, light, and dark. At mobile widths the original app dock stays at the bottom.

Close the owned Chrome tab when finished. To restore the previous path detail in a new run, remove the flag and start the launcher again.

```powershell
Remove-Item Env:VITE_LEARNING_JOURNEY -ErrorAction SilentlyContinue
npm.cmd run demo:learning
```

The flag has no effect on stored progress. Each demo launch starts its own disposable emulator data, so fresh demo data on restart is expected.
