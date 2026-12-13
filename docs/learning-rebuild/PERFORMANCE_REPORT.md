# Performance

## Method

Installed Windows Chrome with the local sandbox intact, a synthetic authenticated learner, and guarded loopback Firebase and Vite. The baseline ran the original Python and HTML/CSS WebGL harnesses before source edits. The rebuilt run uses ten warm navigation sets in one context and five fresh authenticated contexts across the same local stack. Fresh context is a browser-session boundary, not a restart of the application server or a cold-machine measurement. Readiness requires a visible destination heading, node, theory paragraph, editor readiness marker or feedback, depending on the metric.

Catalog, course link and formative feedback have similar before-and-after boundaries. The new Journey and Monaco had no Python equivalent. The old lesson navigation used the Previous link, while the new run uses Next. First theory uses a dedicated direct navigation after the rebuild, while the older result includes opening the lesson through Resume. Report these as separate observations. No hypothetical execution timing is included.

The signed HTML/CSS regression recorded eight distinct verified responses and balance updates, ranging from 256 to 415 ms. These operations are not statistical repeats of one request and are never compared with client-only checks. The HTML/CSS WebGL renderer was preserved, with its repeated pre-edit samples included separately.

[Before Python samples](evidence/benchmarks/python-before.json) · [Signed HTML/CSS samples](evidence/benchmarks/verified-html-css-after.json) · [WebGL baseline](evidence/benchmarks/html-css-webgl-before.json)

## Results

Chrome 158.0.8127.88 on the Windows host. Values are minimum / median / maximum in ms.

| Metric | Baseline warm, n=5 | Rebuild warm, n=10 | Fresh context, n=5 | Comparable median change |
| --- | --- | --- | --- | --- |
| Catalog | 893 / 910 / 941 | 904 / 1,533.5 / 2,015 | 1,523 / 1,604 / 2,052 | +623.5 ms in this run |
| Course from catalog | 389 / 420 / 448 | 404 / 419.5 / 449 | — | −0.5 ms |
| Course direct document | — | — | 950 / 1,462 / 1,559 | — |
| First theory | Old Resume path 414 / 910 / 935 | 925 / 1,437.5 / 1,528 | 1,421 / 1,497 / 1,509 | Different start boundary |
| Journey and first visible spatial node | — | 405 / 418.5 / 486 | — | New route |
| Theory-to-Try activity | — | 25 / 37.5 / 47 | — | New step |
| Client feedback | 33 / 41 / 50 | 38 / 45.5 / 57 | — | +4.5 ms |
| Monaco entry and readiness | — | 396 / 919.5 / 980 | — | New editor |
| Lesson transition | Previous 57 / 72 / 74 | Next 42 / 52.5 / 70 | — | Different direction |
| Trusted Python execution | — | BLOCKED | — | — |

Catalog readiness regressed in the measured run. The sample range is wider after reconstruction and the workload and host were not resource-matched. The data does not identify which asset or query accounts for the difference. Course readiness remained essentially flat. No speedup is claimed. Dedicated GPU measurements and stable tail percentiles were outside this sample size.

[Actual post-edit timings](evidence/benchmarks/python-after.json)

