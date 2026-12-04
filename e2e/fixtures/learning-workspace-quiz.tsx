import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { useState } from "react";
import { VerifiedQuiz } from "../../src/features/learning/persistence/ProgressPanels";
import type { VerifiedActivity } from "../../src/features/learning/persistence/publication";
import type { PrivateScope } from "../../src/features/learning/persistence/scope";
import { i18n } from "../../src/lib/i18n";

const generation = "synthetic-generation";
const release = "synthetic-release";
const questions = ["optional", "required"].map((id): VerifiedActivity => ({
  id,
  version: id + "-v1",
  lessonId: "synthetic",
  lessonRevision: "synthetic-v1",
  kind: "single",
  required: id === "required",
  prompt: id === "required" ? "Required fixture question" : "Optional fixture question",
  options: [
    { id: "a", label: "First synthetic option" },
    { id: "b", label: "Second synthetic option" },
  ],
}));
let resolveReply: ((pass: boolean) => void) | undefined;
const api = {
  key: "synthetic-quiz-fixture",
  result: async () => null,
  begin: async ({ activityId }: { activityId: string }) => ({ attemptToken: activityId }),
  submit: async (attemptToken: string) => {
    const pass = await new Promise<boolean>((resolve) => {
      resolveReply = resolve;
    });
    resolveReply = undefined;
    return {
      attemptId: attemptToken + (pass ? "-correct" : "-incorrect"),
      outcome: pass ? "passed" : "retry",
      feedbackKey: pass ? "verified_pass" : "verified_retry",
      attemptNumber: 1,
      firstPassedAt: pass ? Date.now() : null,
      completedAt: null,
    };
  },
} as unknown as PrivateScope["api"];

const scope = {
  uid: "synthetic-fixture",
  key: ["synthetic-quiz-fixture"],
  api,
  run: (work) => work(),
  session: { state: "active", generation, releases: {}, attemptsPerActivity: 5 },
  pending: false,
  error: null,
  closing: false,
  refresh: async () => {},
  erase: async () => "complete",
} satisfies PrivateScope;

function Fixture() {
  const [finished, finish] = useState(false);
  return (
    <>
      <button type="button" onClick={() => resolveReply?.(false)}>
        Resolve as incorrect
      </button>
      <button type="button" onClick={() => resolveReply?.(true)}>
        Resolve as correct
      </button>
      <VerifiedQuiz
        scope={scope}
        release={release}
        generation={generation}
        activities={questions}
        passed={[]}
        closed={false}
        visible
        onFinished={() => finish(true)}
      />
      {finished && <p>Fixture sequence finished</p>}
    </>
  );
}

await i18n.changeLanguage("en");
createRoot(document.getElementById("fixture-root")!).render(
  <QueryClientProvider client={new QueryClient()}>
    <Fixture />
  </QueryClientProvider>,
);
