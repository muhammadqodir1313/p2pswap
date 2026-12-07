import { createFileRoute } from "@tanstack/react-router";
import { GroupsHome } from "@/features/classroom/GroupsHome";

export const Route = createFileRoute("/groups/")({ component: GroupsHome });
