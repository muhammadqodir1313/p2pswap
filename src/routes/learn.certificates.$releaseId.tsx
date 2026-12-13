import { createFileRoute } from "@tanstack/react-router";
import { CourseCertificate } from "@/features/learning/persistence/Certificate";

export const Route = createFileRoute("/learn/certificates/$releaseId")({
  component: CertificateRoute,
});

function CertificateRoute() {
  const { releaseId } = Route.useParams();
  return <CourseCertificate release={releaseId} />;
}
