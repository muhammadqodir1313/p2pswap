const prefix = "peerswap:lesson-draft:v2:";
const legacy = "peerswap:lesson-draft:v1:";
const fencePrefix = "peerswap:lesson-draft-fence:";
const lifetime = 7 * 24 * 60 * 60 * 1000;
export const draftLimit = 12_000;
const countLimit = 12;

export type DraftScope = {
  environment: string;
  uid: string;
  generation: string;
  release: string;
  lesson: string;
  activity: string;
};
export type DraftSaveStatus = "saved" | "unsaved" | "conflict";

const owner = (namespace: string, uid: string) => namespace + encodeURIComponent(uid) + ":";
const key = (
  namespace: string,
  { environment, uid, generation, release, lesson, activity }: DraftScope,
) =>
  owner(namespace, uid) +
  (namespace === prefix
    ? [environment, generation, release, lesson, activity]
    : [generation, release, lesson, activity]
  )
    .map(encodeURIComponent)
    .join(":");

function entry(raw: string | null, now: number) {
  if (!raw || raw.length > draftLimit * 6 + 160) return undefined;
  try {
    const value = JSON.parse(raw) as { text?: unknown; updated?: unknown } | null;
    if (
      value &&
      typeof value.text === "string" &&
      value.text.length <= draftLimit &&
      typeof value.updated === "number" &&
      Number.isSafeInteger(value.updated) &&
      value.updated <= now &&
      now - value.updated < lifetime
    )
      return { text: value.text, updated: value.updated };
  } catch {
    // Ignore invalid or expired local records.
  }
  return undefined;
}

export function openDraft(scope: DraftScope, starter: string, canWrite: () => boolean) {
  const draftKey = key(prefix, scope);
  const legacyKey = key(legacy, scope);
  const fenceKey = owner(fencePrefix, scope.uid);
  let saved: string | null = null;
  let fence: string | null = null;
  let text = starter;
  let readable = true;
  let migrates = false;
  try {
    const now = Date.now();
    saved = localStorage.getItem(draftKey);
    fence = localStorage.getItem(fenceKey);
    const restored = entry(saved, now);
    if (saved !== null && !restored) {
      localStorage.removeItem(draftKey);
      saved = null;
    }
    const prior = restored ? null : sessionStorage.getItem(legacyKey);
    migrates = prior !== null;
    text = restored?.text ?? prior?.slice(0, draftLimit) ?? starter;
  } catch {
    readable = false;
  }
  return {
    text,
    status: readable ? ("saved" as const) : ("unsaved" as const),
    migrates,
    save(value: string): DraftSaveStatus {
      if (!readable || !canWrite()) return "unsaved";
      try {
        if (localStorage.getItem(fenceKey) !== fence || localStorage.getItem(draftKey) !== saved)
          return "conflict";
        const now = Date.now();
        const next = JSON.stringify({ text: value.slice(0, draftLimit), updated: now });
        const existing = [];
        for (const item of Object.keys(localStorage)) {
          if (item === draftKey || !item.startsWith(prefix)) continue;
          const other = entry(localStorage.getItem(item), now);
          if (other) existing.push({ item, updated: other.updated });
          else localStorage.removeItem(item);
        }
        existing.sort((a, b) => b.updated - a.updated);
        for (const { item } of existing.slice(countLimit - 1)) localStorage.removeItem(item);
        localStorage.setItem(draftKey, next);
        saved = next;
        try {
          sessionStorage.removeItem(legacyKey);
        } catch {
          /* The new copy has been saved. */
        }
        return "saved";
      } catch {
        return "unsaved";
      }
    },
  };
}

export function clearWorkspaceDrafts(uid: string) {
  try {
    const now = Date.now();
    for (const item of Object.keys(localStorage)) {
      if (item.startsWith(owner(prefix, uid))) localStorage.removeItem(item);
      if (
        item.startsWith(fencePrefix) &&
        now - Number(localStorage.getItem(item)?.split(":")[0]) > lifetime
      )
        localStorage.removeItem(item);
    }
    // Other open tabs check the fence before flushing a queued draft.
    localStorage.setItem(owner(fencePrefix, uid), now + ":" + crypto.randomUUID());
  } catch {
    // Optional browser storage must never block authentication or erasure.
  }
  try {
    for (const item of Object.keys(sessionStorage)) {
      if (item.startsWith(owner(legacy, uid))) sessionStorage.removeItem(item);
    }
  } catch {
    // Browser storage is optional.
  }
}
