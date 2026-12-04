const scopes = new Set<Set<() => void>>();
/** Read-only count of the paginated listeners owned by this module. No user data. */
export function pagedListenerCount() {
  return [...scopes].reduce((count, stops) => count + stops.size, 0);
}
export function createSubscriptionScope() {
  const stops = new Set<() => void>();
  let closed = false;
  scopes.add(stops);
  return {
    add(stop: () => void) {
      if (closed) stop();
      else stops.add(stop);
    },
    close() {
      if (closed) return;
      closed = true;
      scopes.delete(stops);
      for (const stop of stops) stop();
      stops.clear();
    },
  };
}
