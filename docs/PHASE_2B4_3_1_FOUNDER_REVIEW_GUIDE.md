# Review the 3D Learning Journey

Run on the Windows host from the PeerSwap checkout. The existing preflight checks Node 22 and 24, Java 21+, cached emulator binaries, Chrome, host memory, and reserved loopback ports. The launcher opens a dedicated Chrome profile with a synthetic learner. [Demo runbook](LEARNING_DEMO_RUNBOOK.md)

```powershell
Set-Location 'D:/for_work/taqdimotlar/p2pswap'
npm.cmd run demo:preflight
$env:VITE_LEARNING_JOURNEY = 'true'
Remove-Item Env:VITE_LEARNING_JOURNEY_3D -ErrorAction SilentlyContinue
npm.cmd run demo:learning
```

1. Open **C++ Fundamentals** in Learn. Check the verified checkmark, the lime recommendation, the activity-specific engravings, and the crest between modules. Hover or press a lesson and open its preview. Use **Continue learning** and **Curriculum**.
2. Open Python, HTML & CSS, Interface Design, SQL, and Digital Marketing. Switch themes and languages in the header. Try **Find a peer** and **Return to Learning** from Interface Design. At mobile widths, the preview opens from the bottom.
3. The diagnostic attribute on the Journey map shows the active mode. In Chrome DevTools Console, read `document.querySelector('.journey-map')?.dataset.renderer`. It returns `webgl` after the first genuine frame, or `css` during initialization and fallback. `dataset.rendererReason` describes CSS mode. [Visual comparison](evidence/phase2b4_3_1/compare.html)

Close the owned Demo tab before changing flags. Set `$env:VITE_LEARNING_JOURNEY_3D='false'` and run `npm.cmd run demo:learning` to inspect the CSS fallback. Remove `VITE_LEARNING_JOURNEY` and run the same command to restore the original Curriculum path detail. Each launch starts a fresh disposable local store. Presentation rollback requires no data migration.
