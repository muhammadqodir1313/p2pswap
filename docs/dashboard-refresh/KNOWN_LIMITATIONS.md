# Known limitations

1. **Browser e2e suites were not run.** Suites that time dashboard motion (`phase2-motion`, `interactive-motion`, `dynamic-motion`) may need new expectations. Several already fail because of the removed English switcher.
2. **View transitions run on every route change, the Learning screens included.** Pages that load data after the transition still show their own loading state.
3. **The Learning panel on the dashboard has empty space** when there is no Learning progress to show.
4. **Directory cards show whatever profiles the emulator holds.** In the test run these were synthetic fixture learners, some of them duplicates.
