import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppHeader";
import { PublicResume } from "@/features/learning/resume/Resume";

export const Route = createFileRoute("/resume/$slug")({
  ssr: false,
  head: () => ({ meta: [{ title: "Rezyume — PeerSwap" }, { name: "robots", content: "noindex" }] }),
  component: PublicResumeRoute,
});

function PublicResumeRoute() {
  const { slug } = Route.useParams();
  return (
    <AppShell>
      <PublicResume slug={slug} />
    </AppShell>
  );
}
