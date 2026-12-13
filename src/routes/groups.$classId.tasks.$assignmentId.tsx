import { createFileRoute } from "@tanstack/react-router";
import { AssignmentPage } from "@/features/classroom/AssignmentPage";

export const Route = createFileRoute("/groups/$classId/tasks/$assignmentId")({
  validateSearch: (input: Record<string, unknown>): { student?: string } =>
    typeof input["student"] === "string" && /^[a-zA-Z0-9_-]{1,128}$/.test(input["student"])
      ? { student: input["student"] }
      : {},
  component: AssignmentRoute,
});

function AssignmentRoute() {
  const { classId, assignmentId } = Route.useParams();
  const { student } = Route.useSearch();
  return (
    <AssignmentPage
      key={classId + assignmentId}
      classId={classId}
      assignmentId={assignmentId}
      student={student}
    />
  );
}
