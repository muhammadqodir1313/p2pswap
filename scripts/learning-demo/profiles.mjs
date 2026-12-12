// Feature-flag profiles for the Learning browser suites (docs/learning-stabilization/FINAL_REPORT.md).
// Each profile is one `launch.mjs Verify` run: the flags build the app, and the suites run against it.
export const profiles = {
  // Current V2 product: the Crafted Journey for Python, SQL and HTML va CSS.
  crafted: {
    flags: {
      VITE_LEARNING_V2: "true",
      VITE_LEARNING_XP: "true",
    },
    suites: [
      "e2e/learning-v2.browser.mjs",
      "e2e/journey-polish.browser.mjs",
      "e2e/learning-interactive.browser.mjs",
      "e2e/learning-v2-refinement-performance.browser.mjs",
    ],
  },
  // Immersive workspace and XP feedback.
  workspace: {
    flags: {
      VITE_LEARNING_WORKSPACE: "true",
      VITE_LEARNING_XP: "true",
    },
    suites: [
      "e2e/learning-immersive.browser.mjs",
      "e2e/learning-workspace-feedback.browser.mjs",
      "e2e/learning-xp.browser.mjs",
      "e2e/learning-workspace-performance.browser.mjs",
    ],
  },
  // Without V2: the expanded catalogue.
  expansion: { flags: {}, suites: ["e2e/learning-expansion.browser.mjs"] },
  // Network lab (docs/network-lab/): canvas, Cisco-like command line and practical tasks 1–3.
  netlab: { flags: {}, suites: ["e2e/network-lab.browser.mjs"] },
  // Cybersecurity CTF (docs/cyber-ctf/): server-checked flags and CTF points, emulator only.
  ctf: {
    flags: { VITE_LEARNING_V2: "true", VITE_LEARNING_CTF: "true" },
    suites: ["e2e/cyber-ctf.browser.mjs"],
  },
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
      VITE_LEARNING_RUNNER: "true",
    },
    suites: ["e2e/learning-runner.browser.mjs", "e2e/python-curriculum.browser.mjs"],
  },
  // Python learning polish (docs/python-learning-polish/): the Crafted Journey, the lesson and the
  // browser runner together, as a learner sees the finished experience.
  polish: {
    flags: {
      VITE_LEARNING_V2: "true",
      VITE_LEARNING_XP: "true",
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
      VITE_LEARNING_RUNNER: "true",
      VITE_LEARNING_WORKSPACE: "true",
    },
    suites: ["e2e/universal-journey-sql-pilot.browser.mjs"],
  },
  // Classroom (docs/classroom/): groups, join codes, practical tasks and human review.
  classroom: {
    flags: { VITE_LEARNING_V2: "true", VITE_CLASSROOM: "true", VITE_ACCOUNT_DELETION: "true" },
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
