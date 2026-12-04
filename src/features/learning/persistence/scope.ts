import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { createContext, useContext } from "react";
import type { LearningApi, LearningSession } from "./api";
import { verifiedRelease } from "./publication";
import { learningJourneyEnabled } from "../preview";

export type PrivateScope = {
  uid: string;
  key: readonly string[];
  api: LearningApi;
  session: LearningSession | undefined;
  pending: boolean;
  error: unknown;
  closing: boolean;
  refresh: () => Promise<void>;
  run: <T>(work: () => Promise<T>, generation: string) => Promise<T>;
  erase: (generation: string) => Promise<"complete" | "erasing">;
};

export const Scope = createContext<PrivateScope | null>(null);
export const useLearningScope = () => useContext(Scope);

export function useLearningJourneyAccess() {
  const scope = useLearningScope();
  const code = (scope?.error as { code?: string } | null)?.code;
  return Boolean(
    learningJourneyEnabled &&
    scope &&
    (scope.session ||
      (scope.error &&
        code !== "functions/permission-denied" &&
        code !== "functions/unauthenticated")),
  );
}

export function useEnrollments(scope: PrivateScope, generation: string) {
  type Page = Awaited<ReturnType<PrivateScope["api"]["list"]>>;
  return useInfiniteQuery({
    queryKey: [...scope.key, generation, "enrollments"],
    initialPageParam: undefined as Page["next"],
    queryFn: ({ pageParam }) =>
      scope.run(() => scope.api.list(scope.uid, generation, pageParam), generation),
    getNextPageParam: (page) => page.next,
    retry: false,
  });
}

export function courseEnrollmentQuery(scope: PrivateScope | null, release: string) {
  const generation = scope?.session?.state === "active" ? scope.session.generation : undefined;
  return {
    queryKey: [...(scope?.key ?? ["learning-disabled"]), generation, "course", release],
    queryFn: () =>
      scope!.run(() => scope!.api.course(scope!.uid, generation!, release), generation!),
    enabled: Boolean(scope && generation && !scope.closing && verifiedRelease(release)),
    retry: false as const,
  };
}

export function useCourseEnrollment(release: string) {
  return useQuery(courseEnrollmentQuery(useLearningScope(), release));
}

export function verifiedResultQuery(
  scope: PrivateScope | null,
  generation: string | undefined,
  release: string,
  activity: string,
) {
  return {
    queryKey: [...(scope?.key ?? ["learning-disabled"]), generation, "result", release, activity],
    queryFn: () =>
      scope!.run(() => scope!.api.result(scope!.uid, generation!, release, activity), generation!),
    enabled: Boolean(scope && generation && !scope.closing),
    retry: false as const,
  };
}
