# PeerSwap workspace stabilization

Phase 2B.4.3.3 · 26 November 2026 · Windows host and local Firebase emulators

## Founder-reported defect and root cause

The authenticated C++ quiz reproduced both symptoms. The selected row used the same lime styling before and after an incorrect response, because its CSS depended only on the checked input. The response displayed a paragraph away from the selected row. A correct response updated authoritative enrollment, and the workspace immediately opened a completion dialog on that transition. The dialog hid the answer. Formative exercises used the existing evaluator but likewise rendered their outcome in a separate generic feedback region. [Visual evidence](PHASE_2B4_3_3_VISUAL_QA_REPORT.md)

## Implementation

| Priority | Scope | Change |
| --- | --- | --- |
| P0 | Green and red feedback | Submitted answer targets show a semantic background, border and icon, with concise localized status text. Selection, checking, invalid or failed verification, and correctness have distinct states. |
| P0 | Completion timing | Correctness remains visible until Continue. Completion waits for both explicit quiz navigation and the observed authoritative enrollment. Incorrect answers remain visible until Retry, a question change, or an explicit navigation action. |
| P0 | Sound and control | Two original Web Audio tones use one lazily activated context, bounded gain, deterministic deduplication and normal browser activation. Mute persists as a non-sensitive device preference. |
| P0 | Monaco | Vendored HTML, CSS and editor worker entry paths bind to the existing local editor. The language services load on demand. Monaco owns the active undo history and an explicit Reset restores starter code. A textarea remains available if the editor cannot initialize. |
| P0 | Security and progress | The existing signed begin and submit operations still determine verified correctness. Targeted reads reconcile the result, course and My Learning list. Authorization failures retain their original handling. |
| P1 | Verification and editor performance | Removed the broad private-session refetch from successful immersive submissions. Prebundled the local editor graph in the disposable Vite stage and kept it behind the editor tab. The raw timing samples distinguish callable initialization from repeat requests. |
| P1 | Mistake Review | Deduplicated by activity. Owner-scoped results recover unresolved mistakes. A bounded tab-local record keeps the known first-attempt mistake across navigation or reload and can link directly to the question. |
| P1 | Draft continuity | Seven-day bounded browser-local drafts are isolated by emulator binding, owner, generation, lesson and file. Debounced writes flush on normal navigation. Conflicting tabs and erasure fences prevent stale writers from replacing newer content in the exercised cases. |
| P1 | Mobile and accessibility | Theme-specific result contrast, visible keyboard focus, native radios and buttons, reduced-motion behavior, a 44 px mobile sound control and a visual viewport height adjustment. |
| P1 | Demo and evidence | Existing local launcher and rollback remain in the repository. The demo adds a browser regression suite and an explicitly selectable timing suite. |

The existing inventory remains six published expanded paths, 30 modules and 105 bilingual lesson addresses. Public lesson bodies, release identifiers, grading rules, Firestore Rules and the 3D scene implementation were outside the changes.

## Changed files

- `src/features/learning/activities/` — `AnswerFields.tsx`, `LessonActivity.tsx`, `activity.css`, `feedback-state.ts`, `feedback.tsx` and `feedback-audio.ts`.
- `src/features/learning/persistence/` — `ProgressPanels.tsx` and `session.tsx`.
- `src/features/learning/workspace/` — `ImmersiveLesson.tsx`, `ProgrammingLab.tsx`, `MonacoSource.tsx`, `monaco-html.ts`, `monaco-css.ts`, `monaco-html.worker.ts`, `monaco-css.worker.ts`, `drafts.ts`, `mistake-review.ts` and `workspace.css`.
- `src/lib/auth.tsx` and `src/lib/i18n/locales/en.json`, `src/lib/i18n/locales/uz.json`.
- `scripts/learning-demo/runner.cjs` and `scripts/learning-demo/vite.config.mts.template`.
- `e2e/learning-immersive.browser.mjs`, `e2e/learning-workspace-feedback.browser.mjs`, `e2e/learning-workspace-performance.browser.mjs`, `e2e/fixtures/learning-workspace-quiz.tsx`, `e2e/fixtures/learning-monaco-actions.ts`, `test/learning-immersive.unit.test.mjs` and `test/learning-feedback-audio.unit.test.mjs`.
- Five Phase 2B.4.3.3 reports, the existing Learning demo runbook and `docs/evidence/phase2b4_3_3/`.

