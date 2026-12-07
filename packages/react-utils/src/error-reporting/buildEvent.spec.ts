import { buildEvent, byteLength, MAX_EVENT_BYTES } from './buildEvent';
import { createBreadcrumbBuffer } from './breadcrumbs';
import { describeError } from './describeError';
import { shouldIgnoreError } from './ignore';
import { createRateLimiter, localFingerprint } from './rateLimit';
import { routePattern } from './routePattern';

describe('error-reporting core helpers', () => {
  it('normalizes route segments with UUIDs, numbers, and emails', () => {
    expect(routePattern('/orders/123e4567-e89b-12d3-a456-426614174000/items/42')).toBe('/orders/:id/items/:id');
    expect(routePattern('/users/ana@example.com')).toBe('/users/:id');
  });

  it('describes Error, string, and plain object rejections safely', () => {
    expect(describeError(new TypeError('boom')).name).toBe('TypeError');
    expect(describeError('plain')).toEqual({ name: 'Error', message: 'plain', stack: '' });
    expect(describeError({ status: 400, secret: 'x' })).toEqual({
      name: 'NonError',
      message: 'Non-error thrown (keys: status, secret)',
      stack: '',
    });
  });

  it('ignores browser noise, aborts, and extension frames', () => {
    expect(shouldIgnoreError({ name: 'AbortError' })).toBe(true);
    expect(shouldIgnoreError({ message: 'ResizeObserver loop limit exceeded' })).toBe(true);
    expect(shouldIgnoreError({ message: 'Script error.' })).toBe(true);
    expect(shouldIgnoreError({ filename: 'chrome-extension://abc/content.js' })).toBe(true);
    expect(shouldIgnoreError({ name: 'TypeError', message: 'Cannot read x' })).toBe(false);
  });

  it('caps breadcrumbs ring and rate-limits duplicate fingerprints', () => {
    const ring = createBreadcrumbBuffer(2, () => 100);
    ring.add('click', { tag: 'button' });
    ring.add('http', { status: 200 });
    ring.add('navigation', { to: '/home' });
    expect(ring.snapshot()).toHaveLength(2);
    expect(ring.snapshot()[0].type).toBe('http');

    let now = 1000;
    const limiter = createRateLimiter({ globalPerMinute: 2, now: () => now });
    const fp = localFingerprint('Error', 'Item 123 failed', '/items/:id');
    expect(limiter.allow(fp)).toBe(true);
    expect(limiter.allow(fp)).toBe(false);
    now += 61_000;
    expect(limiter.allow(fp)).toBe(true);
  });

  it('builds a sanitized event fitting MAX_EVENT_BYTES', () => {
    const event = buildEvent(
      {
        kind: 'exception',
        error: new Error('Failed for ana@example.com'),
        http: { method: 'post', endpoint: '/api/v1/orders/42/', status: 502, duration_ms: 123.4 },
      },
      {
        now: new Date('2026-01-02T03:04:05.000Z'),
        release: '1.2.3',
        route: '/orders/42',
        url: 'https://app.example.com/orders/42?token=abc',
        userAgent: 'Jest',
        viewport: '1280x720',
        locale: 'es-CL',
        online: true,
        breadcrumbs: [{ t: 1, type: 'click', data: { token: 'secret', tag: 'button' } }],
        uuid: () => '00000000-0000-4000-8000-000000000001',
      },
    );

    expect(event).not.toBeNull();
    expect(event?.event_id).toBe('00000000-0000-4000-8000-000000000001');
    expect(event?.message).toBe('Failed for a***@example.com');
    expect(event?.route).toBe('/orders/:id');
    expect(event?.http).toEqual({ method: 'POST', endpoint: '/api/v1/orders/:id/', status: 502, duration_ms: 123 });
    expect(event?.breadcrumbs[0].data).toEqual({ token: '[Filtrado]', tag: 'button' });
    expect(byteLength(JSON.stringify(event))).toBeLessThanOrEqual(MAX_EVENT_BYTES);
  });
});
