/**
 * @jest-environment jsdom
 */
import axios from 'axios';

import openAuthenticatedPreview from './openAuthenticatedPreview';

const mockRefresh = jest.fn();
jest.mock('../auth/sessionRefresh', () => ({
  refreshAccessToken: (stale?: string) => mockRefresh(stale),
}));
jest.mock('cookies-next', () => ({ getCookie: () => 'old-access' }));
jest.mock('axios', () => {
  const actual = jest.requireActual('axios');

  return {
    __esModule: true,
    ...actual,
    default: { ...actual.default, get: jest.fn(), isAxiosError: actual.isAxiosError },
  };
});

const get = axios.get as jest.Mock;
const ok = { data: new Blob(['%PDF']), headers: { 'content-type': 'application/pdf' } };
const unauthorized = Object.assign(new Error('401'), { isAxiosError: true, response: { status: 401 } });

describe('openAuthenticatedPreview', () => {
  const tab = { opener: 'x', document: { title: '' }, location: { href: '' }, close: jest.fn() };

  beforeEach(() => {
    jest.clearAllMocks();
    window.open = jest.fn(() => tab as unknown as Window);
    URL.createObjectURL = jest.fn(() => 'blob:pdf');
    URL.revokeObjectURL = jest.fn();
    tab.location.href = '';
  });

  it('opens the tab first, fetches with bearer token, and redirects tab to object URL', async () => {
    get.mockResolvedValue(ok);

    await openAuthenticatedPreview('https://api.example.com/preview/');

    expect(window.open).toHaveBeenCalledWith('', '_blank');
    expect(get.mock.calls[0][1].headers).toEqual({ Authorization: 'Bearer old-access' });
    expect(tab.location.href).toBe('blob:pdf');
    expect(mockRefresh).not.toHaveBeenCalled();
  });

  it('renews an expired session on 401 and retries once', async () => {
    get.mockRejectedValueOnce(unauthorized).mockResolvedValueOnce(ok);
    mockRefresh.mockResolvedValue('new-access');

    await openAuthenticatedPreview('https://api.example.com/preview/');

    expect(mockRefresh).toHaveBeenCalledWith('old-access');
    expect(get).toHaveBeenCalledTimes(2);
    expect(get.mock.calls[1][1].headers).toEqual({ Authorization: 'Bearer new-access' });
    expect(tab.location.href).toBe('blob:pdf');
  });

  it('closes the tab and rethrows on non-401 failure', async () => {
    get.mockRejectedValue(Object.assign(new Error('500'), { isAxiosError: true, response: { status: 500 } }));

    await expect(openAuthenticatedPreview('https://api.example.com/preview/')).rejects.toThrow('500');

    expect(mockRefresh).not.toHaveBeenCalled();
    expect(tab.close).toHaveBeenCalled();
  });
});
