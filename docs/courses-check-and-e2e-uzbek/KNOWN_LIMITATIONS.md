# Known limitations

1. **Not every browser suite was run.** Ten suites need harnesses other than the Learning launcher. Their strings were converted, but they were not run:
   - `calendar-preview` needs a separate production build copy.
   - `dynamic-motion`, `interactive-motion` and `ui-redesign` need the chat stack.
   - `hybrid-learning` needs the older `QA_BROWSER_SUITES` runner.
   - `activity-counts`, `phase2-motion`, `cinematic-dashboard`, `learning-v2-reviewer` and `chat-workspace-mvp` had only the language lines removed.

   Each may still contain English strings that the converter could not match.
2. **Converted strings come from a dictionary, not a person.** 1,533 English→Uzbek pairs were taken from the app's own i18n files and `t(en, uz)` / `copy(uz, en)` calls. Where one English string had several Uzbek versions, the suite's own source folder decided. A wrong pick shows up only when that suite runs.
3. **Flag sets were chosen per suite.**
   - `learning-rebuild` runs without `VITE_LEARNING_INTERACTIVE`, because it expects the unpolished journey.
   - `learning-python-study` runs with `VITE_LEARNING_REBUILD=false`, because it covers the older Python screen.

   The launcher's default `Verify` list does not encode these choices.
4. **Crafted mobile Journey has no module jump.** Below 1100 px the course card's unit list is hidden, and the crafted layout hides the old module select. On mobile, learners scroll. `learning-interactive` therefore uses a 1440 px viewport for that step.
5. **Course Lab and lesson mechanics were checked once, on screen.** No automated suite covers them yet. Gem spending was checked only for the "not enough gems" path (a new learner has 0 gems).
6. **Possible Uzbek wording issue, not changed.** `learning.progress.submit` reads "Javobni tekshirtirish", while the formative check reads "Javobni tekshirish". The tests accept both. A native speaker should confirm whether the first is intended.
