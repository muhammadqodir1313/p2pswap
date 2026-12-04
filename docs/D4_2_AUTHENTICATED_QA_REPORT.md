# D4.2 — Authenticated Navigation & Chat Regression QA

## Executive summary

**D4.2 PARTIAL — DEFECTS OR COVERAGE GAPS REMAIN**

Testing used the actual application and Firebase client SDK against the user-approved, non-public development project. Registration, profile provisioning and two-step onboarding succeeded for two synthetic accounts. The returned Auth token audience and issuer matched the expected project. Navigation was exercised with real authentication, without replacing Auth, Firestore or chat components with mocks.

The chat workspace remains intentionally emulator-only. Actual development-backend `/chats` displays its unavailable message, so message sending, acceptance, persistence, read states, blocking and real composer behavior could not be certified. A synthetic partner profile also displayed the existing load-error state. No backend/security remediation was attempted.

Windows Sandbox and offline QA remain paused. No emulators, deployments, commits, pushes, deletions or changes to security configuration were performed.

## Exact development target and safety checks

| Item | Verified identity |
| --- | --- |
| Firebase project ID | `beaming-multiplexer-qsmzh` |
| Firebase project number | `617480624840` |
| Named Firestore database | `ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1` |
| Auth issuer | `https://securetoken.google.com/beaming-multiplexer-qsmzh` |
| Auth audience | `beaming-multiplexer-qsmzh` |
| Configured Functions region | SDK default `us-central1`; no region override found in current Functions source |
| Configured callable URL pattern | `https://us-central1-beaming-multiplexer-qsmzh.cloudfunctions.net/<callable>` |
| Local application origin | `http://127.0.0.1:3000` |

Identity sources: `firebase-applet-config.json`, `.firebaserc`, `src/lib/firebase.ts`, `src/lib/firebase-environment.ts`, `src/lib/functions.ts`, and `functions/src/index.ts`. A read-only Auth project-configuration request returned project number `617480624840`, matching the checked-in messaging sender ID. Successful signup tokens independently confirmed the project ID and issuer. No token or API-key value is included in this report.

The existing `.firebaserc` alias is named `production`. That label was reported before writes; the user explicitly identified this same existing project as the non-public development backend in D4.2. The alias was not renamed. No default-database assumption was made.

Local `.env` contains Supabase variables but no Firebase emulator/D4 QA overrides. No Firebase-related process override was found during inspection. The QA source copy contains no `.env` file, preventing unrelated legacy Supabase environment injection. The Firebase application configuration is unchanged. Frontend emulator mode is off, while chat availability remains off by its existing policy.

Authenticated browser requests were restricted to the loopback app, the matching Auth API key on Identity Toolkit/Secure Token, and Firestore URLs containing the exact project/database path. Unexpected endpoints are denied and stop the runner. No Admin SDK, service account, rule bypass or financial callable was used. Remote Functions deployment, runtime environment variables, IAM and deployed rule contents were not inspected or certified merely from checked-in source.

## Synthetic resources created

| Label | Auth UID / profile document | Synthetic email |
| --- | --- | --- |
| QA D42 Navigation | `aqsIF3aG3OS78ZegF90dfrhnVsp1` / `profiles/aqsIF3aG3OS78ZegF90dfrhnVsp1` | `qa-d42-1794803151035@peerswap.test` |
| QA D42 Partner Navigation | `D0dW89IStmXUI9hXbW1xQqgTuiv1` / `profiles/D0dW89IStmXUI9hXbW1xQqgTuiv1` | `qa-d42-partner-1794803517643@peerswap.test` |

Only these new QA profiles were provisioned/updated through the existing registration/onboarding behavior. The first offers React at intermediate level and learns Figma; the second offers Figma at beginner level and learns React. Both used the free-text language value `Uzbek`. This differs from the predefined filter option `O'zbekcha`; do not infer a filter defect from that test-data mismatch. Normal initial account defaults were supplied by the existing provisioning function; no economy operation was tested or modified.

The second account provides a distinct authenticated viewer for the first account's partner profile. No chat request, message, block, booking or financial record was intentionally created. Passwords were randomly generated in process memory and were not written into source, reports or screenshots. No existing accounts/data were deleted. Resources remain for optional, separately approved owner cleanup; no cleanup was executed.

## QA implementation and reproducibility

`e2e/d42-development.browser.mjs` is a dedicated opt-in development QA runner. It does not reuse `e2e/fixtures.ts`: those fixtures are emulator-only, use Admin SDK, and delete accounts in cleanup. Reusing them against development Firebase would violate this phase's scope.

