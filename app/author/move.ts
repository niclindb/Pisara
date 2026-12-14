// Reordering helper for the author pages: the new order after moving one item.

/**
 * `ids` with the item at `from` moved to index `to` (both 0-based); everything
 * between shifts by one. Out-of-range targets clamp to the ends.
 */
export function moveTo<T>(ids: readonly T[], from: number, to: number): T[] {
  const next = [...ids];
  if (from < 0 || from >= next.length) return next;
  const [item] = next.splice(from, 1);
  next.splice(Math.max(0, Math.min(to, next.length)), 0, item!);
  return next;
}
