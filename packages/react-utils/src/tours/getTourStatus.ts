import type { TourProgressLike, TourStatus } from './types';

/**
 * Resolves a tour's status for a user: `new` (never run), `outdated` (saved version older than
 * current definition), or the last saved outcome (`completed` / `skipped`).
 */
export default function getTourStatus(
  progress: TourProgressLike | undefined,
  version: number,
): TourStatus {
  if (!progress) return 'new';
  if (progress.tour_version < version) return 'outdated';

  return progress.status === 'Completado' ? 'completed' : 'skipped';
}
