# C.2 performance report

Five consecutive navigation sets used installed Chrome on the Windows host and the owned loopback Learning emulators. The Python browser used the same authenticated context repeatedly at 1440 × 900 with reduced motion. Catalog starts with a full document navigation. Course, Workspace and lesson-to-lesson numbers include the corresponding interaction and result locator. First theory shares the Workspace start clock and waits for the first paragraph. The WebGL suite used headed Chrome with five repeat reloads after its initial frame. All times are milliseconds.

| Metric | Samples | C.2 median | Range | Baseline and difference |
| --- | ---: | ---: | ---: | --- |
| Catalog heading | 5 | 923 | 905–942 | C.1 historical warm median 924. Observed difference −1, within host and method variability |
| Python course overview | 5 | 451 | 400–456 | New V2 route, no matched baseline |
| Python Workspace | 5 | 431 | 416–919 | New V2 route, no matched baseline |
| First Python theory | 5 | 435 | 419–924 | New V2 route, no matched baseline |
| Python lesson navigation | 5 | 70 | 56–82 | New V2 route, no matched baseline |
| Formative check to feedback | 5 | 40 | 33–42 | New client-only check, no matched baseline |
| Existing Journey first semantic nodes | 5 | 923 | 896–1,449 | C.1 has a single sample using a different initial-load condition |
| Existing Journey first visible WebGL frame | 5 | 1,296 | 1,001–1,456 | No matched repeated baseline. Initial samples were 2,954 in C.1 and 2,623 in C.2. No renderer speedup is claimed |

Five observations support a median and range. They do not establish a stable tail percentile. The first Python load from a fresh browser profile and physical-device performance remain unmeasured. No new fetch, dependency, or GPU work was added to the Python screen. The Python bundle is lazy and the existing WebGL renderer is untouched.

[Raw Python times](evidence/timings.json) · [WebGL times](evidence/journey-v2-webgl.json) · [Prior performance report](../phase2b4_4_1c1/PHASE_2B4_4_1C1_PERFORMANCE_REPORT.md)
