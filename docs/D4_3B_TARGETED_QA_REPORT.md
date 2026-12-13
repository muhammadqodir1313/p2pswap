# D4.3B — Targeted Firebase Diagnostics, QA Repair & Regression Verification

## 1. Executive summary

**D4.3B PARTIAL — DEFECTS OR COVERAGE GAPS REMAIN**

The independent reads identify the query blocking Partner and Discovery: the authenticated viewer's own `profiles/{uid}/chat_blocks` list returns **`permission-denied`**. Reading the synthetic partner profile and listing profiles both succeed using the same viewer, SDK, named database and allowlisting. These probes completed without navigation interruption. This is decisive evidence of a read-authorization failure, rather than an inference from a generic UI message or transport warning.

The exact deployed policy responsible is not established. Checked-in rules allow the bounded owner query; deployed rules were not retrieved. No rules, Functions, auth behavior or block checks were changed. In particular, skipping `ownBlockedPeers` to make profiles appear would weaken the existing behavior and was not attempted.

The formerly blank profile case passed at **1023, 1024 and 1440px**, including server-read success, rendered own data and measured geometry. The gated chat fallback now has the authorized semantic heading, verified at all six widths. The actual More close/Escape/focus test passed.

QA defects also occurred and are disclosed below. The first new guard incorrectly rejected a read-only transaction verification; the corrected run completed with 92 passed/13 failed stage assertions. Later axe/logout/login checks still ran during loading. Their readiness corrections are in the final runner but were not live-rerun. Login persistence is not certified.

## 2. Exact development target and boundaries

| Item | Verified value / evidence |
| --- | --- |
| Project | `beaming-multiplexer-qsmzh` |
| Project number | `617480624840`; checked-in configuration and read-only Auth project configuration response match |
| Named database | `ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1` |
| Auth audience | `beaming-multiplexer-qsmzh` |
| Auth issuer | `https://securetoken.google.com/beaming-multiplexer-qsmzh` |
| Application origin | `http://127.0.0.1:3000` |
| Functions | Existing default `us-central1`; no callable was invoked |

Read all three preceding reports, current Firebase initialization/environment selection, relevant routes/helpers and Git status. `.firebaserc` retains its historical `production` alias for this exact user-approved non-public development project. No alternate project was authorized or selected. Local process and `.env` inspection found no Firebase overrides; the temporary app copy omitted `.env` and used unchanged Firebase configuration.

The new Auth responses were checked for audience/issuer and absence of an admin claim before unlocking own-profile mutations. The read-only browser module independently inspected the actual SDK project's named database and authenticated identity. It rejects emulator mode, live chat enablement, unknown actors and target mismatch. It uses the normal client SDK and existing read helpers, never Admin SDK or privileged credentials.

Browser HTTP allowlisting remained enabled throughout: matching Firebase Auth API key, exact Firestore database resource, local application origin. Functions and unrelated remote destinations were not allowed. Own-profile mutations were allowed only during each new actor's normal registration/onboarding phase; transaction `verify` operations are distinguished from mutations. Existing accounts/profiles were not edited. No chat message, chat request, session, financial, subscription or payment operation was performed.

## 3. Files changed

| File | Purpose |
| --- | --- |
| `src/routes/chats.tsx` | Adds only an existing-styled `h1` to the gated fallback; preserves its paragraph, link and gate |
| `e2e/d43b-targeted.browser.mjs` | Separate opt-in development runner, resource cap, stage/query diagnostics and focused regressions |
| `e2e/d43b-reader.ts` | QA-only browser module sharing the application's actual Firebase client and read helpers |
| `e2e/d43b-policy.mjs` | In-memory inspection of own-profile mutations versus transaction verification |
| `e2e/d43b-filter-fixture.ts` | Pure in-memory independent filter controls |
| `test/d43b-policy.unit.test.mjs` | Three policy regression tests |
| `test/d43b-discovery.unit.test.mjs` | Regression for independent skill/language/level controls and the fixture argument error |
| `docs/D4_3B_TARGETED_QA_REPORT.md` | This report |

No dependency/configuration/rule/backend changes. The D4.2 runner and its evidence were preserved. QA browser modules are not imported by application source or added to a production entrypoint.

Branch `fix/stage-3-2-stabilization`, HEAD `f3c49b2`; no commit/push/deploy. A SHA-256 baseline covered 577 existing files. The only intended existing-file change is the gated chat heading; the other seven files above are additions.

