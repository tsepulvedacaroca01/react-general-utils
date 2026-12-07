/**
 * Counts how many items of `widths` (in order, separated by `gap` px) fit within `available` px.
 * Greedy: stops at the first item that exceeds `available + 0.5` (half-pixel sub-pixel slack).
 */
export default function countItemsThatFit(
  widths: number[],
  available: number,
  gap: number,
): number {
  let used = 0;

  for (let index = 0; index < widths.length; index += 1) {
    used += widths[index] + (index > 0 ? gap : 0);
    if (used > available + 0.5) return index;
  }

  return widths.length;
}
