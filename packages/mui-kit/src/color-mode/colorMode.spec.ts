import {
  COLOR_MODE_COOKIE,
  getColorModeFromCookieHeader,
  isColorMode,
  parseColorModePreference,
  readCookie,
  resolveColorMode,
  schemeClass,
  serializeColorModeCookie,
  SYSTEM_COLOR_SCHEME_COOKIE,
} from './colorMode';
import {
  COLOR_MODE_TRANSITION_MS,
  getColorModeTransitionCss,
  prefersReducedMotion,
  shouldAnimateColorModeChange,
} from './colorModeTransition';

describe('colorMode helpers', () => {
  it('valida y resuelve preferencias de modo de color', () => {
    expect(isColorMode('light')).toBe(true);
    expect(isColorMode('dark')).toBe(true);
    expect(isColorMode('system')).toBe(false);

    expect(parseColorModePreference('dark')).toBe('dark');
    expect(parseColorModePreference('system')).toBe('system');
    expect(parseColorModePreference('invalid')).toBe('light');

    expect(resolveColorMode('dark', 'light')).toBe('dark');
    expect(resolveColorMode('system', 'dark')).toBe('dark');
    expect(resolveColorMode('system', null)).toBe('light');
  });

  it('lee cookies desde cabeceras y respeta nombres personalizados', () => {
    const header = `${COLOR_MODE_COOKIE}=system; ${SYSTEM_COLOR_SCHEME_COOKIE}=dark`;
    expect(readCookie(header, COLOR_MODE_COOKIE)).toBe('system');
    expect(getColorModeFromCookieHeader(header)).toBe('dark');

    const customHeader = 'app_theme=dark; app_scheme=light';
    expect(
      getColorModeFromCookieHeader(customHeader, {
        cookieName: 'app_theme',
        systemCookieName: 'app_scheme',
      }),
    ).toBe('dark');
  });

  it('serializa cookies host-only con bandera Secure opcional', () => {
    expect(serializeColorModeCookie('color_mode', 'dark', false)).toBe(
      'color_mode=dark; Path=/; Max-Age=31536000; SameSite=Lax',
    );
    expect(serializeColorModeCookie('color_mode', 'dark', true)).toContain('; Secure');
    expect(schemeClass('dark', 'chart')).toBe('chart-dark');
  });
});

describe('colorModeTransition helpers', () => {
  it('anima solo cuando el modo cambia y se cumplen todas las condiciones', () => {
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

  it('detecta prefers-reduced-motion de forma segura y genera CSS válido', () => {
    expect(prefersReducedMotion(undefined)).toBe(false);
    expect(prefersReducedMotion({ matchMedia: () => ({ matches: true }) })).toBe(true);

    const css = getColorModeTransitionCss();
    expect(css).toContain(`${COLOR_MODE_TRANSITION_MS}ms`);
    expect(css).toContain('prefers-reduced-motion: reduce');
  });
});