## 4. Synthetic QA resource inventory

Previous D4.2 accounts could not be reused: credentials and sessions had intentionally not been retained. No password reset, private credential-store access or privileged token was attempted. Exactly **two** new identities were created through existing signup/onboarding UI.

| Actor | Auth UID / profile path | Synthetic email | Creation observed (UTC) | Purpose |
| --- | --- | --- | --- | --- |
| A | `62oc0Ms8bTOqCYlF9oV2dsoYemm2` / `profiles/62oc0Ms8bTOqCYlF9oV2dsoYemm2` | `qa-d43b-a-1794820100628@peerswap.test` | 2026-11-16 09:08:28.615 | Synthetic React partner |
| B | `zCZFOCvd6ObRRmgane82lVDolAb2` / `profiles/zCZFOCvd6ObRRmgane82lVDolAb2` | `qa-d43b-b-1794820443669@peerswap.test` | 2026-11-16 09:14:11.836 | Authenticated viewer/regression QA |

Times are observed successful Auth-response times, not a privileged Auth metadata export. A's projection was independently read as React/intermediate, learning Figma, language `O'zbekcha`, active and not a demo. B was onboarded as Figma/beginner, learning React, language `English`; its own profile reads confirmed completed onboarding. These are new records; the older `Uzbek` QA records were not normalized or modified.

Persistent, non-secret inventory:

`C:/Users/farho/AppData/Local/PeerSwap-QA/d43b-resources.json`

Each creation slot was reserved before signup. The initial run created A and then failed on a QA guard error. A was not recreated, reset or repaired. A narrowly checked continuation created only the originally planned, previously uncreated B; it required precisely one reserved A attempt/account. The inventory now has two attempts/two accounts and refuses another automatic run. No third account or duplicate A was created.

Passwords existed only in process memory. No password, access/refresh token or authenticated storage state was persisted. Both browser processes ended; there is no reusable login session. Resources remain in Firebase for optional separately approved owner cleanup; no deletion occurred.

For future sessions, use a user-controlled synthetic identity whose credentials the owner manages securely, or keep the authorized QA process alive for bounded interactive retries. Do not write login material into repository files or reset these accounts automatically. This phase's creation allowance is exhausted.

## 5. Runner improvements and limitations

The new runner separates registration, SDK Auth identity, navigation commitment, shell/content readiness, individual reads, DOM data, geometry and screenshots. Diagnostics include stage/case, route, viewport, UID, expected/actual project/database, query ID, SDK code, elapsed time, settlement and navigation interruption. Network diagnostics retain categories/status/error classes, not URLs with credentials, headers or request payloads.

Independent reads use the unchanged Firebase SDK transport settings. Each probe has a 30-second diagnostic deadline, reporting pending versus a settled SDK failure. A deadline does not cancel the SDK promise; the evidence records navigation epochs and does not mislabel such a timeout as a Firestore error code. Unknown targets/writes fail closed. Failed assertions set a nonzero process exit code.

### Problems found in this phase's QA code

1. **Transaction verification guard:** the first guard recognized update/delete/transform but omitted Firestore's read-only `verify` mutation shape. It rejected an own-profile `documents:commit` verification during Auth/profile preparation, producing locally induced `unavailable` warnings. The first run stopped with one failed registration/onboarding composite. The policy now permits only own-profile verification while still denying document mutations outside onboarding and foreign/unknown writes; three focused tests pass. Firebase rules were not loosened.
2. **Type errors:** QA reader index-signature access and Vite types failed the initial E2E typecheck. These were corrected; final frontend/E2E checks pass.
3. **Filter control argument:** the browser fixture passed `intermediate` as its language argument in the level-only case. The pure helper now uses the third argument; its focused unit regression passes. The earlier browser failure is retained, not overwritten as a pass.
4. **Shell readiness:** AppLoading itself renders AppShell/navigation. The completed run's `profile-preparation-and-shell-ready` stage therefore did not establish completion of Auth preparation. This caused the final axe check to inspect skeletons; it reported a missing heading there. The actual gated fallback heading passed separately at all six widths.
5. **Cascading logout/login checks:** More was exercised while the loading shell could remount, and logout then timed out. Login and persistence were nevertheless attempted from the wrong state and failed. The final runner now waits for route-specific content before treating preparation as complete, explicitly waits for the gated heading before axe/logout, and gates dependent login/persistence checks on prerequisite success. These final runner corrections were statically verified but **not authenticated-rerun**.

The retained run includes literal shell-visible assertion passes whose old metadata overstates Auth preparation. Treat those as shell visibility only. The 92/13 raw count is not a certificate that every readiness label was valid.

## 6. Independent partner read A/B results

All three initial probes ran as User B on the same dashboard document, without navigation interruption. Actual project/database and token audience/issuer matched the approved identity.

| Probe | Result | Elapsed | Evidence |
| --- | --- | --- | --- |
| `partner-profile`: `publicPartner(A.uid)` | **PASS**; document exists, correct UID/name, React/intermediate, Figma learning, `O'zbekcha` | 481ms | `diagnostics[queryId=partner-profile]` |
| `owner-blocks`: `ownBlockedPeers(B.uid)` | **FAIL: `permission-denied`**, settled | 462ms in SDK probe / 466ms containing stage | Owner path and `limit(50)` from unchanged helper; correct B UID |
| `directory-page`: `directoryPage()` | **PASS**; 9 loaded rows, `more: false`; A and B present in the synthetic projection | 452ms | Only QA projections/counts retained; unrelated user data not dumped |

