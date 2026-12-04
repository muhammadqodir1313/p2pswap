# Implementation

| Area | Files |
| --- | --- |
| Eligibility and shell | `src/features/learning/preview.ts`, `src/features/learning/LearningShell.tsx`, `src/routes/learn.paths.$pathId.tsx` |
| Catalog and Python presentation | `src/features/learning/v2/LearningV2.tsx`, `PythonStudy.tsx`, `PythonJourney.tsx`, `PythonEditor.tsx`, `learning-rebuild.css` |
| Local QA | `scripts/learning-demo/launch.mjs`, `scripts/learning-demo/runner.cjs`, `e2e/learning-rebuild.browser.mjs` |
| Review | `docs/ROADMAP.md`, `docs/LEARNING_DEMO_RUNBOOK.md`, `docs/learning-rebuild/`, `learning-rebuild.zip` |

The reconstruction uses native links and buttons, existing Lucide icons, existing Monaco and the existing V2 auth and query boundary. A single local gate restores the C.2 Python presentation. Source, curriculum and verification remain separate. No dependency, schema, Cloud Function or Rules change was made for this task.

