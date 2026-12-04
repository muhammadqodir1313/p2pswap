# Visual local reviewer

Run `node scripts/learning-v2/visual-reviewer.mjs` with the repository's existing Node version. Open the emitted file URL in Chrome. The generator checks the locked public and private authoring inputs before exporting public-only HTML. It includes course and module navigation, English/Uzbek comparison, objectives, release and study-edition digests, competency mapping, prerequisites, assessment criteria, interactive diagram sketches, project and supported verifier notes.

Failed validation stops generation and reports the original CLI error. An existing preview is a static snapshot. Rerun after authorized authoring changes. The existing CLI remains the separate environment for any private grading inspection.
