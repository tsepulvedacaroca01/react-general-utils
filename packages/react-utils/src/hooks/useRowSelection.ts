'use client';

import React from 'react';

/**
 * Mantiene la selección de filas por `pk` a través de cambios de página en tablas paginadas
 * en servidor, con un límite máximo `max` para acotar acciones en bloque.
 */
export default function useRowSelection(max: number) {
  const [selected, setSelected] = React.useState<ReadonlySet<string>>(() => new Set());

  const has = React.useCallback((pk: string) => selected.has(pk), [selected]);

  const toggle = React.useCallback(
    (pk: string) => {
      setSelected((previous) => {
        const next = new Set(previous);

        if (next.has(pk)) next.delete(pk);
        else if (next.size < max) next.add(pk);

        return next;
      });
    },
    [max],
  );

  const selectMany = React.useCallback(
    (pks: string[]) => {
      setSelected((previous) => {
        const next = new Set(previous);

        for (const pk of pks) {
          if (next.size >= max) break;
          next.add(pk);
        }

        return next;
      });
    },
    [max],
  );

  const clear = React.useCallback(() => setSelected(new Set()), []);

  return {
    selected,
    pks: React.useMemo(() => [...selected], [selected]),
    count: selected.size,
    isFull: selected.size >= max,
    max,
    has,
    toggle,
    selectMany,
    clear,
  };
}
