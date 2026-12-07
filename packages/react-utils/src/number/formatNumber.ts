/**
 * Formats numbers using `es-CL` (dot thousands separator, comma decimal mark) with grouping
 * forced on (including 4-digit numbers such as `1.946`).
 *
 * Returns `'—'` for `null`/`undefined`/non-numeric input so call sites never render `NaN`.
 */
const LOCALE = 'es-CL';

// `'always'` is ES2023; older type definitions expect `boolean`, while modern runtimes accept it.
const GROUP_ALWAYS = { useGrouping: 'always' } as unknown as Intl.NumberFormatOptions;

export type NumberLike = number | string | null | undefined;

function toNumber(value: NumberLike): number | null {
  if (value === null || value === undefined || value === '') return null;

  const parsed = typeof value === 'number' ? value : Number(value);

  return Number.isFinite(parsed) ? parsed : null;
}

/** `1946` → `"1.946"`, `1946.456` → `"1.946,456"` (up to `maxFractionDigits`, default 3). */
export default function formatNumber(value: NumberLike, maxFractionDigits = 3): string {
  const parsed = toNumber(value);

  if (parsed === null) return '—';

  return new Intl.NumberFormat(LOCALE, {
    ...GROUP_ALWAYS,
    maximumFractionDigits: maxFractionDigits,
  }).format(parsed);
}

/** Fixed decimals replacement for `toFixed()`: `12.5` with 2 digits → `"12,50"`. */
export function formatDecimal(value: NumberLike, fractionDigits: number): string {
  const parsed = toNumber(value);

  if (parsed === null) return '—';

  return new Intl.NumberFormat(LOCALE, {
    ...GROUP_ALWAYS,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(parsed);
}
