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

/** Learning gems wallet (docs/learning-economy/ADR.md). Emulator only, off by default. */
export const learningGemsEnabled =
  learningV2Enabled && !learningProductionBuild && import.meta.env["VITE_LEARNING_GEMS"] === "true";

/** Cybersecurity CTF (docs/cyber-ctf/). Server-checked flags, emulator only, off by default. */
export const learningCtfEnabled =
  learningV2Enabled && !learningProductionBuild && import.meta.env["VITE_LEARNING_CTF"] === "true";

/** Course skeletons (docs/learning-courses-and-mechanics/COURSE_PLAN.md). DEMO, device-only. */
export const learningCourseLabEnabled =
  learningV2Enabled &&
  !learningProductionBuild &&
  import.meta.env["VITE_LEARNING_COURSE_LAB"] === "true";

/** Lesson mechanics: bite-sized steps, field feedback, hint ladder, recap and handoff. */
export const learningLessonMechanicsEnabled =
  learningV2Enabled && import.meta.env["VITE_LEARNING_LESSON_MECHANICS"] === "true";

/**
 * Staging (founder, 13 December 2026): the built peerswap-staging site shows the course, path
 * and lesson screens that otherwise run only in dev. Production builds stay unchanged.
 */
export const learningJourneyBuild =
  import.meta.env.DEV ||
  (learningProductionBuild && import.meta.env["VITE_FIREBASE_TARGET"] === "staging");
