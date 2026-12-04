import { createFileRoute, redirect } from "@tanstack/react-router";
import { LearningShell } from "@/features/learning/LearningShell";
import { learningPreviewEnabled } from "@/features/learning/preview";

export const Route = createFileRoute("/learn")({
  ssr: false,
  beforeLoad: () => {
    if (!learningPreviewEnabled) throw redirect({ to: "/dashboard", replace: true });
  },
  head: () => ({
    meta: [{ title: "O‘rganish — PeerSwap" }, { name: "robots", content: "noindex" }],
  }),
  component: LearningShell,
});
