import { useEffect, useRef, useState, type RefObject } from "react";
import { auth } from "@/lib/firebase";
import { addDisplayedSlice, displayedBoundary, type BoundaryMessage } from "@/lib/chat-visibility";
import { markConversationRead } from "@/lib/chat-requests";
import { chatError } from "./actions";

export function useDisplayRead(
  view: RefObject<HTMLDivElement | null>,
  rows: BoundaryMessage[],
  uid: string,
  id: string,
  cursor: number,
  enabled: boolean,
) {
  const seen = useRef(new Set<string>()),
    slices = useRef(
      new Map<string, { height: number; width: number; ranges: [number, number][] }>(),
    ),
    highest = useRef(0),
    flight = useRef(false),
    retryKey = useRef<{ id: string; key: string } | null>(null);
  const [error, setError] = useState(""),
    [tick, refresh] = useState(0);
  useEffect(() => {
    const root = view.current;
    if (!root || !enabled || error) return;
    let live = true,
      timer = 0;
    const active = () =>
      live &&
      document.visibilityState === "visible" &&
      document.hasFocus() &&
      navigator.onLine &&
      auth.currentUser?.uid === uid &&
      !document.querySelector('[role="dialog"], .chat-thread-header details[open]');
    const scan = () => {
      if (!active() || flight.current) return;
      const bounds = root.getBoundingClientRect();
      const header = document.querySelector(".peer-app-header")?.getBoundingClientRect();
      const viewport = window.visualViewport;
      const visualTop = viewport?.offsetTop ?? 0,
        visualLeft = viewport?.offsetLeft ?? 0;
      const top = Math.max(bounds.top, visualTop, header?.bottom ?? 0);
      const bottom = Math.min(bounds.bottom, visualTop + (viewport?.height ?? window.innerHeight));
      const left = Math.max(bounds.left, visualLeft),
        right = Math.min(bounds.right, visualLeft + (viewport?.width ?? window.innerWidth));
      if (bottom <= top || right <= left) return;
      for (const el of root.querySelectorAll<HTMLElement>("[data-message-id]")) {
        const r = el.getBoundingClientRect();
        const key = el.dataset["messageId"]!;
        if (
          seen.current.has(key) ||
          r.left < left - 1 ||
          r.right > right + 1 ||
          r.height <= 0 ||
          r.bottom <= top ||
          r.top >= bottom
        )
          continue;
        if (r.top >= top - 1 && r.bottom <= bottom + 1) {
          seen.current.add(key);
          slices.current.delete(key);
          continue;
        }
        const old = slices.current.get(key);
        const ranges = addDisplayedSlice(
          old?.height === r.height && old.width === r.width ? old.ranges : [],
          Math.max(0, top - r.top),
          Math.min(r.height, bottom - r.top),
        );
        if (ranges.length === 1 && ranges[0]![0] <= 1 && ranges[0]![1] >= r.height - 1) {
          seen.current.add(key);
          slices.current.delete(key);
        } else slices.current.set(key, { height: r.height, width: r.width, ranges });
      }
      const next = displayedBoundary(rows, seen.current, Math.max(cursor, highest.current), uid);
      if (!next) return;
      const previous = rows.find((row) => row.id === retryKey.current?.id);
      const candidate =
        previous &&
        previous.sequence > Math.max(cursor, highest.current) &&
        previous.sequence <= next.sequence
          ? previous
          : next;
      if (retryKey.current?.id !== candidate.id)
        retryKey.current = { id: candidate.id, key: crypto.randomUUID() };
      flight.current = true;
      void markConversationRead({
        conversationId: id,
        messageId: candidate.id,
        upToSequence: candidate.sequence,
        clientRequestId: retryKey.current.key,
      })
        .then((result) => {
          highest.current = Math.max(highest.current, result.readSequence);
          retryKey.current = null;
        })
        .catch((e) => {
          if (live) setError(chatError(e));
        })
        .finally(() => {
          flight.current = false;
          if (auth.currentUser?.uid === uid) refresh((n) => n + 1);
        });
    };
    const schedule = () => {
      clearTimeout(timer);
      if (active()) timer = window.setTimeout(scan, 240);
    };
    if (typeof IntersectionObserver !== "function") return;
    const observer = new IntersectionObserver(schedule, { root, threshold: [0, 1] });
    root.querySelectorAll("[data-message-id]").forEach((el) => observer.observe(el));
    root.addEventListener("scroll", schedule);
    window.addEventListener("scroll", schedule, true);
    window.addEventListener("focus", schedule);
    window.addEventListener("resize", schedule);
    document.addEventListener("visibilitychange", schedule);
    root.parentElement?.addEventListener("toggle", schedule, true);
    document.addEventListener("focusin", schedule);
    window.visualViewport?.addEventListener("resize", schedule);
    schedule();
    return () => {
      live = false;
      clearTimeout(timer);
      observer.disconnect();
      document.removeEventListener("focusin", schedule);
      root.parentElement?.removeEventListener("toggle", schedule, true);
      window.visualViewport?.removeEventListener("resize", schedule);
      root.removeEventListener("scroll", schedule);
      window.removeEventListener("scroll", schedule, true);
      window.removeEventListener("focus", schedule);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [view, rows, uid, id, cursor, enabled, error, tick]);
  return { error, retry: () => setError("") };
}
