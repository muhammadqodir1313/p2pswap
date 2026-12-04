export type BoundaryMessage = { id: string; sequence: number; senderId: string };
/** Only the uninterrupted displayed prefix can advance a recipient cursor. */
export function displayedBoundary(
  rows: BoundaryMessage[],
  seen: ReadonlySet<string>,
  cursor: number,
  uid: string,
) {
  let next = cursor + 1,
    last: BoundaryMessage | undefined;
  for (const row of rows) {
    if (row.sequence < next) continue;
    if (row.sequence !== next || !seen.has(row.id)) break;
    next++;
    if (row.senderId !== uid) last = row;
  }
  return last;
}

/** Merge observed vertical slices, allowing a bubble taller than the viewport to be read in parts. */
export function addDisplayedSlice(
  ranges: [number, number][],
  start: number,
  end: number,
): [number, number][] {
  const merged: [number, number][] = [];
  for (const [lo, hi] of [...ranges, [start, end] as [number, number]].sort(
    (a, b) => a[0] - b[0],
  )) {
    const last = merged.at(-1);
    if (last && lo <= last[1] + 1) last[1] = Math.max(last[1], hi);
    else merged.push([lo, hi]);
  }
  return merged;
}
