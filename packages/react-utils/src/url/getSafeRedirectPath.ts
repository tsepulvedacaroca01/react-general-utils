/**
 * Validates a `next` redirect parameter so it can only point to a relative in-app path —
 * never an absolute URL or protocol-relative path (`//evil.example`), preventing open redirects.
 */
function getSafeRedirectPath(
  next: string | string[] | undefined,
  fallback = '/',
): string {
  const value = Array.isArray(next) ? next[0] : next;

  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('://')) {
    return fallback;
  }

  return value;
}

export default getSafeRedirectPath;
