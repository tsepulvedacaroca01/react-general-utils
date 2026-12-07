import formatSignedPercent from './formatSignedPercent';

/** Shape of a period-over-period delta returned by an API (`{ current, previous, percent }`). */
export type PeriodChangeLike = {
  current: number;
  previous: number;
  /** Percentage change computed by the API; `null` when the previous period is 0. */
  percent: number | null;
};

/**
 * Formats a period-over-period change for a metric card sub-label: `+12,5% vs. 12 meses anteriores`.
 * Returns `null` when both periods are empty; describes new activity when `previous === 0` and `current > 0`.
 */
const describePeriodChange = (change: PeriodChangeLike | null | undefined, windowMonths = 12): string | null => {
  if (!change) return null;

  const window = `${windowMonths} meses anteriores`;

  if (change.percent != null) {
    return `${formatSignedPercent(change.percent, 1)} vs. ${window}`;
  }

  return change.current > 0 ? `Nuevo: sin actividad en los ${window}` : null;
};

export default describePeriodChange;
