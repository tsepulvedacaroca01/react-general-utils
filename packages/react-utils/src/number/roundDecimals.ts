/**
 * Rounds `value` to `places` decimals (half away from zero) as a numeric value.
 * Intended for values sent to fixed-precision server fields; use `formatNumber`/`formatDecimal` for display.
 */
function roundDecimals(value: number, places = 2): number {
  if (!Number.isFinite(value)) return value;

  const factor = 10 ** places;
  // `Number.EPSILON` prevents 1.005 from rounding down to 1.00 due to binary representation.
  const rounded = Math.round((Math.abs(value) + Number.EPSILON) * factor) / factor;

  return value < 0 ? -rounded : rounded;
}

export default roundDecimals;
