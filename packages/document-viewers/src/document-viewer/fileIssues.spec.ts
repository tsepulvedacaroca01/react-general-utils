import describeFileError from './describeFileError';
import { FileFetchError } from './fetchWithProgress';
import {
  describeFileIssue,
  FILE_ISSUE_MESSAGES,
  getFileIssueFromStatus,
  isFileIssueRecoverable,
} from './fileIssues';

describe('fileIssues & describeFileError', () => {
  it('clasifica códigos HTTP y errores de red correctamente', () => {
    expect(getFileIssueFromStatus(404)).toBe('missing');
    expect(getFileIssueFromStatus(410)).toBe('missing');
    expect(getFileIssueFromStatus(401)).toBe('forbidden');
    expect(getFileIssueFromStatus(403)).toBe('forbidden');
    expect(getFileIssueFromStatus(null)).toBe('offline');
    expect(getFileIssueFromStatus(undefined)).toBe('offline');
    expect(getFileIssueFromStatus(500)).toBe('unavailable');
    expect(getFileIssueFromStatus(503)).toBe('unavailable');
  });

  it('marca missing como no recuperable y el resto como recuperables', () => {
    expect(isFileIssueRecoverable('missing')).toBe(false);
    expect(isFileIssueRecoverable('forbidden')).toBe(true);
    expect(isFileIssueRecoverable('offline')).toBe(true);
    expect(isFileIssueRecoverable('unavailable')).toBe(true);
    expect(isFileIssueRecoverable('unreadable')).toBe(true);
  });

  it('describe errores con mensajes por defecto y permite sobrescribir mensajes', () => {
    expect(describeFileError(new FileFetchError('Not found', 404))).toBe(
      FILE_ISSUE_MESSAGES.missing,
    );
    expect(describeFileError(new FileFetchError('Offline', null))).toBe(
      FILE_ISSUE_MESSAGES.offline,
    );
    expect(
      describeFileIssue('missing', { missing: 'Archivo no encontrado en almacenamiento.' }),
    ).toBe('Archivo no encontrado en almacenamiento.');
  });
});