Read B was expected to succeed with an empty set for this unblocked new account. It failed authorization before a successful collection result, so an empty block collection was **not** verified.

Checked-in `firestore.rules` permits owner `chat_blocks` lists bounded at 50. The actual deployed behavior denies this read. This confirms an integration/authorization discrepancy but not its precise policy source. Deployed rules, release/version, IAM and other remote enforcement settings need separately authorized read-only inspection. No index error (`failed-precondition`) or transport error was returned by these probes.

## 7. Combined partner route

At 375, 390, 768, 1023, 1024 and 1440px, the route maintained Discover navigation and error-state geometry. Successful partner identity/skill rendering failed at all six widths; the existing generic load error remained. The live public profile read succeeded independently, while the block query failed, isolating the gating read that prevents the combined route from rendering.

`PartnerPage` treats either query error as the same network message. It does not identify the denied owner projection to the user. No React Query race or malformed partner schema is needed to explain the observed combined error. Query coordination can delay display while retries/pending states run, but bypassing the block check is not an acceptable remedy.

## 8. Transport findings

The first run's `unavailable` errors were caused by the **new QA guard rejecting a legitimate read-only verification**. They must not be presented as a Firebase outage or as proof of the original D4.2 transport cause.

After correcting the guard, the independent public-profile and directory reads settled successfully, while the owner-block read returned a specific authorization code in under one second. The resumed run recorded no denied target/write event (`fatal: false`). Captured network failures were `ERR_ABORTED` on Listen traffic around navigation/lifecycle activity; no uninstrumented comparison was run. Capture-time stage names are not original request-start timestamps, so not every abort can be assigned to a particular query.

No forced polling, transport override, request-allowlist removal, network setting change or D4 guard bypass occurred. The original D4.2 WebChannel cause remains historically unproven; it no longer explains away the newly confirmed `permission-denied` result.

## 9. Discovery regression

The directory query itself succeeds and includes the synthetic profiles. However, the application also requires B's own block projection; that probe again returns `permission-denied`. Consequently the `discovery-queries-settled` stage fails before asserting settled results or applying live filters. The five live filter cases were **not executed**, rather than silently counted as successful.

Independent in-memory evidence, with no Firestore changes, confirms:

- React skill/case/trim matching; nonexistent skill returns zero.
- Stored `Uzbek` matches `Uzbek`, and does not match `O'zbekcha`.
- Level-only intermediate filtering.
- React/intermediate combination matches; React/beginner does not borrow SQL's beginner level.

The final helper's regression passed as a unit test. The preceding browser control failed because of its positional-argument error, now corrected; the corrected browser control was not rerun. Existing root Discovery tests also passed. These unit findings do not certify the blocked live Discovery UI.

An explicit query-error-versus-empty live UI assertion remains unverified. The combined state could still be loading at the captured instant because React Query retries; the runner did not wait for that terminal error DOM after the independent denial. Do not claim the error/empty UI contract passed from the query code alone.

## 10. Profile regression at 1023/1024/1440px

