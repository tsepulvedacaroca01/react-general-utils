import type { BaseQueryApi } from '@reduxjs/toolkit/query';
import type { AxiosError, AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

import createAxiosBaseQuery from './createAxiosBaseQuery';

function createMockApi(): BaseQueryApi {
  return {
    signal: new AbortController().signal,
    abort: jest.fn(),
    dispatch: jest.fn(),
    getState: jest.fn(() => ({})),
    extra: {},
    endpoint: 'testEndpoint',
    type: 'query',
  };
}

function createAxiosError(
  status: number,
  data: unknown,
  code?: string,
): AxiosError {
  return {
    isAxiosError: true,
    name: 'AxiosError',
    message: `Request failed with status code ${status}`,
    code,
    config: {} as AxiosError['config'],
    toJSON: () => ({}),
    response: {
      status,
      statusText: String(status),
      data,
      headers: {},
      config: {} as AxiosResponse['config'],
    },
  };
}

function createMockClient(
  impl: (config: AxiosRequestConfig) => Promise<Partial<AxiosResponse>>,
): { client: AxiosInstance; request: jest.Mock } {
  const request = jest.fn(impl);
  const client = {
    request,
    defaults: { headers: { common: {} } },
  } as unknown as AxiosInstance;

  return { client, request };
}

describe('createAxiosBaseQuery', () => {
  it('sends bearer token, locale, serialized query params, and records telemetry on success', async () => {
    const { client, request } = createMockClient(async () => ({
      status: 200,
      data: { items: [1, 2, 3] },
    }));
    const onHttpCall = jest.fn();

    const baseQuery = createAxiosBaseQuery({
      baseURL: 'https://api.example.com',
      locale: 'es-CL',
      getAccessToken: () => 'token-123',
      onHttpCall,
      axiosInstance: client,
    });

    const result = await baseQuery(
      {
        url: '/v1/items/',
        method: 'GET',
        params: { page: 1, query: ['id', { owner: ['name'] }] },
      },
      createMockApi(),
      {},
    );

    expect(result).toEqual({
      data: { items: [1, 2, 3] },
      meta: { status_code: 200 },
    });

    expect(request).toHaveBeenCalledWith(
      expect.objectContaining({
        baseURL: 'https://api.example.com',
        url: '/v1/items/',
        method: 'GET',
        params: { page: 1, query: '{id, owner{name}}' },
        headers: expect.objectContaining({
          Authorization: 'Bearer token-123',
          'Accept-Language': 'es-CL',
          'Content-Type': 'application/json',
          Accept: 'application/json',
        }),
      }),
    );

    expect(onHttpCall).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'GET',
        url: '/v1/items/',
        status: 200,
      }),
    );
  });

  it('omits Authorization header when withCredentials is false', async () => {
    const { client, request } = createMockClient(async () => ({
      status: 200,
      data: { ok: true },
    }));

    const baseQuery = createAxiosBaseQuery({
      baseURL: 'https://api.example.com',
      getAccessToken: () => 'secret-token',
      axiosInstance: client,
    });

    await baseQuery(
      { url: '/public/health/', method: 'GET', withCredentials: false },
      createMockApi(),
      {},
    );

    const calledConfig = request.mock.calls[0][0] as AxiosRequestConfig;
    expect(calledConfig.headers).not.toHaveProperty('Authorization');
  });

  it('calls onUnauthorized on 401 and retries once with refreshed token', async () => {
    let attempts = 0;
    const { client, request } = createMockClient(async () => {
      attempts += 1;
      if (attempts === 1) {
        throw createAxiosError(401, { code: 'token_not_valid', detail: 'Expired' });
      }
      return { status: 200, data: { ok: true } };
    });

    const onUnauthorized = jest.fn(async () => 'fresh-access-token');

    const baseQuery = createAxiosBaseQuery({
      baseURL: 'https://api.example.com',
      refreshUrl: '/v1/auth/refresh/',
      getAccessToken: () => 'stale-token',
      onUnauthorized,
      axiosInstance: client,
    });

    const result = await baseQuery(
      { url: '/v1/profile/', method: 'GET' },
      createMockApi(),
      {},
    );

    expect(onUnauthorized).toHaveBeenCalledTimes(1);
    expect(onUnauthorized).toHaveBeenCalledWith(
      expect.objectContaining({
        accessToken: 'stale-token',
        baseURL: 'https://api.example.com',
        refreshUrl: '/v1/auth/refresh/',
      }),
    );
    expect(request).toHaveBeenCalledTimes(2);
    expect((request.mock.calls[1][0] as AxiosRequestConfig).headers).toMatchObject({
      Authorization: 'Bearer fresh-access-token',
    });
    expect(result).toEqual({
      data: { ok: true },
      meta: { status_code: 200 },
    });
  });

  it('uses built-in refreshUrl flow when getRefreshToken is supplied without onUnauthorized', async () => {
    const { client, request } = createMockClient(async (config) => {
      if (config.url === '/v1/auth/refresh/') {
        return { status: 200, data: { access: 'new-access', refresh: 'new-refresh' } };
      }
      if ((config.headers as Record<string, string>)?.Authorization === 'Bearer old-access') {
        throw createAxiosError(401, { code: 'token_not_valid' });
      }
      return { status: 200, data: { secret: 42 } };
    });

    const onTokenRefreshed = jest.fn();

    const baseQuery = createAxiosBaseQuery({
      baseURL: 'https://api.example.com',
      refreshUrl: '/v1/auth/refresh/',
      getAccessToken: () => 'old-access',
      getRefreshToken: () => 'old-refresh',
      onTokenRefreshed,
      axiosInstance: client,
    });

    const result = await baseQuery({ url: '/v1/secret/', method: 'GET' }, createMockApi(), {});

    expect(onTokenRefreshed).toHaveBeenCalledWith(
      { access: 'new-access', refresh: 'new-refresh' },
      expect.any(Object),
    );
    expect(request).toHaveBeenCalledTimes(3);
    expect(result).toEqual({ data: { secret: 42 }, meta: { status_code: 200 } });
  });

  it('invokes onForbiddenError on 403 and returns normalized FetchBaseQueryError', async () => {
    const { client } = createMockClient(async () => {
      throw createAxiosError(403, { detail: 'Account suspended', code: 'account_restricted' });
    });

    const onForbiddenError = jest.fn();
    const onHttpCall = jest.fn();

    const baseQuery = createAxiosBaseQuery({
      baseURL: 'https://api.example.com',
      onForbiddenError,
      onHttpCall,
      axiosInstance: client,
    });

    const result = await baseQuery({ url: '/v1/protected/', method: 'POST' }, createMockApi(), {});

    expect(onForbiddenError).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 403,
        data: { detail: 'Account suspended', code: 'account_restricted' },
      }),
    );
    expect(onHttpCall).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'POST',
        url: '/v1/protected/',
        status: 403,
      }),
    );
    expect(result).toEqual({
      error: {
        status: 403,
        data: { detail: 'Account suspended', code: 'account_restricted' },
      },
    });
  });

  it('does not invoke onHttpCall for canceled requests', async () => {
    const { client } = createMockClient(async () => {
      throw createAxiosError(0, null, 'ERR_CANCELED');
    });
    const onHttpCall = jest.fn();

    const baseQuery = createAxiosBaseQuery({
      onHttpCall,
      axiosInstance: client,
    });

    await baseQuery({ url: '/v1/search/', method: 'GET' }, createMockApi(), {});

    expect(onHttpCall).not.toHaveBeenCalled();
  });

  it('decodes JSON error payloads returned inside a Blob response', async () => {
    const blobBody = new Blob([JSON.stringify({ detail: 'Archivo no disponible' })], {
      type: 'application/json',
    });

    const { client } = createMockClient(async () => {
      throw createAxiosError(404, blobBody);
    });

    const baseQuery = createAxiosBaseQuery({ axiosInstance: client });

    const result = await baseQuery(
      { url: '/v1/files/1/download/', method: 'GET', responseType: 'blob' },
      createMockApi(),
      {},
    );

    expect(result).toEqual({
      error: {
        status: 404,
        data: { detail: 'Archivo no disponible' },
      },
    });
  });
});
