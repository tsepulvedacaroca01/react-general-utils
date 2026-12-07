import {
  COLOR_MODE_COOKIE,
  getColorModeFromCookieHeader,
  highchartsSchemeClass,
  isColorMode,
  parseColorModePreference,
  readCookie,
  resolveColorMode,
  serializeColorModeCookie,
  SYSTEM_COLOR_SCHEME_COOKIE,
} from './colorMode';

describe('colorMode', () => {
  it('validates and parses preferences with safe light fallback', () => {
    expect(isColorMode('light')).toBe(true);
    expect(isColorMode('dark')).toBe(true);
    expect(isColorMode('system')).toBe(false);
    expect(parseColorModePreference('dark')).toBe('dark');
    expect(parseColorModePreference('system')).toBe('system');
    expect(parseColorModePreference('invalid')).toBe('light');
  });

  it('resolves system preference against system scheme and cookie headers', () => {
    expect(resolveColorMode('system', 'dark')).toBe('dark');
    expect(resolveColorMode('system', null)).toBe('light');
    expect(resolveColorMode('dark', 'light')).toBe('dark');

    expect(
      getColorModeFromCookieHeader(`${COLOR_MODE_COOKIE}=system; ${SYSTEM_COLOR_SCHEME_COOKIE}=dark`),
    ).toBe('dark');
    expect(getColorModeFromCookieHeader(`${COLOR_MODE_COOKIE}=dark`)).toBe('dark');
    expect(getColorModeFromCookieHeader(undefined)).toBe('light');
  });

  it('reads cookies, serializes host-only cookies, and maps Highcharts classes', () => {
    expect(readCookie('a=1; color_mode=dark%20x', 'color_mode')).toBe('dark x');
    expect(serializeColorModeCookie('color_mode', 'dark', true)).toContain('SameSite=Lax; Secure');
    expect(serializeColorModeCookie('color_mode', 'dark', false)).not.toContain('Secure');
    expect(highchartsSchemeClass('dark')).toBe('highcharts-dark');
  });
});
