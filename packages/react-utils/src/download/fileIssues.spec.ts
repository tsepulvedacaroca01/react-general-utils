import {
  describeFileIssue,
  FILE_ISSUE_MESSAGES,
  getFileIssueFromErrorCode,
  getFileIssueFromStatus,
  isFileIssueRecoverable,
} from './fileIssues';

describe('fileIssues', () => {
  it('maps HTTP statuses to semantic FileIssue categories', () => {
    expect(getFileIssueFromStatus(404)).toBe('missing');
    expect(getFileIssueFromStatus(410)).toBe('missing');
    expect(getFileIssueFromStatus(401)).toBe('forbidden');
    expect(getFileIssueFromStatus(403)).toBe('forbidden');
    expect(getFileIssueFromStatus(null)).toBe('offline');
    expect(getFileIssueFromStatus(undefined)).toBe('offline');
    expect(getFileIssueFromStatus(500)).toBe('unavailable');
    expect(getFileIssueFromStatus(503)).toBe('unavailable');
  });

  it('maps backend error codes and returns null for unknown codes', () => {
    expect(getFileIssueFromErrorCode('file_missing')).toBe('missing');
    expect(getFileIssueFromErrorCode('file_unavailable')).toBe('unavailable');
    expect(getFileIssueFromErrorCode('unreadable')).toBe('unreadable');
    expect(getFileIssueFromErrorCode('no_text')).toBeNull();
    expect(getFileIssueFromErrorCode(undefined)).toBeNull();
  });

  it('describes issues with defaults or caller overrides and marks missing as unrecoverable', () => {
    expect(describeFileIssue('missing')).toBe(FILE_ISSUE_MESSAGES.missing);
    expect(describeFileIssue('missing', { missing: 'Archivo eliminado.' })).toBe('Archivo eliminado.');
    expect(isFileIssueRecoverable('missing')).toBe(false);
    expect(isFileIssueRecoverable('offline')).toBe(true);
    expect(isFileIssueRecoverable('unavailable')).toBe(true);
  });
});
