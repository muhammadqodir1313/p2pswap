# Journey readiness

Installed Chrome 158.0.8127.88 ran ten full navigations per variant at 390 × 800. Both variants used the same synthetic loopback harness, test script and first-visible-node checkpoint. The previous continuous layout was selected through the rollback flag. Runs used separate disposable stages and a reused authenticated context within each stage.

| Variant | Minimum | Median | Maximum |
| --- | ---: | ---: | ---: |
| Previous continuous Journey | 895 ms | 1,449.5 ms | 1,586 ms |
| Polished Journey | 1,450 ms | 1,550.5 ms | 2,047 ms |

The polished median was 101 ms higher (7%). The benchmark includes the development server and emulator rather than measuring rendering alone. Recorded ranges overlap and this single local sample cannot establish the cause or a repeatable regression. No dependency, network image, render loop or scroll handler was added. Opening the preview preserved all 20 node coordinates at every tested width.

[Before samples](evidence/readiness-before.json) · [After samples](evidence/readiness-after.json)
