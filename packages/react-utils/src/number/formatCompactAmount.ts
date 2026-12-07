import formatNumber from './formatNumber';

const UNITS = [
  { from: 1e12, singular: 'billón', plural: 'billones' },
  { from: 1e9, singular: 'mil millón', plural: 'mil millones' },
  { from: 1e6, singular: 'millón', plural: 'millones' },
] as const;

// One decimal, comma as the decimal mark, no trailing ",0": 2,0 -> "2", 14,37 -> "14,4".
const oneDecimal = (value: number) =>
  value.toFixed(1).replace(/\.0$/, '').replace('.', ',');

/**
 * Formats a CLP amount concisely for dashboards and summary cards: `$2 billones`,
 * `$14,4 mil millones`, `$482 millones`; under a million prints the full grouped amount
 * (`$950.000`). Uses the long scale (`billón` = 10^12, `mil millones` = 10^9).
 */
const formatCompactAmount = (value: number): string => {
  const amount = Math.abs(value);
  const sign = value < 0 ? '−' : '';
  const unit = UNITS.find(({ from }) => amount >= from);

  if (!unit) return `${sign}$${formatNumber(Math.round(amount))}`;

  const scaled = amount / unit.from;
  const text = oneDecimal(scaled);

  return `${sign}$${text} ${text === '1' ? unit.singular : unit.plural}`;
};

export default formatCompactAmount;
