/**
 * Percentage difference of `other` relative to `base`:
 * `relativeDifference(100, 150) === 50`, `relativeDifference(200, 100) === -50`.
 * Returns `null` when either figure is missing or `base === 0`.
 */
const relativeDifference = (
  base: number | null | undefined,
  other: number | null | undefined,
): number | null => {
  if (base == null || other == null || base === 0) return null;

  return ((other - base) / Math.abs(base)) * 100;
};

export default relativeDifference;
