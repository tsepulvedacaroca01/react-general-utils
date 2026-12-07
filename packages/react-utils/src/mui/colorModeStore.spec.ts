/**
 * @jest-environment jsdom
 */
import {
  applyColorModeToDocument,
  getPreferenceSnapshot,
  getRenderedColorMode,
  getSystemSchemeSnapshot,
  rememberSystemScheme,
  setColorModePreference,
  setColorModeTransitionSuppressed,
  subscribePreference,
  subscribeSystemScheme,
} from './colorModeStore';

function clearCookies() {
  for (const name of ['color_mode', 'color_scheme']) {
    document.cookie = `${name}=; Path=/; Max-Age=0`;
  }
}

function mockSystemScheme(dark: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: (query: string) => ({
      matches: dark && query === '(prefers-color-scheme: dark)',
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }),
  });
}

beforeEach(() => {
  clearCookies();
  document.documentElement.removeAttribute('data-color-mode');
  document.documentElement.removeAttribute('data-color-mode-transition');
  setColorModeTransitionSuppressed(false);
  Reflect.deleteProperty(document, 'startViewTransition');
});

describe('colorModeStore', () => {
  it('stores preference in cookie and notifies subscribers', () => {
    const listener = jest.fn();
    const unsubscribe = subscribePreference(listener);

    expect(getPreferenceSnapshot()).toBe('light');

    setColorModePreference('dark');
    expect(getPreferenceSnapshot()).toBe('dark');
    expect(document.cookie).toContain('color_mode=dark');
    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();
    setColorModePreference('system');
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('tracks system scheme and remembers it in cookie', () => {
    mockSystemScheme(true);
    expect(getSystemSchemeSnapshot()).toBe('dark');

    rememberSystemScheme('dark');
    expect(document.cookie).toContain('color_scheme=dark');

    mockSystemScheme(false);
    expect(getSystemSchemeSnapshot()).toBe('light');
  });

  it('syncs document root attributes and classes', () => {
    expect(getRenderedColorMode()).toBe('light');

    applyColorModeToDocument('dark');
    expect(getRenderedColorMode()).toBe('dark');
    expect(document.documentElement.style.colorScheme).toBe('dark');
    expect(document.documentElement.classList.contains('highcharts-dark')).toBe(true);

    applyColorModeToDocument('light');
    expect(document.documentElement.classList.contains('highcharts-light')).toBe(true);
    expect(document.documentElement.classList.contains('highcharts-dark')).toBe(false);
  });

  it('supports View Transitions when available and unsubscribes matchMedia cleanly', async () => {
    let onChange: () => void = () => undefined;
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: (query: string) => ({
        matches: query === '(prefers-color-scheme: dark)',
        addEventListener: (_type: string, handler: () => void) => {
          onChange = handler;
        },
        removeEventListener: () => undefined,
      }),
    });

    const start = jest.fn((update: () => void) => {
      update();
      return {
        ready: Promise.resolve(),
        updateCallbackDone: Promise.resolve(),
        finished: Promise.resolve(),
      };
    });
    Object.defineProperty(document, 'startViewTransition', { configurable: true, value: start });

    const listener = jest.fn();
    const stop = subscribeSystemScheme(listener);

    setColorModePreference('system');
    document.documentElement.setAttribute('data-color-mode', 'light');
    start.mockClear();

    onChange();
    await Promise.resolve();

    expect(start).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledTimes(1);

    stop();
  });
});
