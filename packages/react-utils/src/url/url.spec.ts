import getSafeRedirectPath from './getSafeRedirectPath';
import opensInNewTab from './opensInNewTab';
import prefixUrlKeys from './prefixUrlKeys';

describe('getSafeRedirectPath', () => {
  it('accepts safe relative paths', () => {
    expect(getSafeRedirectPath('/dashboard?tab=1')).toBe('/dashboard?tab=1');
    expect(getSafeRedirectPath(['/settings', '/ignored'])).toBe('/settings');
  });

  it('rejects external URLs, protocol-relative paths, and empty values', () => {
    expect(getSafeRedirectPath('https://evil.example/login')).toBe('/');
    expect(getSafeRedirectPath('//evil.example/login')).toBe('/');
    expect(getSafeRedirectPath('/foo?url=https://evil.example', '/home')).toBe('/home');
    expect(getSafeRedirectPath(undefined, '/home')).toBe('/home');
    expect(getSafeRedirectPath('', '/home')).toBe('/home');
  });
});

describe('opensInNewTab', () => {
  const base = { ctrlKey: false, metaKey: false, shiftKey: false, altKey: false };

  it('returns false for plain clicks and true when any modifier is held', () => {
    expect(opensInNewTab(base)).toBe(false);
    expect(opensInNewTab({ ...base, ctrlKey: true })).toBe(true);
    expect(opensInNewTab({ ...base, metaKey: true })).toBe(true);
    expect(opensInNewTab({ ...base, shiftKey: true })).toBe(true);
    expect(opensInNewTab({ ...base, altKey: true })).toBe(true);
  });
});

describe('prefixUrlKeys', () => {
  it('namespaces every key with the given prefix', () => {
    expect(prefixUrlKeys(['search', 'page'] as const, 'tab')).toEqual({
      search: 'tab_search',
      page: 'tab_page',
    });
  });
});
