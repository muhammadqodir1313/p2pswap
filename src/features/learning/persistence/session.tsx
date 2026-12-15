import { clearPythonPractice } from "../v2/python-marks";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { User } from "firebase/auth";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { auth } from "@/lib/firebase";
import {
  learningApi,
  persistenceError,
  persistenceRequested,
  type LearningApi,
  type LearningSession,
} from "./api";
import { Scope } from "./scope";
import { clearWorkspaceDrafts } from "../workspace/drafts";
import { clearWorkspaceReview } from "../workspace/mistake-review";

type Viewer = { user: User; epoch: string };
const keyFor = (api: LearningApi, viewer: Viewer) =>
  ["learning-private", api.key, viewer.user.uid, viewer.epoch] as const;

export function LearningPersistence({ children }: { children: ReactNode }) {
  const [api] = useState(learningApi);
  if (api) return <SessionObserver api={api}>{children}</SessionObserver>;
  return (
    <>
      {persistenceRequested && <p role="status">{persistenceError(null)}</p>}
      {children}
    </>
  );
}

function SessionObserver({ api, children }: { api: LearningApi; children: ReactNode }) {
  const cache = useQueryClient();
  const [viewer, setViewer] = useState<Viewer | null>(null);
  const current = useRef<Viewer | null>(null);
  useEffect(() => {
    function invalidate() {
      const old = current.current;
      current.current = null;
      if (old) {
        const queryKey = keyFor(api, old);
        void cache.cancelQueries({ queryKey });
        cache.removeQueries({ queryKey });
      }
    }
    const before = auth.beforeAuthStateChanged(() => {
      invalidate();
      setViewer(null);
    });
    const after = auth.onAuthStateChanged((user) => {
      invalidate();
      const next = user ? { user, epoch: crypto.randomUUID() } : null;
      current.current = next;
      setViewer(next);
    });
    return () => {
      before();
      after();
      invalidate();
    };
  }, [api, cache]);

  if (!viewer || auth.currentUser !== viewer.user) return children;
  return (
    <SessionProvider
      key={viewer.epoch}
      viewer={viewer}
      api={api}
      isCurrent={() => current.current === viewer && auth.currentUser === viewer.user}
    >
      {children}
    </SessionProvider>
  );
}

function SessionProvider({
  viewer,
  api,
  isCurrent,
  children,
}: {
  viewer: Viewer;
  api: LearningApi;
  isCurrent: () => boolean;
  children: ReactNode;
}) {
  const cache = useQueryClient();
  const key = keyFor(api, viewer);
  const sessionKey = [...key, "session"];
  const [closing, setClosing] = useState(false);
  const fence = useRef<string | null>(null);
  const checkSession = () => {
    if (!isCurrent()) throw new Error("session");
  };
  const state = useQuery({
    queryKey: sessionKey,
    queryFn: async () => {
      checkSession();
      const result = await api.session();
      checkSession();
      return result;
    },
    retry: false,
    staleTime: 0,
  });
  async function run<T>(work: () => Promise<T>, generation: string) {
    const check = () => {
      checkSession();
      const live = cache.getQueryData<LearningSession>(sessionKey);
      if (
        fence.current === generation ||
        live?.state !== "active" ||
        live.generation !== generation
      )
        throw new Error("generation");
    };
    check();
    try {
      return await work();
    } finally {
      check();
    }
  }
  async function refresh() {
    checkSession();
    await cache.invalidateQueries({ queryKey: key });
  }
  async function erase(generation: string) {
    checkSession();
    fence.current = generation;
    setClosing(true);
    const queryKey = [...key, generation];
    await cache.cancelQueries({ queryKey });
    cache.removeQueries({ queryKey });
    try {
      checkSession();
      const result = await api.erase(generation);
      checkSession();
      clearWorkspaceDrafts(viewer.user.uid);
      clearWorkspaceReview(viewer.user.uid);
      clearPythonPractice(viewer.user.uid);
      return result.state;
    } finally {
      if (isCurrent()) {
        await state.refetch();
        if (isCurrent()) {
          fence.current = null;
          setClosing(false);
        }
      }
    }
  }
  return (
    <Scope.Provider
      value={{
        uid: viewer.user.uid,
        key,
        api,
        session: state.isError ? undefined : state.data,
        pending: state.isPending,
        error: state.error,
        closing,
        refresh,
        run,
        erase,
      }}
    >
      {children}
    </Scope.Provider>
  );
}
