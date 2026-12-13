# Known limitations

1. **Coddy's journey page was not visible.** `coddy.tech/journeys/python/fundamentals` redirects to the homepage without an account. The benchmark comes from the measurements recorded in `docs/figma-design-refinement/VISUAL_COMPARISON.md`.
2. **The `journey-polish` browser suite was not updated.** `e2e/journey-polish.browser.mjs` expects `.lr-chapter-art` and the module `<select>`, and it switches to English (now removed). Run it with `VITE_LEARNING_JOURNEY_CRAFTED=false`, or rewrite it for the crafted layout. Browser e2e suites were not run.
3. **Dark mode and forced colours were not checked in the browser.** The styles use theme-aware tokens and include a forced-colours fallback, but no screenshot was taken.
4. **Hero and course card both show the practiced count.** The dark page hero in `PythonStudy.tsx` was left unchanged.
5. **No path connector.** Nodes are connected visually only by their rhythm, not by a drawn trail.
6. **Only the Python Journey has changed.** Other course paths (`LearningPath`, the HTML/CSS `JourneyV2`) keep their current design.
