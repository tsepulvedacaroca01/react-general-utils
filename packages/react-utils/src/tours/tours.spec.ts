import getTourStatus from './getTourStatus';
import selectTourSteps from './selectTourSteps';
import tourTarget from './tourTarget';
import type { TourStepDefinition } from './types';

describe('getTourStatus', () => {
  it('is new when there is no progress', () => {
    expect(getTourStatus(undefined, 1)).toBe('new');
  });

  it('reports the last outcome when the version is current', () => {
    expect(getTourStatus({ status: 'Completado', tour_version: 2 }, 2)).toBe('completed');
    expect(getTourStatus({ status: 'Omitido', tour_version: 2 }, 2)).toBe('skipped');
  });

  it('is outdated when the definition moved on, whatever the last outcome', () => {
    expect(getTourStatus({ status: 'Completado', tour_version: 1 }, 2)).toBe('outdated');
    expect(getTourStatus({ status: 'Omitido', tour_version: 1 }, 2)).toBe('outdated');
  });

  it('does not downgrade when the saved version is newer than the definition', () => {
    expect(getTourStatus({ status: 'Completado', tour_version: 3 }, 2)).toBe('completed');
  });
});

describe('selectTourSteps', () => {
  const steps: TourStepDefinition[] = [
    { title: 'Welcome', content: '.' },
    { target: 'nav', title: 'Nav', content: '.', viewport: 'desktop' },
    { target: 'menu', title: 'Menu', content: '.', viewport: 'mobile' },
    { target: 'users', title: 'Users', content: '.', permissions: ['user_list', 'role_list'] },
  ];

  it('keeps only the steps for the active viewport', () => {
    const titles = selectTourSteps(steps, { permissions: ['user_list'], viewport: 'desktop' }).map(
      (step) => step.title,
    );

    expect(titles).toEqual(['Welcome', 'Nav', 'Users']);
  });

  it('drops a step when none of its required permissions is held', () => {
    const titles = selectTourSteps(steps, { permissions: [], viewport: 'mobile' }).map(
      (step) => step.title,
    );

    expect(titles).toEqual(['Welcome', 'Menu']);
  });

  it('keeps a step when any of its required permissions is held', () => {
    const titles = selectTourSteps(steps, { permissions: ['role_list'], viewport: 'desktop' }).map(
      (step) => step.title,
    );

    expect(titles).toContain('Users');
  });
});

describe('tourTarget', () => {
  it('builds the data-tour CSS selector', () => {
    expect(tourTarget('table-filters')).toBe('[data-tour="table-filters"]');
  });
});
