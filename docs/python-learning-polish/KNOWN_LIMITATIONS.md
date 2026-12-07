# Known limitations — `python-learning-polish`

## Verification scope

- **No physical-device certification.** Mobile results come from desktop Chrome emulating 320, 390 and 768px widths, with touch on and `isMobile` set. No phone or tablet was tested.
- **Screen readers.** Roles, names, live regions, separator values and Axe results were checked automatically. No manual pass was done with NVDA, VoiceOver or TalkBack.
- **Sound.** The tests confirm that the right/wrong feedback path runs and respects the mute switch. Audible output was not recorded, because video and audio capture stayed off.
- **Performance** was measured on one Windows development machine with a Vite dev server and headless Chrome. The numbers show direction, not production timings.

## Runner (formative and untrusted)

- **Isolation is not claimed to be complete.** Between runs the sandbox restores `sys.modules`, module attributes, `sys.path`, the recursion limit, files and folders created under the working directory, `HOME` and `/tmp`, and the working directory itself. Some state is not reset: native extension internals, objects reached only through C-level caches, and changes outside those roots. A full sandbox reset (Reset button, timeout or memory overflow) discards the iframe and the worker.
- **Fresh sandbox per test batch.** After learner code has run, the next test batch starts in a new sandbox. That reset adds about 2.4 s to the first batch after a run, a deliberate trade of speed for reliability.
- **One interpreter per page.** The example, debugging and challenge runners share one sandbox and run one program at a time. Starting another program shows a "busy" state.
- **No hash pin on the worker.** Pyodide assets are checked against SHA-256 digests; the worker source is not hash-pinned. This is unchanged from `browser-code-runner`.
- **Runner flag.** Execution exists only with `VITE_LEARNING_RUNNER=true`. Without it, debugging tasks use `DebugPreview`, which does not execute code, and the lesson example stays open for reading.

## Product scope

- Running code earns **0 XP, 0 gems and no mastery**. No backend grading was added, no server-verified progress is recorded for Python, and Rules, Auth and finance were not touched.
- **Practice progress is stored only on the device** (`localStorage`), as before. The completion panel says so.
- **Activities.** There are 12 ordering tasks, one per module, and 7 debugging tasks covering the seven bug kinds. The other lessons have Learn, an example, a quiz and a code challenge, but no ordering or debugging task.
- **Activity state is per view.** Switching tabs re-shuffles the ordering task and resets the debugging editor. The "done" step chips stay, and the challenge draft is always kept. `evidence/after/completion-1440.png` shows the top of the Practice pane; the completion panel sits below it, and the suite asserts its contents.
- **Module art.** Module accents reuse the five existing motifs (`data-motif` 0–4) across the 12 modules. No new illustrations were drawn.
- **Journey preview.** The preview is larger than the earlier 225×175 limit, up to 280×260, because it now includes a one-sentence goal and a status line. `e2e/journey-polish.browser.mjs` was updated to match. The comments in that file give the reason.

## Pre-existing issues noticed but not changed

- Lint reports 13 warnings, all in files this task did not touch: `src/components/ui/*`, `src/lib/auth.tsx`, `src/lib/i18n/index.tsx` and an e2e fixture.
- After navigation, the lesson heading takes programmatic focus and shows a focus ring. This is the existing focus-management behaviour.
- In emulator mode Firebase shows a fixed notice at the bottom of the page. Workspace padding keeps controls clear of it; production has no notice.