| Stage | 1023 | 1024 | 1440 |
| --- | --- | --- | --- |
| Navigation committed; SDK Auth UID matched B | PASS | PASS | PASS |
| Independent server own-profile query | PASS, 4314ms | PASS, 4318ms | PASS, 4110ms |
| Completed onboarding and rendered `#first` value `QA D43B B` | PASS | PASS | PASS |
| Profile active navigation | PASS | PASS | PASS |
| Stable sampled geometry / overflow absent | PASS | PASS | PASS |
| Sidebar | Hidden/mobile | 240px | 240px |
| Main left / sidebar right | 0 / 0 | 240 / 240 | 240 / 240 |
| Screenshot | PASS | PASS | PASS |

The completed data/DOM stages substantiate this result despite the earlier general shell-readiness label being insufficient. Geometry was sampled over two animation frames; this is local evidence, not physical-device or universal stability certification. No CSS change was made. The original blank 1024px failure did not reproduce with explicit data/geometry stages.

## 11. More, logout, login and persistence

| Check | Actual outcome |
| --- | --- |
| More open via Enter; focus inside dialog | PASS |
| `Yopish` close control and trigger focus restoration | PASS |
| Reopen, Escape, focus restoration | PASS |
| Logout accepting `/` or `/login` | FAILED before completion; no successful logout is claimed |
| Login existing B | FAILED after unmet prerequisite; not valid login certification |
| Reload persistence / cross-account isolation composite | FAILED; not certified |

The logout failure screenshot shows the gated chat route with the sheet closed. The preceding axe screenshot shows AppLoading skeletons. Together with the early shell-stage timing, these support a test readiness/remount explanation; they do not establish a sign-out implementation defect. The final source waits for real route content and avoids cascading dependent tests. No third account was created to retry those cases after process-memory credentials were discarded.

## 12. Accessibility correction and axe

Added `<h1 className="mb-4 text-3xl font-semibold">Chatlar</h1>` immediately before the existing gated paragraph. The paragraph/link wording, availability condition, notifications branch and real Workspace are preserved.

Actual authenticated browser heading checks passed at **375, 390, 768, 1023, 1024 and 1440px**. They also confirmed unavailable wording and no composer. These are focused behavior tests of the real route, not source-string assertions.

The resumed axe composite **failed**: page violations contained `page-has-heading-one` while the page was showing AppLoading skeletons; the More sheet had zero reported violations. This is not a clean axe result for the settled route. The final runner now waits for the specific Chatlar heading before analysis, but no rerun was performed. General loading-state accessibility is outside the single authorized correction and remains unchanged.

## 13. Test results — separate categories

| Category | Executed result |
| --- | --- |
| Frontend TypeScript | PASS, no emit/incremental output |
| E2E TypeScript | PASS after correcting QA-only type errors |
| Scoped ESLint | PASS on the changed application/test files |
| Root unit suite | **198 passed, 0 failed, 0 skipped**; 194 baseline plus four focused regressions |
| Production build | PASS in isolated source copy with the chat heading; existing chunk/code-splitting warnings remain |
| First authenticated attempt | **0 passed / 1 failed composite**; own-profile verification rejected by QA guard; one A account created |
| Completed B continuation | **92 passed / 13 failed stage checks**; 105 stages, not 105 complete user journeys |
| Corrected final readiness/filter runner source | Static checks PASS; no further authenticated rerun |
| D4.1 isolated browser suite | Not rerun; its historical 54 count is not included |
| Emulators / live chat / backend security integration | Not executed; chat policy and Sandbox pause retained |

The 13 resumed failures were: owner-block read (1), in-memory fixture argument error (1), combined partner data at six widths (6), Discovery prerequisite (1), premature axe (1), logout/login/persistence composites (3). These are different failure types. Stage counts are not directly comparable with D4.2's coarser 54 checks. Root unit tests are not fresh backend compilation/emulator security certification.

## 14. Evidence and log hygiene

Temporary source/evidence root:

`C:/Users/farho/AppData/Local/Temp/peerswap-d43b-74af1843fb334169ba7b104cba9e8003/`

