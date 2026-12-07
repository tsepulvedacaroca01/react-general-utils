import foldText from './foldText';

/**
 * Finds all non-overlapping `[start, end)` ranges of `query` in `text`, ignoring case and accents.
 * Ranges are aligned to the ORIGINAL string even when Unicode folding changes string length
 * (decomposed combining marks, ligatures). An empty query matches nothing.
 */
export default function findTextMatches(text: string, query: string): Array<[number, number]> {
  const needle = foldText(query.trim());
  if (!needle) return [];

  let folded = '';
  const origin: number[] = [];

  for (let index = 0; index < text.length; index += 1) {
    const piece = foldText(text[index]);

    for (let offset = 0; offset < piece.length; offset += 1) {
      folded += piece[offset];
      origin.push(index);
    }
  }

  const ranges: Array<[number, number]> = [];
  let from = 0;

  for (;;) {
    const found = folded.indexOf(needle, from);
    if (found === -1) break;

    const start = origin[found];
    const end = origin[found + needle.length - 1] + 1;
    ranges.push([start, end]);
    from = found + needle.length;
  }

  return ranges;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Returns HTML-escaped `text` with every match of `query` wrapped in `<mark>`. */
export function highlightAsHtml(text: string, query: string): string {
  const ranges = findTextMatches(text, query);
  let html = '';
  let cursor = 0;

  for (const [start, end] of ranges) {
    html += escapeHtml(text.slice(cursor, start));
    html += `<mark>${escapeHtml(text.slice(start, end))}</mark>`;
    cursor = end;
  }

  return html + escapeHtml(text.slice(cursor));
}
