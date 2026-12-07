import formatNumber from './formatNumber';

/**
 * Non-linear stops for a CLP amount range slider. The last stop represents "or more" when used
 * as the upper bound (no maximum).
 */
export const AMOUNT_RANGE_STEPS = [
  0, 1_000_000, 5_000_000, 10_000_000, 25_000_000, 50_000_000, 100_000_000,
] as const;

const LAST_STEP = AMOUNT_RANGE_STEPS.length - 1;

/**
 * Maps an amount string (digits, `''` = open end) to a slider stop index. Intermediate values
 * round outward (`min` down, `max` up) so the thumbs never claim a narrower range than applied.
 */
export function amountToStep(amount: string, end: 'min' | 'max'): number {
  if (!amount) return end === 'min' ? 0 : LAST_STEP;

  const value = Number(amount);
  if (end === 'min') {
    const below = AMOUNT_RANGE_STEPS.filter((step) => step <= value).length - 1;

    return Math.max(below, 0);
  }
  const above = AMOUNT_RANGE_STEPS.findIndex((step) => step >= value);

  return above === -1 ? LAST_STEP : above;
}

/** Maps a slider position back to a URL-friendly amount string (empty string for open bounds). */
export function stepToAmount(step: number, end: 'min' | 'max'): string {
  if (end === 'min' && step <= 0) return '';
  if (end === 'max' && step >= LAST_STEP) return '';

  return String(AMOUNT_RANGE_STEPS[step]);
}

/** Short label for slider marks: `$0`, `$10M`, `+$100M`. */
export function amountStepMark(step: number): string {
  const millions = AMOUNT_RANGE_STEPS[step] / 1_000_000;
  const label = millions === 0 ? '$0' : `$${formatNumber(millions)}M`;

  return step === LAST_STEP ? `+${label}` : label;
}

/** Human-readable range summary: `Cualquier monto`, `Desde $1.000.000`, `Hasta $5.000.000`, `$1.000.000 – $5.000.000`. */
export function describeAmountRange(min: string, max: string): string {
  if (min && max) return `$${formatNumber(min)} – $${formatNumber(max)}`;
  if (min) return `Desde $${formatNumber(min)}`;
  if (max) return `Hasta $${formatNumber(max)}`;

  return 'Cualquier monto';
}
