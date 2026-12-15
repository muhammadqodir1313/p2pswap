/**
 * Python practice marks (founder, 14 December 2026): which lessons the learner practised, kept
 * on this device per account. Unlike code drafts they survive sign-out; only a learning data
 * erase clears them. They hold lesson ids only, never code.
 */
const prefix = "peerswap:python-practice:v1:";
const key = (uid: string) => prefix + encodeURIComponent(uid);

export function readPythonPractice(uid: string, known: ReadonlySet<string>): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key(uid)) ?? "[]");
    return Array.isArray(value)
      ? value.filter((id): id is string => typeof id === "string" && known.has(id))
      : [];
  } catch {
    return [];
  }
}

export function savePythonPractice(uid: string, ids: Iterable<string>): boolean {
  try {
    localStorage.setItem(key(uid), JSON.stringify([...ids]));
    return true;
  } catch {
    return false;
  }
}

export function clearPythonPractice(uid: string) {
  try {
    localStorage.removeItem(key(uid));
  } catch {
    // Browser storage is optional.
  }
}
