const prefix = "peerswap:learning-review:v1:";
const owner = (uid: string) => prefix + encodeURIComponent(uid) + ":";

export type ReviewEvidence = Record<string, boolean>;
export const reviewEvidenceKey = (uid: string, ...parts: string[]) =>
  owner(uid) + parts.map(encodeURIComponent).join(":");

export function readReviewEvidence(key: string, activityIds: string[]): ReviewEvidence {
  try {
    const data: unknown = JSON.parse(sessionStorage.getItem(key) ?? "null");
    if (typeof data !== "object" || data === null) return {};
    return Object.fromEntries(
      Object.entries(data).filter(
        ([id, firstWrong]) => activityIds.includes(id) && typeof firstWrong === "boolean",
      ),
    );
  } catch {
    return {};
  }
}

export function writeReviewEvidence(key: string, evidence: ReviewEvidence) {
  if (!Object.keys(evidence).length) return;
  try {
    const existing = Object.keys(sessionStorage).filter(
      (item) => item !== key && item.startsWith(prefix),
    );
    for (const item of existing.slice(0, Math.max(0, existing.length - 15)))
      sessionStorage.removeItem(item);
    sessionStorage.setItem(key, JSON.stringify(evidence));
  } catch {
    // Review still works with the current verified result.
  }
}

export function clearWorkspaceReview(uid: string) {
  try {
    for (const key of Object.keys(sessionStorage)) {
      if (key.startsWith(owner(uid))) sessionStorage.removeItem(key);
    }
  } catch {
    // Browser storage is optional.
  }
}
