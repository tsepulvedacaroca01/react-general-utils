import formatNumber, { formatDecimal } from './formatNumber';

/**
 * Formats a percentage difference with an explicit sign: `+18%`, `−35%`, `0%`.
 * Uses the true minus sign (U+2212) and groups thousands with `es-CL`. Rounds to whole percent
 * by default; pass `fractionDigits` for fixed decimals (`+12,3%`, `−0,4%`).
 */
const formatSignedPercent = (value: number, fractionDigits = 0): string => {
  if (fractionDigits <= 0) {
    const rounded = Math.round(value);

    if (rounded === 0) return '0%';

    return `${rounded > 0 ? '+' : '−'}${formatNumber(Math.abs(rounded))}%`;
  }

  const scale = 10 ** fractionDigits;
  const isZero = Math.round(Math.abs(value) * scale) === 0;
  const text = formatDecimal(Math.abs(value), fractionDigits);

  if (isZero) return `${text}%`;

  return `${value > 0 ? '+' : '−'}${text}%`;
};

export default formatSignedPercent;
