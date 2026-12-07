function decodeHtmlEntities(value?: string | null): string {
  if (!value) return '';

  // Client-side: robust entity decoding.
  if (typeof window !== 'undefined' && typeof DOMParser !== 'undefined') {
    const doc = new DOMParser().parseFromString(value, 'text/html');

    return doc.documentElement.textContent ?? '';
  }

  // Server-side fallback: decode common entities (best-effort).
  return value
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

export default decodeHtmlEntities;
