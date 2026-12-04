export const learningPreviewEnabled =
  import.meta.env.DEV &&
  import.meta.env["VITE_FIREBASE_EMULATORS"] === "true" &&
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