The new runner requires both `D42_APPROVED_DEVELOPMENT_PROJECT=beaming-multiplexer-qsmzh` and `D42_CREATE_SYNTHETIC_ACCOUNT=approved`, asserts the exact configuration and remote Auth project number, and requires an owned temporary source copy. It creates one account per authorized run and refuses repeated creation when the existing inventory already has two accounts. It is not wired into normal unit/CI scripts. Do not rerun account creation casually or change its guards to force a repeat.

Initial ad hoc Playwright inspection verified registration/onboarding for the first account. An overlong multi-viewport REPL call timed out; its incomplete captures are not counted as a completed suite. The standalone runner performs the recorded suite using the second account. A preliminary heading assertion also expected the wrong onboarding wording; inspection found the actual second-step heading, and no product defect was inferred from the incorrect test expectation.

The application was served using existing Vite and Node v24.22.2 from an isolated temporary source copy with the installed dependency tree. This avoids generated Vite/build files overwriting unrelated checkout changes. Source business logic was not altered for testing.

## Route and viewport coverage

The matrix covers direct loading of `/dashboard`, `/matches`, `/chats`, `/chats?tab=notifications`, `/profile`, `/calendar` and `/partner?user=aqsIF3aG3OS78ZegF90dfrhnVsp1` at **375, 390, 768, 1023, 1024 and 1440px**, using a 900px-high viewport.

Each matrix case checks authenticated shell presence, expected active navigation, horizontal overflow and breakpoint-appropriate navigation. Desktop cases assert a 240px sidebar. Calendar cases assert `calendar-dark`. Partner cases additionally require the synthetic name to render; a generic error page does not pass that requirement.

Important limit: shell readiness is not equivalent to completion of every asynchronous query. Several screenshots intentionally/incidentally captured directory loading states, including a generic `Salom!` greeting before the profile query resolved. Matrix passes establish navigation/layout at the captured state, not successful settled directory/profile data for every viewport. Data-specific checks are reported separately.

Mobile cases additionally exercise four bottom items, Enter to open More, dialog focus containment, Escape, trigger focus restoration and Calendar link dismissal. Further cases cover browser back/forward, real chat availability, discovery controls/empty state, axe, reduced motion, close control and real sign-out/login/reload persistence. Final executed counts and exceptions are recorded below.

## Chat regression

`src/lib/firebase.ts` enables the chat workspace only for explicit approved demo emulator identities in development mode. The live development project cannot satisfy that condition. `src/routes/chats.tsx` renders the unavailable paragraph when disabled, with Calendar preview notifications separately included on the notifications tab.

The checked-in backend has a separate server gate: `chatCallable` in `functions/src/index.ts` authenticates the caller and requires `chatEmulatorWritesEnabled` before obtaining the database. `functions/src/chat.ts` restricts that flag to loopback demo environments. These are source findings, not proof of the deployed backend's configuration.

| Workflow | Result / scope |
| --- | --- |
| Authenticated `/chats` unavailable state | Executed against development backend |
| Real chat list loading/empty list | Not reachable behind current gate |
| Conversation rendering/request acceptance | Not executed; gate preserved |
| Text/emoji sending and reload persistence | Not executed |
| Sent/read states, error recovery and blocked-user behavior | Not executed |
| Real mobile conversation back header/composer/physical keyboard | Not executed |
| Calendar preview notification tab | Route inspected; does not certify public chat notifications |

No mock conversation result is substituted for these missing checks.

## Defects and coverage gaps

### D42-01 — Synthetic partner profile load fails

- Severity: **High for intended profile/discovery workflow**; not evidence of a security vulnerability.
- Route: `/partner?user=aqsIF3aG3OS78ZegF90dfrhnVsp1`, viewed by the second synthetic account.
- Reproduce: register/onboard the QA users, authenticate as the second, open the first user's partner URL.
- Expected: synthetic profile identity and skills render, with Discover active.
- Actual: existing “Ma’lumot yuklanmadi. Aloqani tekshirib, qayta urinib ko‘ring.” error and retry button; Discover navigation remains active.
- Relevant files/functions: `src/routes/partner.tsx` (`PartnerPage`), `src/lib/directory-data.ts` (`publicPartner`, `ownBlockedPeers`). These requests run together; the visible error does not identify which failed.
- Evidence: `failure-9.png` and corresponding later-width failed partner cases in `results.json`.
- Recommended follow-up: capture sanitized SDK error codes per query and compare deployed named-database read policy/indexes with checked-in rules. Current source permits owner block-list reads, but deployed rules were not fetched. Do not automatically blame or loosen rules.
- Verification: independently verify the approved synthetic public profile read and owner block projection, then repeat partner and settled directory tests across widths.

