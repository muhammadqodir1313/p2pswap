/**
 * Pure helpers for the "arrange the code" activity. Lines are compared by text, so identical
 * lines are interchangeable. Kept framework-free for the unit suite.
 */

/** Deterministic shuffle (seeded by the task id) that never returns the solved order. */
export function scramble(lines: readonly string[], seed: string): number[] {
  const order = lines.map((_, index) => index);
  if (lines.length < 2 || new Set(lines).size < 2) return order;
  let state = [...seed].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 7) || 1;
  const random = () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 0x1_0000_0000;
  };
  for (let attempt = 0; attempt < 20; attempt += 1) {
    for (let index = order.length - 1; index > 0; index -= 1) {
      const other = Math.floor(random() * (index + 1));
      [order[index], order[other]] = [order[other]!, order[index]!];
    }
    if (!isSolved(lines, order)) return order;
  }
  // Fallback: rotate by one, which always changes a list with two distinct lines.
  return [...order.slice(1), order[0]!];
}

export function isSolved(lines: readonly string[], order: readonly number[]) {
  return order.length === lines.length && order.every((index, at) => lines[index] === lines[at]);
}

/** How many lines already sit in a correct position (by text). */
export function placedCount(lines: readonly string[], order: readonly number[]) {
  return order.filter((index, at) => lines[index] === lines[at]).length;
}

export function move(order: readonly number[], from: number, to: number): number[] {
  if (to < 0 || to >= order.length || from === to) return [...order];
  const next = [...order];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item!);
  return next;
}
