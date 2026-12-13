import { createFileRoute } from "@tanstack/react-router";
import { NetLabEditor } from "@/features/learning/netlab/NetLab";

export const Route = createFileRoute("/learn/lab/$labId")({
  component: LabRoute,
});

function LabRoute() {
  const { labId } = Route.useParams();
  return <NetLabEditor key={labId} labId={labId} />;
}
