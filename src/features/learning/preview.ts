/**
 * A production build with Learning and Classroom on (founder decision 7 December 2026, option A).
 * Dev and emulator builds never take this path. XP, gems, the runner and the course lab stay off.
 */
export const learningProductionBuild =
  !import.meta.env.DEV &&
  import.meta.env["VITE_FIREBASE_EMULATORS"] !== "true" &&
  import.meta.env["VITE_LEARNING_PRODUCTION"] === "true";

export const learningPreviewEnabled =
  ((import.meta.env.DEV && import.meta.env["VITE_FIREBASE_EMULATORS"] === "true") ||
    learningProductionBuild) &&
  import.meta.env["VITE_LEARNING_PREVIEW"] === "true";

export const learningJourneyEnabled =
  learningPreviewEnabled &&
  import.meta.env["VITE_LEARNING_PERSISTENCE"] === "true" &&
  import.meta.env["VITE_LEARNING_JOURNEY"] === "true";

export const learningJourney3D =
  learningJourneyEnabled && import.meta.env["VITE_LEARNING_JOURNEY_3D"] !== "false";

export const learningWorkspaceEnabled =
  learningPreviewEnabled &&
  import.meta.env["VITE_LEARNING_PERSISTENCE"] === "true" &&
  import.meta.env["VITE_LEARNING_WORKSPACE"] === "true";

export const learningXpEnabled =
  learningPreviewEnabled &&
  !learningProductionBuild &&
  import.meta.env["VITE_LEARNING_V2"] !== "true" &&
  import.meta.env["VITE_LEARNING_PERSISTENCE"] === "true" &&
  import.meta.env["VITE_LEARNING_XP"] === "true";

export const learningV2Enabled =
  learningPreviewEnabled &&
  import.meta.env["VITE_LEARNING_PERSISTENCE"] === "true" &&
  import.meta.env["VITE_LEARNING_V2"] === "true";

export const learningV2RefinementEnabled =
  learningV2Enabled && import.meta.env["VITE_LEARNING_V2_REFINEMENT"] !== "false";

export const learningRebuildEnabled =
  learningV2RefinementEnabled && import.meta.env["VITE_LEARNING_REBUILD"] !== "false";

export const learningInteractiveEnabled =
  learningRebuildEnabled && import.meta.env["VITE_LEARNING_INTERACTIVE"] === "true";

export const learningJourneyPolishEnabled =
  learningInteractiveEnabled && import.meta.env["VITE_LEARNING_JOURNEY_POLISH"] !== "false";

/** Crafted Learning journey (winding path, sculpted nodes, course card). Set "false" to roll back. */
export const learningJourneyCraftedEnabled =
  learningJourneyPolishEnabled && import.meta.env["VITE_LEARNING_JOURNEY_CRAFTED"] !== "false";

/** Learning gems wallet (docs/learning-economy/ADR.md). Emulator only, off by default. */
export const learningGemsEnabled =
  learningV2Enabled && !learningProductionBuild && import.meta.env["VITE_LEARNING_GEMS"] === "true";

/** Course skeletons (docs/learning-courses-and-mechanics/COURSE_PLAN.md). DEMO, device-only. */
export const learningCourseLabEnabled =
  learningV2Enabled &&
  !learningProductionBuild &&
  import.meta.env["VITE_LEARNING_COURSE_LAB"] === "true";

/** Lesson mechanics: bite-sized steps, field feedback, hint ladder, recap and handoff. */
export const learningLessonMechanicsEnabled =
  learningV2Enabled && import.meta.env["VITE_LEARNING_LESSON_MECHANICS"] === "true";

/**
 * Universal Journey SQL pilot (docs/universal-journey-sql-pilot/): the SQL path opens in the
 * shared Crafted Journey. Set "false" to return to the existing path page.
 */
/**
 * The HTML va CSS path opens in the shared Crafted Journey, like Python and SQL. Set "false" to
 * return to the earlier V2 journey map.
 */
export const learningHtmlCssJourneyEnabled =
  learningJourneyCraftedEnabled && import.meta.env["VITE_LEARNING_HTML_CSS_JOURNEY"] !== "false";

export const learningSqlJourneyEnabled =
  learningJourneyCraftedEnabled && import.meta.env["VITE_LEARNING_SQL_JOURNEY"] !== "false";