Additional evidence observed when stopping Vite: Firebase SDK 13.0.0 repeatedly logged `WebChannelConnection RPC 'Listen'` transport errors and `FirebaseError: [code=unavailable]`, followed by offline-mode warnings. Observed UTC times include 04:29:00, 04:31:58 and 04:38:03. This supports a client transport/connectivity explanation for the data-loading failures. It does not identify whether the underlying cause is the host network, streaming transport, browser instrumentation or a remote service condition, and does not confirm a source defect. A separate 09:39:29 host-local profile read logged insufficient permissions with no authenticated user, after sign-out; that does not prove the earlier authenticated partner read was denied. A sanitized observation summary is retained below.

### D42-02 — Authenticated chat regression cannot be certified

- Severity: **High coverage gap for D4.2**, intentional availability policy rather than a confirmed code defect.
- Reproduce: authenticate against development Firebase and open `/chats`.
- Expected under current policy: unavailable message; full chat regression needs a separately approved compatible environment.
- Actual: unavailable message and no composer. This matches the checked-in frontend gate.
- Relevant files: `src/lib/firebase.ts`, `src/routes/chats.tsx`, `functions/src/index.ts`, `functions/src/chat.ts`.
- Recommended follow-up: choose a separately approved test path that preserves emulator-only chat policy. A live-chat enablement would be a separate security/product decision, not a D4.1 frontend fix.
- Verification still needed: real consent, membership, messaging, persistence/read state, blocking and keyboard/composer tests.

### D42-03 — Gated chat page lacks a main heading

- Severity: **Low accessibility/navigation issue**.
- Reproduce: authenticated development `/chats` with the existing gate off.
- Expected: a descriptive main page heading, including the unavailable state.
- Actual: the fallback is only a paragraph and dashboard link; no `main h1` is rendered.
- Evidence: actual DOM inspection and `src/routes/chats.tsx` fallback; matrix chat details contain empty heading arrays.
- Recommendation: add a semantic heading in a separately scoped chat-state frontend change. This predates D4.1 and was not changed under its narrow defect-fix permission.

### D42-04 — 1024px profile capture is inconclusive

- Severity: **Medium QA gap**, not a confirmed layout defect.
- The 1024px `/profile` matrix case failed and `failure-39.png` is blank. The same route passed at other widths, including 1440px. The original runner recorded only the error class, so it does not identify the failed assertion or establish whether rendering, navigation or connectivity was responsible.
- Relevant files: `src/routes/profile.tsx`, `src/components/AppHeader.tsx`, `src/components/app-navigation.css`.
- Follow-up: repeat with sanitized timing/console evidence and separate auth-ready, shell-ready and profile-data-ready assertions. Do not change sidebar/profile CSS on the basis of this screenshot alone.

### D42-05 — Discovery data/filter result coverage is incomplete

- Severity: **Medium QA gap**.
- The actual skill input and language/level controls rendered. Entering `NoSuchSkillD42Synthetic` did not produce the expected empty state within the runner's default assertion window. `failure-51.png` shows a directory loading skeleton, not an empty result or permission-denied message.
- Relevant files: `src/components/PartnerDiscovery.tsx`, `src/lib/directory-data.ts` and `src/lib/discovery.ts`.
- This does not prove a broken filter or Firestore rule. The composite test stopped at the empty-state assertion, so language/level selections were not executed. The controls/options inventory is in `discovery-controls.json`.
- Follow-up: wait explicitly for query success or a captured SDK error, then test matching/nonmatching synthetic data and each filter independently. Use the predefined language value when verifying language matches.

### QA runner assumptions corrected after execution

- The reduced-motion/close composite reached the animation assertion but then searched for `Close`. The actual accessible label is `Yopish`. The runner selector is corrected; the corrected close click was **not rerun** against development Firebase. Escape/focus tests did pass separately at all four mobile widths.
- The logout/login composite required `/` after sign-out. The failure screenshot (`failure-54.png`) shows the empty login form at `/login`, consistent with the existing protected-route redirect. The runner now accepts either signed-out destination. Login submission and reload persistence were **not reached** in this composite and remain unverified.
- These are test-assumption errors, not confirmed application defects. The final runner also returns a nonzero exit status when any recorded checks fail; the initial executed version printed failures but returned zero. The report uses explicit check results rather than that exit status.
- Only static checks were repeated after these runner corrections. No third account or additional authenticated rerun was performed.

## Files changed in D4.2

- `e2e/d42-development.browser.mjs`: explicitly guarded, real-development Playwright QA runner with sanitized evidence and resource inventory.
- `docs/D4_2_AUTHENTICATED_QA_REPORT.md`: this report.

