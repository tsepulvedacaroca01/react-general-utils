import formatNumber, { formatDecimal, type NumberLike } from './formatNumber';

export type FormatCurrencyOptions = {
  /** Currency symbol prefix (default `'$'`). */
  symbol?: string;
  /** Fixed decimal digits; when omitted uses whole numbers (`0` for CLP-style amounts). */
  fractionDigits?: number;
  /** String returned for `null`, `undefined`, or non-numeric input (default `'—'`). */
  empty?: string;
};

/**
 * Formats a monetary amount using `es-CL` grouping: `1250000` → `"$1.250.000"`,
 * `-5000` → `"−$5.000"`. Uses the true minus sign (U+2212) for negative amounts.
 */
export default function formatCurrency(
  value: NumberLike,
  { symbol = '$', fractionDigits, empty = '—' }: FormatCurrencyOptions = {},
): string {
  if (value === null || value === undefined || value === '') return empty;

  const parsed = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(parsed)) return empty;

  const sign = parsed < 0 ? '−' : '';
  const abs = Math.abs(parsed);
  const formatted =
    fractionDigits === undefined ? formatNumber(Math.round(abs), 0) : formatDecimal(abs, fractionDigits);

  return `${sign}${symbol}${formatted}`;
}
