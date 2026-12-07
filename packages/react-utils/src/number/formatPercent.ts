import formatNumber from './formatNumber';

/**
 * Formats a percentage with up to one decimal (`37 %`, `37,3 %`), returning `'—'` when
 * `value` is `null` or `undefined` (missing rate is never shown as `0 %`).
 */
const formatPercent = (value: number | null | undefined): string =>
  value == null ? '—' : `${formatNumber(value, 1)} %`;

export default formatPercent;
