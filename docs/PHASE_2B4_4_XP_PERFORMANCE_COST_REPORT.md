# Learning XP performance and cost

27 November 2026 · Windows host · Isolated synthetic Firebase emulators

## Measurements

Each timing run used five fresh synthetic accounts, the same signed first-pass check in the same course, separate emulator starts, and no concurrent build. The warm rows use samples 2–5. HTTP results include loopback, Function invocation, validation, grading and Firestore. They exclude browser rendering.

| Operation | XP off | XP on |
| --- | ---: | ---: |
| First submit in a fresh emulator | 2,739 ms | 2,271 ms |
| Warm submit median and range | 71 ms (51–79) | 106 ms (81–111) |
| Warm begin median and range | 61 ms (36–69) | 48 ms (39–63) |
| Warm XP summary median and range | — | 53 ms (47–57) |
| Warm history batch median and range | — | 132 ms (116–133) |
| First XP summary and history call | — | 2,234 ms and 2,227 ms |

The observed warm submit difference was 35 ms, and the entire warm begin-and-submit path stayed below one second. The cold samples include emulator handler startup. The sample size supports descriptive local measurements. [XP-on HTTP timings](evidence/phase2b4_4/xp-on-timings.json) · [XP-off HTTP timings](evidence/phase2b4_4/xp-off-timings.json)

## Matched Chrome measurements

Each gate used five fresh synthetic accounts and contexts on the same Windows Chrome installation, 1440 × 900 viewport, reduced-motion setting, emulator endpoints and released Interface Design lesson. Runs were sequential and free of concurrent builds. Route times end at the common heading or the confirmed XP balance. Completion begins at **Continue** after a verified answer and ends at the accessible dialog or the confirmed XP breakdown. Values are median and range in milliseconds. The raw first observation includes the first account and context in that run. The shared emulator and development assets may warm on later observations.

| Browser measurement | XP off | XP on |
| --- | ---: | ---: |
| Learning heading | 977 (911–1,020) | 945 (910–1,003) |
| Workspace content | 938 (907–1,017) | 921 (906–1,003) |
| Profile heading | 957 (921–1,000) | 935 (921–948) |
| Completion dialog | 127 (103–159) | 141 (131–175) |
| Learning confirmed XP | — | 1,138 (1,034–1,260) |
| Workspace confirmed XP | — | 990 (920–1,066) |
| Profile confirmed XP | — | 1,298 (1,263–1,816) |
| Completion reward breakdown | — | 451 (446–503) |

The 14 ms difference in median completion-dialog rendering is small relative to its observed ranges. The shared route-heading ranges overlap. Profile's confirmed balance had the longest tail because it waits for an authenticated summary after the shell can render. The visible reward breakdown has its own loading and rendering path after the dialog opens. These are local timings with five observations per gate. Production percentile and transfer estimates require a separate measurement. [XP-on browser samples](evidence/phase2b4_4/xp-navigation-on.json) · [XP-off browser samples](evidence/phase2b4_4/xp-navigation-off.json) · [Separate authenticated UI trace](evidence/phase2b4_4/xp-browser-timings.json)

## Firestore cost model

A learner’s successful first-pass transaction checks up to four candidate IDs and reads one lifetime summary and one weekly bucket. The normal live path adds one event write per new event, one lifetime write and one weekly write. A cross-release check adds up to two document reads. Incorrect answers and receipt replays add no XP reads or writes. A previously rewarded event can cause an identity lookup without an aggregate update. The current owner summary reads two XP documents plus the existing profile and lifecycle fence.

Reconciliation scans one enrollment with one look-ahead row, one release control, and up to two 64-row result sets, plus candidate event IDs and a checkpoint. It writes only missing event documents, one lifetime summary and one private checkpoint. Historical work emits zero weekly writes. Lifetime repair reads at most 301 events and writes a summary and rate-limit record. Transaction conflicts may repeat reads.

Storage grows with distinct events, active ISO weeks and a fixed number of per-owner control documents. Weekly history persists independently by week. A future cost estimate should multiply these operation and document counts by actual authorized traffic, retry rates, index overhead and the chosen regional prices. No traffic or pricing assumptions are needed for this local pilot.

Both staged production builds omitted the XP renderer, privileged award implementation and synthetic fixtures. Uncompressed public JavaScript and CSS totaled 2,596,238 bytes with the XP flag requested and 2,596,244 bytes with the flag off. The previous staged milestone build measured 2,594,759 bytes, giving a descriptive difference of 1,479 bytes from the current flag-requested build. This compares aggregate files, including shared schemas and locale strings. Route-level transfer and code-only attribution were outside the measurement. [Production build evidence](evidence/phase2b4_4/production-gates.json)
