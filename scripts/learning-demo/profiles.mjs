// Feature-flag profiles for the Learning browser suites (docs/learning-stabilization/FINAL_REPORT.md).
// Each profile is one `launch.mjs Verify` run: the flags build the app, and the suites run against it.
// Flags not listed keep the launcher defaults (Crafted Journey, polish, refinement and rebuild on).
export const profiles = {
  // Current V2 product with the interactive, crafted Python Journey.
  crafted: {
    flags: {
      VITE_LEARNING_V2: "true",
      VITE_LEARNING_XP: "true",
      VITE_LEARNING_INTERACTIVE: "true",
      VITE_LEARNING_JOURNEY: "true",
    },
    suites: [
      "e2e/learning-v2.browser.mjs",
      "e2e/journey-polish.browser.mjs",
      "e2e/learning-interactive.browser.mjs",
      "e2e/learning-v2-refinement-performance.browser.mjs",
    ],
  },
  // Rollback path: the HTML va CSS path on the earlier V2 journey map with its 3D renderer.
  "html-css-map": {
    flags: {
      VITE_LEARNING_V2: "true",
      VITE_LEARNING_XP: "true",
      VITE_LEARNING_INTERACTIVE: "true",
      VITE_LEARNING_JOURNEY: "true",
      VITE_LEARNING_HTML_CSS_JOURNEY: "false",
    },
    suites: ["e2e/learning-v2-3d.browser.mjs"],
  },
  // Learning Rebuild without the interactive layer: the unpolished Journey with the module select.
  rebuild: {
    flags: { VITE_LEARNING_V2: "true", VITE_LEARNING_XP: "true" },
    suites: ["e2e/learning-rebuild.browser.mjs"],
  },
  // Rollback path: the older Python study screen.
  "legacy-python": {
    flags: { VITE_LEARNING_V2: "true", VITE_LEARNING_XP: "true", VITE_LEARNING_REBUILD: "false" },
    suites: ["e2e/learning-python-study.browser.mjs"],
  },
  // Immersive workspace and XP feedback.
  workspace: {
    flags: {
      VITE_LEARNING_WORKSPACE: "true",
      VITE_LEARNING_XP: "true",
      VITE_LEARNING_JOURNEY: "true",
    },
    suites: [
      "e2e/learning-immersive.browser.mjs",
      "e2e/learning-workspace-feedback.browser.mjs",
      "e2e/learning-xp.browser.mjs",
      "e2e/learning-workspace-performance.browser.mjs",
    ],
  },
  // V1 Journey.
  journey: {
    flags: { VITE_LEARNING_JOURNEY: "true" },
    suites: ["e2e/learning-journey.browser.mjs", "e2e/learning-journey-3d.browser.mjs"],
  },
  // Rollback path: no Journey, the expanded catalogue.
  expansion: { flags: {}, suites: ["e2e/learning-expansion.browser.mjs"] },
  // Course Lab, lesson bites, hint ladder and emulator-only gems.
  mechanics: {
    flags: {
      VITE_LEARNING_V2: "true",
      VITE_LEARNING_XP: "true",
      VITE_LEARNING_COURSE_LAB: "true",
      VITE_LEARNING_LESSON_MECHANICS: "true",
      VITE_LEARNING_GEMS: "true",
    },
    suites: ["e2e/learning-mechanics.browser.mjs", "e2e/learning-gems.emulator.mjs"],
  },
  // Isolated browser Python runner (docs/browser-code-runner/): formative only, no rewards.
  runner: {
    flags: {
      VITE_LEARNING_V2: "true",
      VITE_LEARNING_XP: "true",
      VITE_LEARNING_JOURNEY: "true",
      VITE_LEARNING_RUNNER: "true",
    },
    suites: ["e2e/learning-runner.browser.mjs", "e2e/python-curriculum.browser.mjs"],
  },
  // Python learning polish (docs/python-learning-polish/): crafted Journey + interactive lesson
  // + browser runner together, as a learner sees the finished experience.
  polish: {
    flags: {
      VITE_LEARNING_V2: "true",
      VITE_LEARNING_XP: "true",
      VITE_LEARNING_INTERACTIVE: "true",
      VITE_LEARNING_JOURNEY: "true",
      VITE_LEARNING_RUNNER: "true",
    },
    suites: ["e2e/python-learning-polish.browser.mjs", "e2e/python-curriculum.browser.mjs"],
  },
  // Universal Journey SQL pilot (docs/universal-journey-sql-pilot/): the polish flags plus the
  // existing SQL lesson workspace, so the SQL path opens in the shared Crafted Journey and a
  // lesson can run a read-only SELECT. Also covers Python practice memory.
  "sql-pilot": {
    flags: {
      VITE_LEARNING_V2: "true",
      VITE_LEARNING_XP: "true",
      VITE_LEARNING_INTERACTIVE: "true",
      VITE_LEARNING_JOURNEY: "true",
      VITE_LEARNING_RUNNER: "true",
      VITE_LEARNING_WORKSPACE: "true",
    },
    suites: ["e2e/universal-journey-sql-pilot.browser.mjs"],
  },
  // Classroom (docs/classroom/): groups, join codes, practical tasks and human review.
  classroom: {
    flags: { VITE_LEARNING_V2: "true", VITE_CLASSROOM: "true" },
    suites: ["e2e/classroom.browser.mjs"],
  },
};

/** Suites a profile may request: used by runner.cjs to reject a suite built with the wrong flags. */
export function allowedSuites(env) {
  return Object.values(profiles)
    .filter(({ flags }) =>
      Object.entries(flags).every(([name, value]) =>
        value === "false" ? env[name] === "false" : env[name] === value,
      ),
    )
    .flatMap(({ suites }) => suites);
}
