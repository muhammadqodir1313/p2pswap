import { createFileRoute } from "@tanstack/react-router";
import { ResumeBuilder } from "@/features/learning/resume/Resume";

export const Route = createFileRoute("/learn/resume")({
  component: ResumeBuilder,
});
