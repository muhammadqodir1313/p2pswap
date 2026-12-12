import { createFileRoute } from "@tanstack/react-router";
import { CtfChallengePage } from "@/features/learning/ctf/Ctf";

export const Route = createFileRoute("/learn/ctf/$ctfId")({
  component: CtfRoute,
});

function CtfRoute() {
  const { ctfId } = Route.useParams();
  return <CtfChallengePage key={ctfId} ctfId={ctfId} />;
}
