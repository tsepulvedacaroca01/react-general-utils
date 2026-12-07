import formatNumber from './formatNumber';

/**
 * Formats a duration in milliseconds: `850 ms` under a second, `1,2 s` from one second up,
 * or `'—'` when missing/non-finite.
 */
export default function formatDuration(milliseconds: number | null | undefined): string {
  if (milliseconds === null || milliseconds === undefined || !Number.isFinite(milliseconds)) return '—';

  return milliseconds < 1000
    ? `${formatNumber(Math.round(milliseconds), 0)} ms`
    : `${formatNumber(milliseconds / 1000, 1)} s`;
}
