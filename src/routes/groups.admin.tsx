import { createFileRoute } from "@tanstack/react-router";
import { AdminReports } from "@/features/classroom/Safety";

export const Route = createFileRoute("/groups/admin")({ component: AdminReports });
