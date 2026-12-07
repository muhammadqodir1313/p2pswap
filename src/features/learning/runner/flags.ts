import { learningPreviewEnabled, learningProductionBuild } from "../preview";

/**
 * In-browser code runners (Python via Pyodide, JavaScript). Local emulator pilot only.
 * Rollback: leave VITE_LEARNING_RUNNER unset; editors then show the previous "no execution" UI.
 */
export const learningRunnerEnabled =
  learningPreviewEnabled &&
  !learningProductionBuild &&
  import.meta.env["VITE_LEARNING_RUNNER"] === "true";
