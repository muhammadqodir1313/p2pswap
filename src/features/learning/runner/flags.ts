import { learningPreviewEnabled, learningProductionBuild } from "../preview";

/**
 * In-browser code runners (Python via Pyodide, JavaScript). Formative practice only: results are
 * client-reported and never grade, award XP, gems or mastery. Local emulator pilot, plus the
 * staging site (founder decision 17 December 2026); a production-project build never gets it.
 * Rollback: leave VITE_LEARNING_RUNNER unset; editors then show the previous "no execution" UI.
 */
export const learningRunnerEnabled =
  learningPreviewEnabled &&
  (!learningProductionBuild || import.meta.env["VITE_FIREBASE_TARGET"] === "staging") &&
  import.meta.env["VITE_LEARNING_RUNNER"] === "true";
