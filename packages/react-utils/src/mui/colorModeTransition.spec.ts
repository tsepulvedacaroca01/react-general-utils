import {
  COLOR_MODE_TRANSITION_MS,
  getColorModeTransitionCss,
  prefersReducedMotion,
  shouldAnimateColorModeChange,
} from './colorModeTransition';

describe('colorModeTransition', () => {
  it('checks reduced motion safely even without matchMedia', () => {
    expect(prefersReducedMotion(undefined)).toBe(false);
    expect(prefersReducedMotion({})).toBe(false);
    expect(prefersReducedMotion({ matchMedia: () => ({ matches: true }) })).toBe(true);
  });

  it('animates only when supported, visible, not reduced/suppressed, and mode changes', () => {
    const base = {
      from: 'light' as const,
      to: 'dark' as const,
      supported: true,
      reducedMotion: false,
      suppressed: false,
      hidden: false,
    };

    expect(shouldAnimateColorModeChange(base)).toBe(true);
    expect(shouldAnimateColorModeChange({ ...base, to: 'light' })).toBe(false);
    expect(shouldAnimateColorModeChange({ ...base, supported: false })).toBe(false);
    expect(shouldAnimateColorModeChange({ ...base, reducedMotion: true })).toBe(false);
    expect(shouldAnimateColorModeChange({ ...base, suppressed: true })).toBe(false);
    expect(shouldAnimateColorModeChange({ ...base, hidden: true })).toBe(false);
  });

  it('generates view-transition CSS with reduced-motion guard', () => {
    const css = getColorModeTransitionCss();

    expect(css).toContain(`${COLOR_MODE_TRANSITION_MS}ms`);
    expect(css).toContain('prefers-reduced-motion: reduce');
  });
});
