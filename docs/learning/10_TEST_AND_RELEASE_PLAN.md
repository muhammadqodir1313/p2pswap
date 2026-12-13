# 10 · Test and release plan

## Evidence from this run

Phases 0 and 1 use source inspection, static document checks and official reference review. Build, typecheck, lint, unit, browser, emulator and sandbox execution were not run for these planning phases. No deployed rules, IAM, production data, provider resource limits or host isolation were tested.

## Baseline and execution discipline

Before Phase 2 code changes, record status, relevant untracked and modified work, runtime versions and baseline failure evidence without resetting existing changes. Select the Node 24 pin for root and Node 22 pin for Functions. The audit shell reported Node 26. Use the correct versions for comparable results. Build using the existing environment guard and generated route tree. Keep generated output separate where practicable and review any tracked/generated changes that scripts produce.

Use root `npm run typecheck`, affected-file ESLint via the installed binary, `npm run test:unit`, relevant integration fixtures and `npm run build` for implementation phases. Check Functions typecheck/unit and emulator suites when server behavior changes. Some emulator scripts build Functions and write artifacts. Verify scope and preserve baseline. Use `npm run test:emulator` for general rules and the dedicated local consent harness `npm run test:chat` for consent. Inspect each harness before running and use the isolated configured demo project and loopback ports. Never substitute a remote project for a failed emulator.

Browser regression targets include `e2e/discovery.browser.mjs`, `e2e/chat-requests.browser.mjs`, `e2e/chat-workspace-mvp.browser.mjs`, auth/onboarding and navigation suites. Use existing fixtures or synthetic users and an outbound network guard. Add focused tests for new behavior where existing coverage cannot detect a regression. Build evidence proves artifact creation. A local Workers run is separate from a production deployment.

## Checks by phase

| Phase | Checks and success criteria |
| --- | --- |
| 2 | Schema rejects broken links, unknown type and missing required Uzbek locale. Valid courses are accessible; unpublished tiles cannot open a lesson. Catalog search, outline, direct links and mobile nav work. Scoped lint, typecheck, relevant units, discovery/chat regressions and production build. |
| 3 | Each activity adapter checks valid answer shape, retry, hint order, error state and canonical scoring. Practice is visibly distinguished from verified results. Production client and SSR output contain no private fixture answer sentinel. |
| 4 | Firebase Emulator Suite for anonymous/owner/non-owner/admin-without-learning-grant reads, client writes, request tampering, idempotency, transaction races, account cleanup and late results. Test both browser cache isolation and trusted operations. Production deployment review verifies exact named database/rules before any rollout. |
| 5 | Disposable sandbox environment with synthetic data. Inspect network policy and guest/host identity. Validate limits, cancellation and queue recovery, capacity/cost and deployment checklist. Confirm least privilege and incident/pause procedures. |
| 6 | Real compiler/version fixture, bounded diagnostics, valid stdin, compile/runtime errors, deadlines, output truncation, duplicate submissions, safe hidden-case feedback and degraded service. Verified grade appears only after trusted Submit. Accessibility and bundle checks for editor. |
| 7 | Existing filtering and pagination, blocked/self/inactive/demo exclusions, request states, intro visibility, explicit send, cache/draft isolation and unavailable chat fallback. Standalone learning works with no matched partner. |
| 8 | Review content for accuracy and Uzbek quality. Validate release schema, all references, localization coverage and appropriate feedback by subject. Verify no misleading completion claims. |
| 9 | Separate behavior, privacy and consent criteria for each approved optional feature. Re-run applicable build, security and regression checks. |

## Critical negative assertions

| Assertion | Required result |
| --- | --- |
| Missing auth or cross-user data access | No protected payload, no owner mutation |
| Wrong release/version, forged completion or out-of-scope activity | Rejected server-side with no progress or reward change |
| Same operation retried, including lost response | Same acknowledged result, one valid write and quota admission |
| Same operation ID with different inputs | Conflict, no new result |
| Parallel valid submissions | At most one completion increment and consistent resume cursor |
| Account switch while query, submission or poll is pending | No content from old account appears and no late write is attributed to new account |
| Client assets, hydration, error payloads and results | No private evaluator, marked answer key or hidden test sentinel |
| Blocked or unavailable chat | No new conversation/message from learning. Draft stays private and learner can continue studying. |
| Bounded resource, timeout and output fixtures | Correct terminal reason, process/workspace cleanup and baseline service remains usable |
| Sandbox network and storage boundaries | No unauthorized network, credentials, host files or cross-job sentinel visibility |
| Forged, stale or duplicate runner verdict | Rejected or idempotent, no completion side effect beyond the trusted accepted result |
| Reduced motion, keyboard/assistive and display width | 390px, tablet and desktop without unintended horizontal scroll. Form feedback announces correctly. Navigation and focus are perceivable without motion. |

## Release control and reporting

For each approved phase record files created/modified, decisions, exact commands and runtime, test results and remaining risks. Record failing baselines separately from introduced failures. Keep learning and execution gates independent, default closed outside the approved environment. If a later phase fails a critical security assertion, disable the affected feature and stop promotion. Roll back by serving an approved prior artifact or disabling admission, preserving committed outcomes and already enrolled release versions. Do not destructively reset Firebase data. Report live rollout only when separately approved and actually observed.
