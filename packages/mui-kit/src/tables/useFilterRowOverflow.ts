'use client';

import countItemsThatFit from '@tsepulvedacaroca01/react-utils/dom/countItemsThatFit';
import React from 'react';

const FILTER_ITEM_ATTRIBUTE = 'data-filter-item';
const FILTER_MORE_ATTRIBUTE = 'data-filter-more';

/** Propiedades marcadoras para cada contenedor de filtro medible en la fila. */
export const FILTER_ITEM_PROPS = { [FILTER_ITEM_ATTRIBUTE]: '' } as const;
/** Propiedades marcadoras para el botón «Más filtros» cuyo ancho se reserva al desbordar. */
export const FILTER_MORE_PROPS = { [FILTER_MORE_ATTRIBUTE]: '' } as const;

export type FilterRowOverflow = {
  rowRef: React.RefObject<HTMLDivElement | null>;
  visibleCount: number;
  hiddenActiveCount: number;
};

type OverflowState = Omit<FilterRowOverflow, 'rowRef'>;

/**
 * Mide los filtros de una sola fila con `ResizeObserver` y `MutationObserver` sobre `aria-pressed`,
 * determinando cuántos caben y cuántos de los desbordados están activos.
 */
export default function useFilterRowOverflow(
  itemsSignature: string,
  alwaysReserveMore: boolean,
  paused = false,
): FilterRowOverflow {
  const rowRef = React.useRef<HTMLDivElement | null>(null);
  const [state, setState] = React.useState<OverflowState>({
    visibleCount: Number.MAX_SAFE_INTEGER,
    hiddenActiveCount: 0,
  });

  React.useEffect(() => {
    const row = rowRef.current;
    if (!row || paused || typeof ResizeObserver === 'undefined') return () => {};

    const items = Array.from(row.querySelectorAll<HTMLElement>(`:scope > [${FILTER_ITEM_ATTRIBUTE}]`));

    function measure() {
      if (!row) return;
      const style = getComputedStyle(row);
      const gap = parseFloat(style.columnGap) || 0;
      const available =
        row.clientWidth - (parseFloat(style.paddingLeft) || 0) - (parseFloat(style.paddingRight) || 0);
      const widths = items.map((item) => item.getBoundingClientRect().width);

      let visibleCount = countItemsThatFit(widths, available, gap);
      if (visibleCount < items.length || alwaysReserveMore) {
        const more = row.querySelector<HTMLElement>(`:scope > [${FILTER_MORE_ATTRIBUTE}]`);
        const moreWidth = more ? more.getBoundingClientRect().width + gap : 0;
        visibleCount = countItemsThatFit(widths, available - moreWidth, gap);
      }
      const hiddenActiveCount = items
        .slice(visibleCount)
        .filter((item) => item.querySelector('[aria-pressed="true"]')).length;

      setState((previous) =>
        previous.visibleCount === visibleCount && previous.hiddenActiveCount === hiddenActiveCount
          ? previous
          : { visibleCount, hiddenActiveCount },
      );
    }

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(row);
    items.forEach((item) => resizeObserver.observe(item));
    const pressedObserver = new MutationObserver(measure);
    pressedObserver.observe(row, {
      subtree: true,
      attributes: true,
      attributeFilter: ['aria-pressed'],
    });

    return () => {
      resizeObserver.disconnect();
      pressedObserver.disconnect();
    };
  }, [itemsSignature, alwaysReserveMore, paused]);

  return { rowRef, ...state };
}
