import { createRoot } from "react-dom/client";
import { CompletionXp } from "../../src/features/learning/xp/LearningXp";

export function showXpExample(difficulty: 10 | 20) {
  const target = document.createElement("section");
  target.setAttribute("role", "dialog");
  target.setAttribute("aria-label", "Synthetic difficulty example");
  target.style.cssText =
    "position:fixed;top:16%;left:50%;transform:translateX(-50%);width:min(410px,92vw);padding:1rem;background:white;border:1px solid #aaa;border-radius:12px;color:#1a1a1a;z-index:99999";
  document.body.append(target);
  const root = createRoot(target);
  root.render(
    <>
      <h2>Synthetic {difficulty === 10 ? "intermediate" : "advanced"} fixture</h2>
      <CompletionXp
        award={{
          policyVersion: 1,
          earned: 35 + difficulty,
          lifetimeXp: 35 + difficulty,
          rewards: [
            {
              id: "fixture-assessment",
              kind: "assessment",
              base: 10,
              perfect: 5,
              difficulty: 0,
              total: 15,
            },
            {
              id: "fixture-lesson",
              kind: "lesson",
              base: 20,
              perfect: 0,
              difficulty,
              total: 20 + difficulty,
            },
          ],
        }}
      />
    </>,
  );
  return () => {
    root.unmount();
    target.remove();
  };
}
