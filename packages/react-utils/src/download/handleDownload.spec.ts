import axios from 'axios';
import fileDownload from 'js-file-download';

import { FILE_ISSUE_MESSAGES } from './fileIssues';
import handleDownload from './handleDownload';

jest.mock('cookies-next', () => ({ getCookie: () => 'tok-123' }));
jest.mock('js-file-download', () => jest.fn());
jest.mock('axios', () => {
  const actual = jest.requireActual('axios');

  return {
    __esModule: true,
    ...actual,
    default: { ...actual.default, get: jest.fn() },
    isAxiosError: actual.isAxiosError,
  };
});

const mockedGet = axios.get as jest.Mock;
const mockedDownload = fileDownload as jest.Mock;

describe('handleDownload', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('downloads with bearer auth and appends URL extension when missing', async () => {
    mockedGet.mockResolvedValue({ data: 'blob-data' });

    handleDownload('https://cdn.example.com/files/report.pdf?sig=1', 'Reporte Mensual');
    await Promise.resolve();

    expect(mockedGet).toHaveBeenCalledWith('https://cdn.example.com/files/report.pdf?sig=1', {
      responseType: 'blob',
      headers: { Authorization: 'Bearer tok-123' },
    });
    expect(mockedDownload).toHaveBeenCalledWith('blob-data', 'Reporte Mensual.pdf');
  });

  it('passes a localized file issue message to onError when download fails', async () => {
    mockedGet.mockRejectedValue(Object.assign(new Error('404'), { isAxiosError: true, response: { status: 404 } }));
    const onError = jest.fn();

    handleDownload('https://cdn.example.com/files/missing.pdf', 'Missing', onError);
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(onError).toHaveBeenCalledWith(FILE_ISSUE_MESSAGES.missing);
  });

  it('uses custom fileIssueMessages override when provided on download error', async () => {
    mockedGet.mockRejectedValue(Object.assign(new Error('404'), { isAxiosError: true, response: { status: 404 } }));
    const onError = jest.fn();
    const custom = { missing: 'Mensaje específico de dominio para archivo eliminado.' };

    handleDownload('https://cdn.example.com/files/missing.pdf', 'Missing', onError, custom);
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(onError).toHaveBeenCalledWith(custom.missing);
  });
});
