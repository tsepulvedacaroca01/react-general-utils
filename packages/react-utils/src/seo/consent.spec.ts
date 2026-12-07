import {
  buildConsentCookie,
  DEFAULT_CONSENT_COOKIE,
  getConsentNotice,
  parseConsent,
  shouldLoadGtm,
  shouldShowConsentBanner,
} from './consent';

describe('seo/consent', () => {
  it('parses valid consent choices and ignores unknown values', () => {
    expect(parseConsent(`${DEFAULT_CONSENT_COOKIE}=granted`)).toBe('granted');
    expect(parseConsent('other=1; custom_consent=denied', 'custom_consent')).toBe('denied');
    expect(parseConsent(`${DEFAULT_CONSENT_COOKIE}=maybe`)).toBeNull();
    expect(parseConsent(null)).toBeNull();
  });

  it('builds first-party consent cookies and evaluates banner/GTM rules', () => {
    expect(buildConsentCookie('granted', { secure: true })).toContain(`${DEFAULT_CONSENT_COOKIE}=granted`);
    expect(buildConsentCookie('denied', { secure: false, cookieName: 'c' })).not.toContain('Secure');

    expect(shouldLoadGtm({ allowed: true, consent: 'granted' })).toBe(true);
    expect(shouldLoadGtm({ allowed: true, consent: null })).toBe(false);

    expect(shouldShowConsentBanner({ allowed: true, consent: null, preferencesOpen: false })).toBe(true);
    expect(shouldShowConsentBanner({ allowed: true, consent: 'denied', preferencesOpen: false })).toBe(false);
    expect(shouldShowConsentBanner({ allowed: true, consent: 'denied', preferencesOpen: true })).toBe(true);

    expect(getConsentNotice('granted', 'denied')).toContain('recargar');
    expect(getConsentNotice(null, 'denied')).toBeNull();
  });
});
