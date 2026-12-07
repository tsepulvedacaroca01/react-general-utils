/**
 * @jest-environment jsdom
 */
import axios from 'axios';
import { getCookie, setCookie } from 'cookies-next/client';

import {
  createSessionRefresh,
  SessionExpiredError,
} from './sessionRefresh';

jest.mock('axios', () => {
  const actual = jest.requireActual('axios');

  return {
    __esModule: true,
    ...actual,
    default: { ...actual.default, post: jest.fn(), isAxiosError: actual.isAxiosError },
  };
});

jest.mock('cookies-next/client', () => ({
  getCookie: jest.fn(),
  setCookie: jest.fn(),
}));

const mockedPost = axios.post as jest.Mock;
const mockedGetCookie = getCookie as jest.Mock;
const mockedSetCookie = setCookie as jest.Mock;

describe('createSessionRefresh', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('uses custom endpoints and lockName when refreshing', async () => {
    const lockRequest = jest.fn((_name: string, cb: () => Promise<string>) => cb());
    Object.defineProperty(navigator, 'locks', {
      configurable: true,
      value: { request: lockRequest },
    });

    mockedGetCookie.mockReturnValue(undefined);
    mockedPost.mockResolvedValue({ data: { access: 'fresh-access' } });

    const client = createSessionRefresh({
      refreshEndpoint: '/custom/refresh',
      sessionEndpoint: '/custom/session',
      logoutEndpoint: '/custom/logout',
      lockName: 'custom-lock',
      loginPath: '/signin',
    });

    const token = await client.refreshAccessToken();

    expect(token).toBe('fresh-access');
    expect(lockRequest).toHaveBeenCalledWith('custom-lock', expect.any(Function));
    expect(mockedPost).toHaveBeenCalledWith('/custom/refresh', {}, { baseURL: '' });

    await client.persistSession({ access: 'a', refresh: 'r' });
    expect(mockedPost).toHaveBeenCalledWith('/custom/session', { access: 'a', refresh: 'r' }, { baseURL: '' });
  });

  it('shares a single in-flight refresh across concurrent calls', async () => {
    Reflect.deleteProperty(navigator, 'locks');
    mockedGetCookie.mockReturnValue(undefined);
    mockedPost.mockResolvedValue({ data: { access: 'shared-token' } });

    const client = createSessionRefresh();
    const [a, b] = await Promise.all([client.refreshAccessToken(), client.refreshAccessToken()]);

    expect(a).toBe('shared-token');
    expect(b).toBe('shared-token');
    expect(mockedPost).toHaveBeenCalledTimes(1);
  });

  it('throws SessionExpiredError on 401 refresh failure', async () => {
    Reflect.deleteProperty(navigator, 'locks');
    mockedGetCookie.mockReturnValue(undefined);
    mockedPost.mockRejectedValue(Object.assign(new Error('401'), { isAxiosError: true, response: { status: 401 } }));

    const client = createSessionRefresh({ loginPath: '/' });

    await expect(client.refreshAccessToken()).rejects.toBeInstanceOf(SessionExpiredError);
  });

  it('writes access cookie using configured cookie name', () => {
    const client = createSessionRefresh({ accessCookieName: 'my_access' });

    client.writeAccessCookie('jwt-token');

    expect(mockedSetCookie).toHaveBeenCalledWith(
      'my_access',
      'jwt-token',
      expect.objectContaining({ path: '/', sameSite: 'lax', httpOnly: false }),
    );
  });
});
