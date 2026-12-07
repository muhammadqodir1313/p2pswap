/**
 * In-memory store for unfinished practice (ordering lines, debugging text). It lives as long as
 * one lesson workspace is mounted: long enough to survive tab switches and desktop/mobile layout
 * changes, short enough that nothing is written to the device. Every entry is keyed by learner,
 * course, lesson and activity, so another account or lesson never sees this work.
 */
export type ActivityScope = { learner: string; course: string; lesson: string };

export const activityKey = ({ learner, course, lesson }: ActivityScope, activity: string) =>
  [learner, course, lesson, activity].map(encodeURIComponent).join(":");

export function createActivityStore() {
  const entries = new Map<string, unknown>();
  return {
    read<T>(key: string): T | undefined {
      return entries.get(key) as T | undefined;
    },
    write(key: string, value: unknown) {
      entries.set(key, value);
    },
    forget(key: string) {
      entries.delete(key);
    },
    get size() {
      return entries.size;
    },
  };
}

export type ActivityStore = ReturnType<typeof createActivityStore>;
