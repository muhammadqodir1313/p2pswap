/** Inspect mutation shapes in memory; never retain request bodies. Verify is read-only. */
export function firestoreOperations(body) {
  if (!body) return [];
  const envelopes = [];
  try {
    envelopes.push(JSON.parse(body));
  } catch {
    for (const [key, value] of new URLSearchParams(body)) {
      if (key.endsWith("__data__")) {
        try {
          envelopes.push(JSON.parse(value));
        } catch {
          /* not an operation envelope */
        }
      }
    }
  }
  return envelopes.flatMap((envelope) =>
    Array.isArray(envelope.writes)
      ? envelope.writes.map((write) => ({
          kind: write.verify
            ? "verify"
            : write.update || write.delete || write.transform
              ? "mutation"
              : "unknown",
          target:
            write.verify ||
            write.update?.name ||
            write.delete ||
            write.transform?.document ||
            "unknown",
        }))
      : [],
  );
}
export function permitsOperations(operations, profilePath, onboarding) {
  return operations.every(
    (operation) =>
      operation.target === profilePath &&
      (operation.kind === "verify" || (operation.kind === "mutation" && onboarding)),
  );
}
