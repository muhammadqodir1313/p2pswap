# Morning brief: autonomous continuation, night of 6–7 December 2026

The founder asked for the project to continue without waiting for approvals: design, mechanics,
backend, animation, subscriptions and new features. This brief records what was done, what was
deliberately not done, and the next steps ranked by value. Each next step names the approval it
needs.

## Done overnight

Nothing was deployed and production Firebase was not touched. On 7 December the founder approved
the commit; this work is in `23abb24`, pushed to `fix/stage-3-2-stabilization`.

1. **Dashboard motion smoothness, two passes.** Details are in `docs/dashboard-motion/FINAL_REPORT.md`.
   - The entrance is held until the first dashboard data has rendered. It is then released by a
     DOM attribute, so no React re-render lands on the first motion frame.
   - The motion uses the shipped `DESIGN.md` curve, and nested sections no longer compound
     their motion.
   - Live demo stack, measured: no frame gaps over 20 ms after the entrance starts on a normal
     CPU, and 0 layout shifts. At 4× CPU throttle, one 33 ms gap remains; it was 133 ms.
2. **Demo motion switch.** `LEARNING_DEMO_MOTION=true` shows real motion in the visible Learning
   demo window. The demo's Chrome context had forced reduced motion, which is why the founder saw
   no animation. Smoke and Verify still use reduced motion.
3. **Readiness ring on the compositor.** The ring's `stroke-dasharray` growth is replaced by a
   rotate, scale and fade of an HTML wrapper (`.exchange-readiness-dial`). A Chrome trace now
   shows no dashboard animation off the compositor except the theme toggle icon (next step 4).
4. **Test evidence quality.** `dynamic-motion` and `phase2-motion` now wait for finite motion
   before screenshots, so evidence shows final figures. No assertion changed.

Checks run after the last change:

| Check | Result |
| --- | --- |
| typecheck | pass |
| lint | 0 errors |
| unit tests | 363 / 363 |
| `dynamic-motion` | 42 checks, 0 axe violations |
| `phase2-motion` | pass, 41 screenshots |

A Learning demo with motion enabled was left running in the terminal tab "learning demo 3". Close
its Chrome window to stop it.

## Deliberately not done, and why

| Request | Status | Why |
| --- | --- | --- |
| Commit and push tonight's changes | Not done | `CLAUDE.md` requires separate, explicit authorization for each commit or push. |
| Subscriptions | Not done | The subscription and plan callables reject with `MVP1_FINANCIAL_SESSION_DISABLED`, and `CLAUDE.md` says not to re-enable them. Real payments also need a provider, terms and keys, which only the founder can decide. |
| New-design implementation on other screens (Discover, Chats, Profile, Calendar) | Not done | `CLAUDE.md` approves code implementation for the dashboard motion and the Python Learning Journey only. Other screens still need explicit per-screen approval. |
| Learning, backend and gem features | Not touched | Two linked sessions are working in `src/features/learning/` and the Learning economy. Editing the same files in parallel risks overwriting their work. |
| Python execution or grading | Not done | Runner gates B–D are still blocked and need founder and spend approval. |

## Next steps, ranked

Each item notes what the founder needs to say to unblock it.

1. **Commit tonight's dashboard work.** Done: `23abb24`, pushed.
   - Files: `src/components/PersonalDashboard.tsx`, `src/components/workspace/dashboard-motion.css`,
     `docs/dashboard-motion/FINAL_REPORT.md`, this brief, `scripts/learning-demo/launch.mjs` and
     `scripts/learning-demo/session.mjs` (motion lines only), and the `settleMotion` changes in
     the two e2e suites.
   - Other tasks' changes in those files should be staged only by hunk, as was done for commit
     `0d1f1e6`.
2. **Approve the same entrance language for the other app screens.** Discover, Chats and Profile
   already use `usePageEntrance`. Applying the dashboard's readiness release, softer curve and
   no-compounding rule there is mostly CSS and timing work, with no new visuals.
   **Needs:** approval to change motion on those screens.
3. **Decide the subscription path.** Options:
   - (a) Keep plans hidden in MVP-1.
   - (b) Show a read-only "Tariflar" comparison labelled "Tez kunda". Only real limits that
     already exist would be listed, such as the gem caps of 2 PeerPoints a month on Free and
     5 on Pro.
   - (c) Lift the MVP-1 finance block and choose a payment provider.

   **Needs:** a product decision. (c) also needs a provider and legal terms.
4. **Theme toggle icon settle.** Done on 7 December; see `docs/screen-motion/FINAL_REPORT.md`. The moon icon's `workspace-control-settle` animation is now the
   only animation on the dashboard route that does not run on the compositor (an SVG target with
   an independent transform). It is pre-existing workspace chrome. Animating a wrapper `span`
   instead of the SVG would fix it.
   **Needs:** nothing beyond normal quality work; tiny.
5. **Python runner gate B** (pinned Pyodide in an isolated origin).
   **Needs:** founder approval per `docs/learning-interactive/RUNNER_QUALIFICATION.md`.