- `d43b-evidence/results.json`, `resources.json`: preserved initial guard-failure attempt.
- `d43b-resume-B-evidence/results.json`: stages, independently labelled query results, actor/project/database identity, timings, errors and navigation indicators.
- `d43b-resume-B-evidence/resources.json`: two-account non-secret inventory snapshot.
- `d43b-resume-B-evidence/axe.json`: actual page/sheet violations; not an all-pass artifact.
- `d43b-resume-B-evidence/profile-1023.png`, `profile-1024.png`, `profile-1440.png`: settled own-profile captures.
- `d43b-resume-B-evidence/chat-gated-375.png` and the other five width variants: real gated route heading.
- `d43b-resume-B-evidence/partner-*.png`: partner error-state captures, not successful profile rendering.
- `failure-read-B-owner-blocks.png`, `failure-discovery-queries-settled.png`, `failure-axe-gated-chat-and-More.png`, `failure-logout.png`: representative failed stages.
- The resumed directory has **29 PNG files**; this is not a test count.
- `d43b-run.log`, `d43b-resume-B-run.log`: runner summaries and exit behavior.
- `C:/Users/farho/AppData/Local/Temp/peerswap-d43b-unit-final.log`: final 198-test output.
- `C:/Users/farho/AppData/Local/Temp/peerswap-d41-4f58e600857841eb96fa678dbb2c6c85/build-d43b.log`: successful isolated production build.

An initial Vite-forwarded SDK warning included its public Firebase API-key query parameter and verification request payload. The owned initial log was redacted after discovery; the resumed server applied redaction before writing. Final scans of the owned `d43b*.log` files found no configured API-key value. No passwords/tokens were deliberately recorded or included in reports/screenshots. Do not publish raw SDK logs or full authenticated traces. The resumed Vite log was empty at shutdown and is not relied on as transport evidence; the sanitized browser diagnostics carry the findings.

D4.2 artifacts and reports were not overwritten. Temporary evidence is not durable release storage. The owned local server was stopped and port 3000 was no longer listening.

## 15. Confirmed defects, unresolved issues and classifications

| Item | Classification | Status / action |
| --- | --- | --- |
| Missing gated-chat heading | CONFIRMED APPLICATION DEFECT | Fixed within scope; real heading checks pass |
| Owner-block authorization failure | INCONCLUSIVE — MORE EVIDENCE REQUIRED | Runtime denial is confirmed; exact deployed policy cause needs read-only inspection. Blocks intended Partner/Discovery behavior |
| D4.2 premature data assertion | CONFIRMED TEST DEFECT | Independent query evidence added; do not equate shell visibility with readiness |
| New guard omitted transaction `verify` | CONFIRMED TEST DEFECT | Corrected; focused policy tests pass; preserves own-document mutation restrictions |
| Filter fixture's argument error | CONFIRMED TEST DEFECT | Corrected; unit regression passes, browser correction not rerun |
| Final axe/logout executed during loading | CONFIRMED TEST DEFECT | Readiness/dependency sequencing corrected in final source; live evidence remains failed/unverified |
| Original 1024px blank profile screenshot | INCONCLUSIVE — MORE EVIDENCE REQUIRED | Historical cause unknown; current explicit data/geometry regression passes |
| Original D4.2 WebChannel failures | ENVIRONMENT / TRANSPORT ISSUE | Historical cause not established; do not use it to dismiss the new permission-denied result |
| Live chat unavailable | INTENTIONAL PRODUCT GATE | Preserved; no real message/request/composer testing or enablement |
| Loading-shell axe heading finding | INCONCLUSIVE — MORE EVIDENCE REQUIRED | Observed loading state has no h1; broader accessibility remedy not authorized here |

No evidence established unauthorized access, wrong project/database routing, malformed new partner data, missing composite indexes or a responsive CSS defect. An authorization denial is not a reason to broaden rules automatically.

## 16. Recommended next phase and stop condition

Recommend **D4.3C — Read-only deployed Firestore policy verification and bounded QA continuation**, only with explicit approval:

1. Inspect the active rules release for the exact named database using an authorized read-only account/tool, and compare owner `chat_blocks` list policy with the checked-in rule and bounded query. Do not deploy a speculative fix.
2. Confirm intended live-development read availability. If a policy discrepancy is found, propose the smallest separately approved remedy with emulator rule tests first. Keep owner block checks in the frontend.
3. Establish a user-controlled synthetic session/credential workflow or bounded live-process continuation before another authenticated run. Do not recreate accounts or reset passwords automatically; this phase's two-account cap is consumed.
4. Rerun settled axe, logout/login/persistence and Discovery filters only after their prerequisites are satisfied. Retain the corrected stage-specific runner and nonzero failure exits.

No D4.3C work, Rules change, live chat enablement, new infrastructure, migration, cleanup, deployment or commit was performed. Public Beta/production readiness is not claimed. D4.3B ends with useful decisive read-path evidence and explicitly outstanding coverage.