Application components, auth implementation, Firebase configuration, rules, Functions and financial systems remain unchanged. A baseline SHA-256 inventory was taken before this phase to verify checkout preservation.

Final comparison of all 574 existing inventoried files found **zero changed files and zero removals**. Only the two new files above were added to the checkout. All Stage D4.1 and unrelated uncommitted work was preserved.

## Remaining risks and next phase

Public chat availability and production readiness remain uncertified. A passing unit suite or shell matrix cannot establish remote rules/IAM correctness. Physical-device keyboards, real device safe areas, screen readers, real chat failure states and complete settled discovery filtering still need evidence.

Recommended next phase: a **separately approved development read-path diagnosis and chat QA environment decision**. Investigate the profile/directory error with per-query evidence before proposing changes. Keep the existing chat gates intact. Do not proceed with backend remediation, live chat enablement, deployment or account cleanup automatically.

## Final execution results and evidence

| Check category | Executed result |
| --- | --- |
| Frontend TypeScript | PASS (`tsc --noEmit --incremental false`) |
| E2E TypeScript | PASS (`tsc --noEmit -p e2e/tsconfig.json --incremental false`) |
| Scoped ESLint, including corrected development runner | PASS; initial runner formatting errors were corrected |
| JavaScript syntax check of corrected runner | PASS |
| Root unit tests | **194 passed, 0 failed, 0 skipped** |
| Production build | PASS in the isolated existing source copy; existing chunk-size/code-splitting warnings remain |
| Actual authenticated development runner | **54 checks: 44 passed, 10 failed** |
| Of those failures | Six partner-profile failures; one blank 1024px profile case; one unsettled Discovery result; two test-assumption errors |
| Axe, actual authenticated dashboard and More sheet | Zero violations in the tested states (`shell: []`, `sheet: []`) |
| Unexpected remote targets/blocked external requests | **0**; recorded hosts were Firestore and Identity Toolkit |
| Uncaught browser page errors | **0 recorded**; this does not exclude handled SDK/query failures |
| Real chat message/consent tests | NOT EXECUTED — existing emulator-only gate |
| Emulator tests / Sandbox | NOT EXECUTED — paused workflow |
| Mocked/isolated D4.1 browser suite | Not rerun in D4.2; previous 54-check result is not included in these totals |

The 42 route/width cases produced **35 passed / 7 failed**: all six synthetic partner cases and the 1024px profile case failed. All four mobile More interaction cases passed. The other passed cases were unauthenticated redirect, registration/onboarding, history navigation, chat gate and axe. Unit tests and browser checks are distinct totals.

Evidence directory:

`C:/Users/farho/AppData/Local/Temp/peerswap-d42-f51ff9a22d334b058c868da06e56429b/d42-evidence/`

- `results.json`: complete standalone runner results, target, hosts and limitations; **54 executed checks**.
- `resources.json`: both created synthetic account/profile identifiers, no passwords/tokens.
- `axe.json`: authenticated dashboard/sheet findings.
- `observed-vite-console-summary.json`: sanitized summary of observed Firestore transport errors and the separate post-logout denied read; it is not a full console transcript.
- `discovery-controls.json`: actual input/select options.
- `home-375.png` through the width variants, `calendar-1440.png`, `profile-1440.png`, `more-390.png`: representative authenticated captures.
- `failure-9.png`, `failure-17.png`, `failure-25.png`, `failure-33.png`, `failure-41.png`, `failure-48.png`: synthetic partner failures across widths.
- `failure-39.png`: blank 1024px profile capture.
- `failure-51.png`: Discovery query still loading after the nonmatching skill input.
- `failure-53.png`: reduced-motion/close composite selector failure.
- `failure-54.png`: signed-out login form, where the overly strict logout URL expectation stopped the composite.
- There are **53 PNG files** including partial initial-run captures, successful matrix states and failure captures. File count is not a test count. Some directory captures are loading states.
- Parent `d42-run.log`: standalone runner output.
- `C:/Users/farho/AppData/Local/Temp/peerswap-d42-unit.log`: unit suite output.
- `C:/Users/farho/AppData/Local/Temp/peerswap-d41-4f58e600857841eb96fa678dbb2c6c85/build-d42.log`: production build output using the unchanged application source snapshot.

Evidence is temporary and may be removed by Windows cleanup. It is not a durable release artifact. No credentials were included in these evidence files. The owned Vite server was stopped after QA.

Final recommendation remains **PARTIAL**: authenticated navigation has useful real-backend evidence, but partner loading, settled Discovery, the 1024px profile capture, login persistence and real chat need follow-up. No production-readiness claim is made, and no subsequent phase was started.