There are no added npm dependencies. Work began on `fix/stage-3-2-stabilization` at `f3c49b20f7f16ddbf924b56d64287141f7b6ce7e` with 1,677 existing Git status entries. [Learning Demo Runbook](LEARNING_DEMO_RUNBOOK.md)

## Design decisions and limits

The branch keeps the original workspace and its opt-in emulator gate. Drafts use bounded local storage to recover after the tab closes when the learner stays authenticated, while explicitly signing out clears the current owner’s draft records. Review metadata is tab-local and stores only activity IDs and whether an observed incorrect attempt was the first. General C++ and Python execution and Learning XP remain separate phases. Founder sound preference, real mobile keyboards and hardware playback require separate review.

The keyboard regression surfaced a rapid-edit and undo failure. The active Monaco model now owns the edit sequence, while React receives a copy for preview and draft persistence. Reset explicitly creates a fresh model. The browser test still failed when the experimental EditContext path was used, so this editor uses Monaco’s built-in textarea input path. Real Chrome then passed typing, keyboard undo and redo, resize, theme change, formatting, CSS diagnostics and module-failure fallback. Closing and reopening a tab in the same authenticated browser context restored the edited file. Persistent-profile restart and physical IME behavior were outside direct verification.

## Readiness

| Area | Decision |
| --- | --- |
| Quiz feedback | PASS for the local pilot. Checked rendered green and red styles, explicit retry and continue, recovery, required completion and stale responses. |
| Audio | PASS for browser event and unit coverage. Hardware playback remains untested. |
| Monaco workers | PASS for local HTML formatting, CSS diagnostics, and the generic editor worker. |
| Performance | PARTIAL. Warm verification met its subsecond target. The first Monaco start improved 11%, and the fresh-context median regressed. |
| Draft persistence | PASS for same-profile tab recovery, reload, reset, account isolation, and tested stale-write protection. |
| Mobile | PASS for responsive Windows Chrome. Native device keyboards and real touch ergonomics remain untested. |
| Local implementation and security | PASS for the gated local pilot. Production activation remains excluded. |
| Local demo | PASS. The headed launch authenticated, opened the pinned lesson and catalog, and exited cleanly. Preflight, smoke, verify and rollback were exercised with the existing launcher. |
| Founder visual and interaction approval | NOT TESTED. Review remains pending. |
| Remote deployment | BLOCKED. No remote activation is authorized. |

The full inventory validation, 3D and CSS fallback, resume, My Learning, Discovery, chat consent, and rollback passed. The suite reused the approved Windows host and contained Chrome profiles. Published content, releases and existing learner progress outside disposable synthetic emulators were preserved. Existing worktree entries were retained. No Firebase Rules or Functions source changes, Windows Sandbox, VM, Git commit or deployment occurred. Public official documentation was consulted. [Security and regression results](PHASE_2B4_3_3_SECURITY_REGRESSION_REPORT.md) · [Performance measurements](PHASE_2B4_3_3_PERFORMANCE_REPORT.md) · [Audio and feedback](PHASE_2B4_3_3_QUIZ_FEEDBACK_AUDIO_REPORT.md)

The headed demo preflight reported 6,400 MiB available and 63.8% commit. An owned stop request closed its browser and emulator processes. The following preflight confirmed the reserved ports were available. [Headed demo evidence](evidence/phase2b4_3_3/demo-ready.json)

The planned follow-up remains Phase 2B.4.4 Learning XP Foundation after founder review and separate approval. Future XP derives from verified learning outcomes and remains independent of PeerPoints.
