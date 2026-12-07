import type { IncomingMessage } from 'node:http';

import {
  getForwardedForHeaders,
  getRequestHost,
  getRequestProto,
  getRequestUrl,
  isSameOriginRequest,
} from './authRoute';

function mockReq(
  headers: Record<string, string | string[] | undefined>,
  url = '/_auth/refresh',
): IncomingMessage {
  return { headers, url } as unknown as IncomingMessage;
}

describe('authRoute', () => {
  it('resolves host prioritizing x-forwarded-host over host', () => {
    expect(getRequestHost(mockReq({ 'x-forwarded-host': 'tenant.example.com, proxy.local', host: 'internal:3000' }))).toBe(
      'tenant.example.com',
    );
    expect(getRequestHost(mockReq({ host: 'localhost:3000' }))).toBe('localhost:3000');
    expect(getRequestHost(mockReq({}))).toBeUndefined();
  });

  it('resolves protocol and full request URL', () => {
    expect(getRequestProto(mockReq({ 'x-forwarded-proto': 'https, http' }))).toBe('https');
    expect(getRequestProto(mockReq({}))).toBe('http');
    expect(
      getRequestUrl(mockReq({ 'x-forwarded-proto': 'https', 'x-forwarded-host': 'app.example.com' }, '/api/test?a=1')),
    ).toBe('https://app.example.com/api/test?a=1');
  });

  it('builds X-Forwarded-For header only when present', () => {
    expect(getForwardedForHeaders(mockReq({ 'x-forwarded-for': '203.0.113.10' }))).toEqual({
      'X-Forwarded-For': '203.0.113.10',
    });
    expect(getForwardedForHeaders(mockReq({ 'x-forwarded-for': ['198.51.100.1', '198.51.100.2'] }))).toEqual({
      'X-Forwarded-For': '198.51.100.1, 198.51.100.2',
    });
    expect(getForwardedForHeaders(mockReq({}))).toEqual({});
  });

  it('validates same-origin requests strictly', () => {
    expect(
      isSameOriginRequest(mockReq({ origin: 'https://app.example.com', 'x-forwarded-host': 'app.example.com' })),
    ).toBe(true);
    expect(
      isSameOriginRequest(mockReq({ origin: 'https://evil.example.com', 'x-forwarded-host': 'app.example.com' })),
    ).toBe(false);
    expect(isSameOriginRequest(mockReq({ host: 'app.example.com' }))).toBe(false);
    expect(isSameOriginRequest(mockReq({ origin: 'not-a-url', host: 'app.example.com' }))).toBe(false);
  });
});
