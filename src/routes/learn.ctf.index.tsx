import { createFileRoute } from "@tanstack/react-router";
import { CtfHome } from "@/features/learning/ctf/Ctf";

export const Route = createFileRoute("/learn/ctf/")({
  component: CtfHome,
});
