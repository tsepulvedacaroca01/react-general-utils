import {
  isSensitiveKey,
  REDACTED,
  sanitizeData,
  sanitizeErrorPayload,
  sanitizeQuery,
  sanitizeText,
  sanitizeUrl,
  scrub,
} from './sanitize';

describe('error-reporting/sanitize', () => {
  it('flags sensitive keys including camelCase and whole-word secrets', () => {
    expect(isSensitiveKey('password')).toBe(true);
    expect(isSensitiveKey('userAccessToken')).toBe(true);
    expect(isSensitiveKey('userRut')).toBe(true);
    expect(isSensitiveKey('shipping')).toBe(false);
    expect(isSensitiveKey('page_size')).toBe(false);
  });

  it('scrubs JWTs, Bearer tokens, credentials, RUTs, emails, and secrets from strings', () => {
    const jwt = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NSJ9.abcdef123456';
    expect(scrub(`Bearer ${jwt}`)).toBe(`Bearer ${REDACTED}`);
    expect(scrub('https://admin:s3cr3t@db.example.com/app')).toBe(`https://${REDACTED}@db.example.com/app`);
    expect(scrub('RUT 12.345.678-9 y correo ana.perez@example.com')).toBe(
      `RUT ${REDACTED} y correo a***@example.com`,
    );
  });

  it('sanitizes nested payloads via sanitizeData and sanitizeErrorPayload', () => {
    const cleaned = sanitizeErrorPayload({
      password: 'plain',
      nested: { auth: 'secret', note: 'contact ana@example.com' },
      page: 2,
    }) as Record<string, unknown>;

    expect(cleaned.password).toBe(REDACTED);
    expect(cleaned.page).toBe(2);
    expect(cleaned.nested).toEqual({
      auth: REDACTED,
      note: 'contact a***@example.com',
    });
    expect(sanitizeData(NaN)).toBeNull();
    expect(sanitizeText(null)).toBe('');
  });

  it('sanitizes queries keeping only safe pagination params and normalizes URLs', () => {
    expect(sanitizeQuery('?page=2&token=abc&search=secret')).toBe(
      `page=2&token=${REDACTED}&search=${REDACTED}`,
    );
    expect(sanitizeUrl('https://app.example.com/users/42/edit?page=1&secret=xyz#frag')).toBe(
      `https://app.example.com/users/:id/edit?page=1&secret=${REDACTED}`,
    );
  });
});
