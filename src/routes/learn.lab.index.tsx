import { createFileRoute } from "@tanstack/react-router";
import { NetLabHome } from "@/features/learning/netlab/NetLab";

export const Route = createFileRoute("/learn/lab/")({
  component: NetLabHome,
});
