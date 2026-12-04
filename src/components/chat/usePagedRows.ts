import { createSubscriptionScope } from "@/lib/subscription-scope";
import { useEffect, useRef, useState } from "react";
import {
  onSnapshot,
  query,
  startAfter,
  type Query,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import { auth } from "@/lib/firebase";
import { CHAT_PAGE_SIZE } from "@/lib/chat-workspace";
import { signalActivityChange } from "@/lib/activity-counts-state";
/** Fixed snapshot cursors, one bounded listener per explicitly loaded page. */
export function usePagedRows<T>(
  source: Query,
  uid: string,
  retry: number,
  sortField = "createdAt",
) {
  const [version, reset] = useState(0);
  const epoch = useRef(0),
    next = useRef<() => void>(() => {});
  const [state, set] = useState({
    rows: [] as T[],
    firstPageRows: [] as T[],
    loading: true,
    error: false,
    synced: false,
    more: false,
    paging: false,
    pageCount: 0,
  });
  useEffect(() => {
    const token = ++epoch.current;
    const scope = createSubscriptionScope();
    let failed = false;
    const records = new Map<string, T>(),
      pages: QueryDocumentSnapshot[][] = [];
    let busy = false;
    set({
      rows: [],
      firstPageRows: [],
      loading: true,
      error: false,
      synced: false,
      more: false,
      paging: false,
      pageCount: 0,
    });
    const active = () => !failed && epoch.current === token && auth.currentUser?.uid === uid;
    function subscribe(cursor?: QueryDocumentSnapshot) {
      if (busy || !active()) return;
      busy = true;
      const index = pages.length;
      let confirmed = false;
      pages.push([]);
      set((s) => ({ ...s, paging: index > 0 }));
      scope.add(
        onSnapshot(
          cursor ? query(source, startAfter(cursor)) : source,
          { includeMetadataChanges: true },
          (snapshot) => {
            if (!active()) return;
            if (snapshot.metadata.fromCache) {
              set((s) => ({ ...s, synced: false }));
              return;
            }
            if (index === 0 && confirmed && snapshot.docChanges().length) signalActivityChange(uid);
            confirmed = true;
            pages[index] = snapshot.docs;
            for (const d of snapshot.docs) records.set(d.id, { ...d.data(), id: d.id } as T);
            const rows = [...records.values()].sort((a, b) => {
              const time = (v: T) =>
                (v as Record<string, { toMillis?: () => number }>)[sortField]?.toMillis?.() ?? 0;
              return (
                time(b) - time(a) ||
                (String((a as { id: string }).id) < String((b as { id: string }).id)
                  ? 1
                  : String((a as { id: string }).id) > String((b as { id: string }).id)
                    ? -1
                    : 0)
              );
            });
            busy = false;
            set({
              rows,
              firstPageRows: (pages[0] ?? []).map((d) => ({ ...d.data(), id: d.id }) as T),
              loading: false,
              error: false,
              synced: true,
              paging: false,
              pageCount: pages.length,
              more: (pages.at(-1)?.length ?? 0) === CHAT_PAGE_SIZE,
            });
          },
          () => {
            if (active()) {
              failed = true;
              busy = false;
              scope.close();
              set((s) => ({ ...s, loading: false, error: true, synced: false, paging: false }));
            }
          },
        ),
      );
    }
    next.current = () => {
      const last = pages.at(-1);
      if (last?.length === CHAT_PAGE_SIZE) subscribe(last.at(-1));
    };
    subscribe();
    return () => {
      epoch.current = token + 1;
      next.current = () => {};
      scope.close();
    };
  }, [source, uid, retry, sortField, version]);
  return { ...state, loadMore: () => next.current(), reset: () => reset((v) => v + 1) };
}
