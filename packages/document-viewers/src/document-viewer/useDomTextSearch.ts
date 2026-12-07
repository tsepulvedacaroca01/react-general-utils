'use client';

import findTextMatches from '@tsepulvedacaroca01/react-utils/string/findTextMatches';
import React from 'react';

export const SEARCH_HIGHLIGHT = 'viewer-search';
export const SEARCH_HIGHLIGHT_CURRENT = 'viewer-search-current';

const DEBOUNCE_MS = 200;
const MAX_MATCHES = 2000;

/** Indica si el navegador soporta la CSS Custom Highlight API. */
export function supportsTextHighlight(): boolean {
  return typeof CSS !== 'undefined' && 'highlights' in CSS && typeof Highlight !== 'undefined';
}

function collectRanges(root: HTMLElement, query: string): Range[] {
  const ranges: Range[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);

  for (
    let node = walker.nextNode();
    node && ranges.length < MAX_MATCHES;
    node = walker.nextNode()
  ) {
    for (const [start, end] of findTextMatches(node.nodeValue ?? '', query)) {
      const range = document.createRange();
      range.setStart(node, start);
      range.setEnd(node, end);
      ranges.push(range);

      if (ranges.length >= MAX_MATCHES) break;
    }
  }

  return ranges;
}

export type DomTextSearch = {
  total: number;
  index: number;
  isTruncated: boolean;
  step: (direction: 1 | -1) => void;
};

/** Busca texto en un árbol DOM renderizado y lo resalta mediante CSS Custom Highlight API. */
export default function useDomTextSearch(
  containerRef: React.RefObject<HTMLElement | null>,
  query: string,
  enabled: boolean,
  contentKey: unknown,
): DomTextSearch {
  const rangesRef = React.useRef<Range[]>([]);
  const [state, setState] = React.useState({ query: '', total: 0, index: 0, isTruncated: false });

  const needle = query.trim();
  const isActive = enabled && needle.length >= 2;

  const markCurrent = React.useCallback((index: number, scroll: boolean) => {
    const range = rangesRef.current[index];
    if (!range || !supportsTextHighlight()) return;

    CSS.highlights.set(SEARCH_HIGHLIGHT_CURRENT, new Highlight(range));
    if (scroll) range.startContainer.parentElement?.scrollIntoView({ block: 'center' });
  }, []);

  React.useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    if (isActive && containerRef.current && supportsTextHighlight()) {
      const root = containerRef.current;

      timer = setTimeout(() => {
        const ranges = collectRanges(root, needle);
        rangesRef.current = ranges;

        CSS.highlights.set(SEARCH_HIGHLIGHT, new Highlight(...ranges));
        CSS.highlights.delete(SEARCH_HIGHLIGHT_CURRENT);
        setState({
          query: needle,
          total: ranges.length,
          index: 0,
          isTruncated: ranges.length >= MAX_MATCHES,
        });
        markCurrent(0, true);
      }, DEBOUNCE_MS);
    }

    return () => {
      if (timer) clearTimeout(timer);
      rangesRef.current = [];

      if (supportsTextHighlight()) {
        CSS.highlights.delete(SEARCH_HIGHLIGHT);
        CSS.highlights.delete(SEARCH_HIGHLIGHT_CURRENT);
      }
    };
  }, [isActive, needle, containerRef, contentKey, markCurrent]);

  const hasHits = isActive && state.query === needle && state.total > 0;

  const step = (direction: 1 | -1) => {
    if (!hasHits) return;

    const index = (state.index + direction + state.total) % state.total;
    setState((current) => ({ ...current, index }));
    markCurrent(index, true);
  };

  if (!isActive || state.query !== needle) {
    return { total: 0, index: 0, isTruncated: false, step };
  }

  return { total: state.total, index: state.index, isTruncated: state.isTruncated, step };
}
