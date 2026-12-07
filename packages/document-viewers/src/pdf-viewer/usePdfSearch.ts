'use client';

import foldText from '@tsepulvedacaroca01/react-utils/string/foldText';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import React from 'react';

export type PdfSearchResult = {
  total: number;
  pages: Array<{ page: number; count: number }>;
  scanned: number;
  pageCount: number;
  isSearching: boolean;
};

const IDLE: PdfSearchResult = {
  total: 0,
  pages: [],
  scanned: 0,
  pageCount: 0,
  isSearching: false,
};

const MIN_QUERY_LENGTH = 2;
const DEBOUNCE_MS = 300;
const BATCH_SIZE = 8;

type State = { token: string; result: PdfSearchResult };

function countOccurrences(haystack: string, needle: string): number {
  let count = 0;
  let from = 0;

  for (;;) {
    const found = haystack.indexOf(needle, from);
    if (found === -1) return count;
    count += 1;
    from = found + needle.length;
  }
}

/** Busca texto insensible a mayúsculas y tildes página por página en el worker de pdf.js. */
export default function usePdfSearch(
  pdf: PDFDocumentProxy | null,
  query: string,
): PdfSearchResult {
  const [state, setState] = React.useState<State | null>(null);

  const needle = foldText(query.trim());
  const isActive = Boolean(pdf) && needle.length >= MIN_QUERY_LENGTH;
  const token = pdf ? `${pdf.fingerprints.join('')}:${needle}` : '';

  React.useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    if (pdf && needle.length >= MIN_QUERY_LENGTH) {
      const pageCount = pdf.numPages;
      const pages: PdfSearchResult['pages'] = [];
      let total = 0;

      const scan = (from: number): Promise<void> => {
        if (cancelled || from > pageCount) {
          return Promise.resolve();
        }

        const batch = Array.from(
          { length: Math.min(BATCH_SIZE, pageCount - from + 1) },
          (_, offset) => from + offset,
        );

        return Promise.all(
          batch.map((pageNumber) =>
            pdf
              .getPage(pageNumber)
              .then((page) => page.getTextContent())
              .then((content) =>
                countOccurrences(
                  foldText(
                    content.items.map((item) => ('str' in item ? item.str : '')).join(' '),
                  ),
                  needle,
                ),
              )
              .catch(() => 0),
          ),
        ).then((counts) => {
          if (cancelled) return Promise.resolve();

          counts.forEach((count, index) => {
            if (count > 0) {
              pages.push({ page: batch[index], count });
              total += count;
            }
          });

          const scanned = batch[batch.length - 1];
          setState({
            token,
            result: {
              total,
              pages: [...pages],
              scanned,
              pageCount,
              isSearching: scanned < pageCount,
            },
          });

          return scan(scanned + 1);
        });
      };

      timer = setTimeout(() => {
        void scan(1);
      }, DEBOUNCE_MS);
    }

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [pdf, needle, token]);

  if (!isActive) return IDLE;

  if (state?.token === token) return state.result;

  return { ...IDLE, isSearching: true, pageCount: pdf?.numPages ?? 0 };
}

/** Localiza la página y el índice interno correspondiente a la ocurrencia global `index` (0-based). */
export function locateOccurrence(
  pages: PdfSearchResult['pages'],
  index: number,
): { page: number; indexInPage: number } | null {
  if (index < 0) return null;

  let remaining = index;

  for (const entry of pages) {
    if (remaining < entry.count) return { page: entry.page, indexInPage: remaining };
    remaining -= entry.count;
  }

  return null;
}
