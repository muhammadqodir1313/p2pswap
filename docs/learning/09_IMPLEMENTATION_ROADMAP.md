# 09 · Implementation roadmap

The authorized run covers Phase 0 and Phase 1. Implement each future phase after explicit approval. Keep a scoped file list, report executable checks and failures, and record any remaining release dependencies before proceeding.

| Phase | Deliverable | Dependency and exit evidence |
| --- | --- | --- |
| 0 Repository audit | Source-grounded stack, auth, security, dependencies, integration map and risk register | Completed in this run. Runtime and production behavior remain unverified. |
| 1 Universal architecture | Content/release model, typed renderer, contracts, security, compiler choice, UX, implementation and validation plans | Completed in this run. Decisions and evidence boundaries recorded. |
| 2 Learning foundation | Gated Uzbek catalog, path, course and static lesson routes with two contrasting samples | Approve exact scope below. Verify shell and route ownership, typed content validation, locale and responsive accessibility. |
| 3 Quiz/practice | Single/multiple choice, output prediction, short structured answer, practical task flow, hints and safe feedback | Practice adapter and synthetic trusted-adapter fixtures first. No verified persistence yet. Public practice payloads explicitly limited to practice scenarios. |
| 4 Secure progress | Enrollment, validated attempts, owner rules, idempotency, resume card and version handling | Confirm project/database binding, retention/account deletion path and baseline. Typecheck and run Firebase emulator tests for authorization and concurrency before enabling writes. |
| 5 Compiler infrastructure | Provider/host decision, editor evaluation, isolated synthetic proof of concept, quotas, runner test plan and operating controls | Separate approval for infrastructure, region, budget, data processing and isolation. No public code execution. |
| 6 Coding playground | Real compile/run, stdin, diagnostics, trusted Submit, editor accessibility and challenge results | Phase 5 security acceptance and Phase 4 progress. Independent launch approval for real-user exposure. |
| 7 Partner learning | Canonical skill mapping, lesson handoff, private draft and existing consent states | Depends on stable lesson IDs and current chat availability. Can be prioritized after Phase 4, ahead of compiler work, under separate approval because it has no compiler dependency. Production use waits for existing chat rollout. |
| 8 Curriculum expansion | Original reviewed material in selected categories, matched assessment styles | Expand only after renderer and publication acceptance. Gate each locale and lesson against editorial and accessibility review. |
| 9 Optional learning | AI, XP, streaks, projects, achievements, records, extra runtimes or CMS | Assess each independently. Financial balance and professional skill claims stay outside learning rewards. |

## Exact Phase 2 scope for approval

**User flow.** Signed-in learner sees an “O‘rganish” entry in the existing dashboard and navigation in local preview, opens a catalog, filters by category/skill/difficulty or bounded search, opens an optional path or course outline and reads a complete Uzbek sample lesson. The learner can return to the catalog or open the other sample. Direct URLs use the same preview gate and auth/onboarding handling.

**Content.** Two reviewed beginner samples, one Programming lesson on calculating expense in C++ and one Design lesson on clarifying primary actions. Each course has one actual lesson and a truthful authored effort estimate, and both may appear under a single learning path. Support optional hierarchy through data schema and fixtures. Show learner-empty categories honestly.

**UI and code.** Add only feature-local content/schema, renderer and route modules, scoped styles, translation keys and minimal dashboard/navigation wiring. Reuse AppShell and existing components. Include heading, text, code example and a read-only practical prompt renderer using the same registry. Render real error and availability states. List exact paths in the phase review. Generated route-tree changes come from the existing build tooling.

**Excluded from Phase 2.** Answer submission, grade claims, progress percentages, persisted enrollment, resume card, learner counters, partner context or new chat actions, compiler/editor SDK, Firebase writes/rules/functions, CMS, billing, package installs and deployment. A lesson can be opened and read. A practical prompt is a learning activity description.

**Exit.** Both sample routes and nav work in local preview. Categories and filters reflect valid data, and empty/archived/invalid cases have appropriate states. Disabled preview is consistent between nav/direct links. Verify schema/locale checks, TypeScript, scoped lint, relevant unit and integration regressions, 390px/tablet/desktop, keyboard, status feedback, reduced motion, and production build. Confirm existing discovery and chat remain intact under their gates. Evidence matrix is in [10_TEST_AND_RELEASE_PLAN.md](10_TEST_AND_RELEASE_PLAN.md).

## Decision register

| Decision | When required |
| --- | --- |
| Approve Phase 2 scope and selected sample subjects | Before implementation starts |
| Confirm Uzbek subject matter/editorial reviewers and content approval | Before sample publication beyond local preview |
| Confirm staging identity, cleanup/retention policy and account deletion owner | Before Phase 4 real-user writes |
| Approve editor choice, provider or dedicated host, budget, geography and operations owner | Before Phase 5 provisioning or Phase 6 integration, as applicable |
| Authorize existing chat rollout and verify production environment | Before exposing partner handoff to production users |
| Approve deployment, commit and push independently | Before those actions |

**Status.** READY for Phase 2 approval. Compiler release and real-user persistence have unresolved independent gates. Production deployment has its own approval boundary.
