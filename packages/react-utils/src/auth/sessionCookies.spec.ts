import {
  buildClearSessionCookieHeaders,
  buildLegacyDomainClearHeaders,
  buildSetSessionCookieHeaders,
  getSessionCookieOptions,
  isSecureRequest,
  readCookieValues,
  serializeCookie,
  SESSION_COOKIE_MAX_AGE,
} from './sessionCookies';

describe('sessionCookies', () => {
  it('builds consistent options for access (JS-readable) and refresh (HttpOnly)', () => {
    expect(getSessionCookieOptions('access', true)).toEqual({
      path: '/',
      sameSite: 'lax',
      httpOnly: false,
      secure: true,
      maxAge: SESSION_COOKIE_MAX_AGE,
    });
    expect(getSessionCookieOptions('refresh', false)).toEqual({
      path: '/',
      sameSite: 'lax',
      httpOnly: true,
      secure: false,
      maxAge: SESSION_COOKIE_MAX_AGE,
    });
  });

  it('detects secure requests from x-forwarded-proto or protocol', () => {
    expect(isSecureRequest('https, http')).toBe(true);
    expect(isSecureRequest('http')).toBe(false);
    expect(isSecureRequest(undefined, 'https:')).toBe(true);
    expect(isSecureRequest(null, 'http:')).toBe(false);
  });

  it('serializes Set-Cookie headers cleanly', () => {
    const header = serializeCookie('refresh', 'tok+1', {
      path: '/',
      domain: 'app.example.com',
      maxAge: 60,
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
    });

    expect(header).toBe('refresh=tok%2B1; Path=/; Domain=app.example.com; Max-Age=60; HttpOnly; Secure; SameSite=Lax');
  });

  it('reads all unique values for a duplicated cookie name in order', () => {
    expect(readCookieValues('access=old; other=1; access="new%20tok"; access=old', 'access')).toEqual([
      'old',
      'new tok',
    ]);
    expect(readCookieValues(null, 'access')).toEqual([]);
  });

  it('builds set, legacy-clear, and clear session cookie headers', () => {
    expect(buildLegacyDomainClearHeaders('app.example.com:3000', true)).toHaveLength(2);
    expect(buildLegacyDomainClearHeaders(undefined, true)).toEqual([]);

    const setHeaders = buildSetSessionCookieHeaders({ access: 'a1', refresh: 'r1' }, true, 'app.example.com');
    expect(setHeaders).toHaveLength(4);
    expect(setHeaders[0]).toContain('Domain=app.example.com');
    expect(setHeaders[0]).toContain('Max-Age=0');
    expect(setHeaders[2]).toContain('access=a1');
    expect(setHeaders[3]).toContain('refresh=r1');
    expect(setHeaders[3]).toContain('HttpOnly');

    const clearHeaders = buildClearSessionCookieHeaders('app.example.com', false);
    expect(clearHeaders).toHaveLength(4);
    expect(clearHeaders.every((header) => header.includes('Max-Age=0'))).toBe(true);
  });
});
