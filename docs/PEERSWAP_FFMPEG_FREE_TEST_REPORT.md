# PeerSwap — Approved FFmpeg-free test follow-up

Date: 2026-11-17 (Asia/Tashkent). Test-only changes, followed by revalidation of the completed local Dynamic Motion Overhaul. No application code changed in this follow-up.

## Changes

1. `e2e/natural-motion.playwright.config.ts`: replaced video-on settings with `video: "off"`. Test selection, assertions, interaction code, screenshot-on-failure and trace-on-failure settings are unchanged.
2. `e2e/ui-motion-recording.mjs`: removed `recordVideo` and `page.video().saveAs(...)`. Added timestamped PNG captures of hero rest/hover, signup focus, email/password focus, every existing scroll position, and pause/resume states. The original 22 page interaction/assertion statements and their order remain identical. Captures use a unique UTC timestamp directory and numbered, timestamped filenames, preserving previous artifacts.

No Windows security setting/policy, allowlist, executable, Playwright installation, dependency, package manifest, lockfile or production configuration changed. Smart App Control remains intact.

## Verification results

| Check                                                               | Result                                                        |
| ------------------------------------------------------------------- | ------------------------------------------------------------- |
| Existing natural-motion/landing tests selected by the configuration | **6 passed**, 0 skipped, 0 unexpected failures                |
| Dedicated recorder interaction sequence                             | **Passed**, producing **15 timestamped screenshots**, no WebM |
| Existing workspace UI/regression checks                             | **42 passed**                                                 |
| Focused Dynamic Motion Overhaul checks                              | **17 passed**                                                 |
| Workspace page errors / unexpected external requests                | **0 / 0**                                                     |
| Automated axe violations across five workspace views                | **0**                                                         |
| E2E no-emit TypeScript / recorder JavaScript syntax check           | **Passed / passed**                                           |
| FFmpeg invocation attempts in guarded verification                  | **0**                                                         |
| Application/protected-file changes in this follow-up                | **0**, against 257 checked inputs                             |

Natural-motion checks cover authored hero pacing, connector timing, individually staggered cards, repeated/reversed scroll reveals, mobile keyboard/reduced-motion behavior and unavailable animation support. Their test files were copied byte-for-byte into an owned temporary test workspace; no assertion was weakened or removed.

The 59 workspace checks were rerun from the existing Dynamic Motion harness with a separate evidence destination, preserving the original before/after evidence. They cover desktop/mobile navigation, filtering, card identity/hover, rapid routes, empty-to-populated geometry, first-live-message and rapid-message behavior, historical pagination/scroll anchoring, drafts, dialog focus/exit cleanup, skill additions/removals, themes, Uzbek/English, keyboard access and reduced motion.

The test process guard rejects any attempt to spawn the FFmpeg executable and records an attempted invocation before failing. It does not permit, replace or whitelist the executable. The completed runs recorded no attempts. A repository scan of active E2E/scripts configuration found only explicit video-off settings and no remaining recorder/save-video calls. The loaded natural-motion configuration independently reported `video: "off"`, `screenshot: "only-on-failure"`, and `trace: "retain-on-failure"`.

`scripts/d4-qa/sandbox-bundle.mjs` still contains an FFmpeg directory in its packaging metadata. It is not an active motion-test recording option, was not executed and was left outside these two approved fixes.

## Isolation and practical limits

- Natural-motion and recorder interactions ran against the real public landing/login/signup components with inert auth/service adapters, served only on loopback. Bundle inputs were checked to exclude Firebase/auth SDK modules. Authentication operations in the adapter fail rather than contacting a service. No form authentication was submitted by the recorder sequence.
- The recorder's `demoBrowser` dependency was adapted **only in the verification process** to this SDK-free fixture. The real helper and its emulator identity checks remain unchanged. This verifies the full recorder interaction/assertion sequence, not its real-emulator binding integration. No running approved demo emulators were available, so that integration was not exercised.
- The natural-motion test runner used the modified configuration's test selection and options with its Workers launcher replaced by the owned static fixture server. This is frontend motion coverage, not a fresh Workers/SSR deployment certification.
- The workspace harness uses synthetic services, blocks external HTTP/WebSockets and excludes real SDK/auth modules. Browser contexts and fixture servers close after each run. No live Firebase data, Functions, Rules, account or deployment state was accessed or modified.
- An initial supporting-driver Windows import URL error and an incorrectly decoded copied driver were corrected in the verification setup. They were not application defects or successful test runs. The final results above are from the corrected completed runs.
- No remaining motion assertion inherently requires FFmpeg after these fixes. Continuous WebM evidence is intentionally unavailable; screenshots, DOM assertions, browser timings and trace ZIPs remain. Physical-device/screen-reader coverage and a 60 FPS guarantee remain outside these fixture results. Prior route-render long-task limitations are not considered resolved by disabling recording.

## Motion overhaul status

The previously approved overhaul is complete locally and has now been revalidated without video encoding. Its stronger region/card entrances, bounded stagger beyond six items, independent message animations, repaired skill delay/exit behavior, retargetable indicator, hover ownership, safe visual exits, draft/scroll/focus preservation and coherent reduced-motion behavior remain in place. No additional application edits were necessary in this follow-up.

The prior production build remains documented in the motion report. It was not rerun for these test-only configuration/artifact changes. Backend/security release blockers remain unchanged; no deployment, commit or push occurred. Work stops for visual review.

## Evidence

- [Timestamped recorder screenshot gallery](evidence/dynamic-motion/ffmpeg-followup/screenshots.html)
- [Fresh verification summary](evidence/dynamic-motion/ffmpeg-followup/verification.json)
- [Natural-motion test results](evidence/dynamic-motion/ffmpeg-followup/natural-results.json)
- [Original statements/configuration preservation](evidence/dynamic-motion/ffmpeg-followup/configuration-check.json)
- [Scope comparison](evidence/dynamic-motion/ffmpeg-followup/scope-check.json)
- [Fresh workspace results](evidence/dynamic-motion/ffmpeg-followup/workspace/after/results.json)
- [Fresh motion measurements](evidence/dynamic-motion/ffmpeg-followup/workspace/after/motion-metrics.json)
- [Fresh screenshot/DOM route trace](evidence/dynamic-motion/ffmpeg-followup/workspace/after/route-trace.zip)
- [Dynamic Motion implementation report](PEERSWAP_DYNAMIC_MOTION_REPORT.md)
- [Original before/after visual review](evidence/dynamic-motion/review.html)
