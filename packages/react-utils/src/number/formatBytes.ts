import { formatDecimal } from './formatNumber';

const UNITS = ['B', 'KB', 'MB', 'GB'] as const;

/**
 * Formats a file size in binary steps (1024): `0 B`, `812 KB`, `4,6 MB` (`es-CL` decimals,
 * 1 digit from MB up). Returns `'—'` for missing or negative sizes.
 */
export default function formatBytes(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined || !Number.isFinite(bytes) || bytes < 0) {
    return '—';
  }

  let value = bytes;
  let unitIndex = 0;

  while (value >= 1024 && unitIndex < UNITS.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }

  return `${formatDecimal(value, unitIndex >= 2 ? 1 : 0)} ${UNITS[unitIndex]}`;
}
