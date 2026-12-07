export type TourViewport = 'desktop' | 'mobile';

export type TourPlacement = 'top' | 'bottom' | 'left' | 'right' | 'center';

export type TourStepDefinition = {
  /** Value of the `data-tour` attribute to highlight. Omit for a centered step with no spotlight. */
  target?: string;
  title: string;
  content: string;
  placement?: TourPlacement;
  /** Shown only to users holding at least one of these permissions. */
  permissions?: string[];
  /** Restricts the step to a single viewport layout; omit for both. */
  viewport?: TourViewport;
};

export type TourDefinition = {
  /** Stable identifier (`<section>.<TourName>`). */
  key: string;
  /** Increment when the tour changes enough to offer again. */
  version: number;
  title: string;
  permissions?: string[];
  steps: TourStepDefinition[];
};

export type TourStatus = 'new' | 'outdated' | 'completed' | 'skipped';

/** Persisted tour progress shape used to determine whether a tour should be offered again. */
export type TourProgressLike = {
  status: 'Completado' | 'Omitido';
  tour_version: number;
};
