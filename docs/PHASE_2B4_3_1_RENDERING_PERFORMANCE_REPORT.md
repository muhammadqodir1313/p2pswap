# Phase 2B.4.3.1 rendering performance

26 November 2026 · Local Windows emulator measurements

## Method and hardware

The pre-change CSS run used the existing demo Verify workflow. It recorded the progression from `page.goto` to the full set of semantic lesson controls and the authoritative primary action. The post-change suite repeated those milestones for all six paths, added first verified WebGL draw time, and revisited C++ twice. Data came from the same Windows host, loopback stack, and browser family in isolated Chrome profiles. The CSS run used headless Chrome and the 3D data used headed Chrome. Dev-server warming, emulator freshness, distinct browser processes, and a low sample count limit the comparison.

The 3D run used Chrome 158 on Windows 11 Pro build 26300, an Intel Core i7-1185G7, and Intel Iris Xe Graphics. Chrome reported ANGLE Intel Iris Xe Direct3D11 WebGL 2. It used the real hardware-backed context on this host. Responsive runs used browser viewport emulation at 320, 390, 768, 1024, 1440, and 1728 CSS px. [CSS measurements](evidence/phase2b4_3_1/css-baseline-timings.json) · [Raw 3D measurements](evidence/phase2b4_3_1/journey-3d-metrics.json)

## Navigation and rendering

| C++ journey measurement | Prior CSS | Genuine 3D |
| --- | ---: | ---: |
| First navigation to 20 native lesson controls | 4,841 ms | 2,060 ms |
| First navigation to authoritative primary action | 4,992 ms | 2,065 ms |
| First genuine draw | — | 3,995 ms |
| Warm navigation to 20 native lesson controls | 1,441 ms | 1,457 and 1,461 ms |
| Warm navigation to first genuine draw | — | 1,466 and 1,476 ms |

The first 3D setup lagged native controls by 1,935 ms in this run. The CSS medallions and actions covered that interval. The two warm 3D draws followed the controls by 9 and 15 ms. The previous Phase 2B.4.3 report’s 973 ms warm result came from a different run. The contemporary CSS sample is the primary comparison here. Differences in cold navigation are sensitive to Vite startup and emulator variance. [Previous performance baseline](PHASE_2B4_3_LEARNING_JOURNEY_IMPLEMENTATION_REPORT.md)

## Frame and memory observations

- The active Journey had one WebGL canvas. Switching to Curriculum removed it. Three repeated mounts showed four visible slots, four GPU-uploaded geometries, and one renderer texture at the starting viewport. The discarded contexts reported lost after teardown.
- Final viewport samples showed 4–9 visible slots overall, capped at 18. At representative viewport samples shown in the evidence, previously uploaded geometries stayed at eight and draw calls ranged from 17 to 38. The canvas used a 1.25 pixel ratio in the selected views. Resources are disposed on unmount, and no per-node fetch or permanent frame loop was added.
- Measured JavaScript frame submission averaged 1.28 ms by the end of the responsive samples. The maximum recorded submission was 15.80 ms, including initial work. These values cover CPU-side updates and submission. They do not measure GPU execution time. Thirty-eight scroll frame intervals measured 16.7 ms median, 16.9 ms at the 95th percentile, and 16.9 ms maximum during the sampled scroll.
- A settled scene produced zero new frames in the 250 ms idle check. Hover resumed demand frames. Reduced motion, hidden off-screen nodes, and viewport changes were also exercised.
- Chrome’s JavaScript heap snapshots were about 63.4 MB before and 47.5 MB after three mount/teardown cycles. Garbage collection makes these sample values variable. They support the DOM and context checks, and do not quantify allocated VRAM or prove long-session memory bounds.
- Context loss cleared all WebGL visual flags. When context creation was deliberately unavailable, CSS preserved lesson buttons and verified states. Reload in the same contained browser restored WebGL when capability returned.

## Bundle impact

The initial staged Vite build reported a lazy renderer chunk of **734.39 kB minified and 196.40 kB gzip**. This measured the renderer, Three.js, React Three Fiber, and their bundled dependency closure with the app’s shared React chunks already factored out. Vite warned that it exceeded the 500 kB minified chunk advisory. Keeping the import behind a Vite development condition removed the renderer chunk from the final production artifact, even with the local Journey flags set. The enabled local renderer still carries the measured dependency cost when it loads. Curriculum and an explicitly forced CSS preference render without importing the 3D module. [Initial chunk measurement](<C:/Users/farho/AppData/Local/Temp/peerswap-journey3d-build-32a80018/results/production-build.log:135>) · [Final build](<C:/Users/farho/AppData/Local/Temp/peerswap-journey3d-build-32a80018/results/production-build-final.log>)

The findings apply to this hardware, browser and local application scenario. Physical iOS and Android, software WebGL throughput, native GPU timers, battery usage, and long-duration profiling remain unverified.
