import type { FileFetchError } from './fetchWithProgress';
import type { FileIssue } from './fileIssues';
import { describeFileIssue, getFileIssueFromStatus } from './fileIssues';

/** Traduce un `FileFetchError` a un mensaje accionable para el usuario. */
export default function describeFileError(
  error: FileFetchError,
  customMessages?: Partial<Record<FileIssue, string>>,
): string {
  return describeFileIssue(getFileIssueFromStatus(error.status), customMessages);
}
