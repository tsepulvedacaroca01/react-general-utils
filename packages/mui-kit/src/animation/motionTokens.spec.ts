import {
  computeStaggerStep,
  MOTION_DURATION_BASE,
  MOTION_DURATION_ENTRANCE_MS,
  MOTION_DURATION_FAST,
  MOTION_EASE,
  MOTION_EASE_CSS,
  MOTION_OFFSET_X,
  MOTION_OFFSET_Y,
  MOTION_STAGGER_MAX_TOTAL,
  MOTION_STAGGER_STEP,
} from './motionTokens';

describe('motionTokens', () => {
  it('define duraciones y desplazamientos consistentes', () => {
    expect(MOTION_DURATION_FAST).toBeLessThan(MOTION_DURATION_BASE);
    expect(MOTION_OFFSET_Y).toBeGreaterThan(0);
    expect(MOTION_OFFSET_X).toBeGreaterThan(MOTION_OFFSET_Y);
    expect(MOTION_DURATION_ENTRANCE_MS).toBeGreaterThan(0);
    expect(MOTION_EASE).toBe('easeOut');
    expect(MOTION_EASE_CSS).toContain('cubic-bezier');
  });

  it('acota el intervalo entre elementos escalonados para listas largas', () => {
    expect(computeStaggerStep(1)).toBe(MOTION_STAGGER_STEP);
    expect(computeStaggerStep(3)).toBe(MOTION_STAGGER_STEP);

    const stepForTen = computeStaggerStep(10);
    expect(stepForTen).toBeLessThan(MOTION_STAGGER_STEP);
    expect(stepForTen * 10).toBeLessThanOrEqual(MOTION_STAGGER_MAX_TOTAL + 1e-9);
  });
});
