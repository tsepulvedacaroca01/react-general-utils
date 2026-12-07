import type { TourStepDefinition, TourViewport } from './types';

export type SelectTourStepsOptions = {
  permissions: readonly string[];
  viewport: TourViewport;
};

/**
 * Filters a tour's steps down to those applicable to the current viewport and user permissions.
 */
export default function selectTourSteps(
  steps: readonly TourStepDefinition[],
  { permissions, viewport }: SelectTourStepsOptions,
): TourStepDefinition[] {
  const held = new Set(permissions);

  return steps.filter((step) => {
    if (step.viewport && step.viewport !== viewport) return false;
    if (!step.permissions?.length) return true;

    return step.permissions.some((permission) => held.has(permission));
  });
}
